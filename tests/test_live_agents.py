"""The live-model path, exercised over real HTTP against a local OpenAI-compatible stand-in endpoint.

No key or network is needed: the stand-in plays a model that uses the tools and submits. It can also behave like
the stricter providers (rejecting `max_tokens` or `temperature`), which used to drop every role to its scripted
stand-in without saying why.
"""
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

from watchfloor import config
from watchfloor.agents import LLMClient, check_connection, normalise_base_url
from watchfloor.scenario import load_scenario
from watchfloor.session import Session, autoplay_turn


class FakeModel(BaseHTTPRequestHandler):
    strict = False          # behave like a reasoning model: no max_tokens, no temperature
    key = "test-key"
    seen = []

    def log_message(self, *a):
        pass

    def _send(self, code, obj):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self._send(200, {"data": [{"id": "stand-in-1"}, {"id": "stand-in-2"}]})

    def do_POST(self):
        req = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        type(self).seen.append({"ua": self.headers.get("User-Agent"), "keys": sorted(req)})
        if self.headers.get("Authorization") != f"Bearer {self.key}":
            return self._send(401, {"error": {"message": "Incorrect API key provided"}})
        if req["model"] == "missing-model":
            return self._send(404, {"error": {"message": "The model `missing-model` does not exist"}})
        if self.strict and "max_tokens" in req:
            return self._send(400, {"error": {"message": "Unsupported parameter: 'max_tokens' is not supported with "
                                                         "this model. Use 'max_completion_tokens' instead."}})
        if self.strict and "temperature" in req:
            return self._send(400, {"error": {"message": "Unsupported value: 'temperature' does not support 0.2 "
                                                         "with this model."}})
        names = [t["function"]["name"] for t in req.get("tools", [])]
        done = [m for m in req["messages"] if m["role"] == "tool"]
        last = json.loads(done[-1]["content"]) if done else None

        def call(name, args):
            return self._send(200, {"choices": [{"message": {"role": "assistant", "content": None, "tool_calls": [
                {"id": f"c{len(done)}", "type": "function",
                 "function": {"name": name, "arguments": json.dumps(args)}}]}}],
                "usage": {"prompt_tokens": 10, "completion_tokens": 5}})
        if "report_ready" in names:
            return call("report_ready", {"status": "ready"})
        if "submit_challenge" in names:                       # Blue: review, then one question per concern
            review = next((n for n in ("review_plan", "review_report") if n in names), None)
            if not done:
                return call(review, {})
            concerns = (last or {}).get("concerns") or []
            return call("submit_challenge", {"concerns": [
                {"code": c["code"], "pir": c.get("pir"), "question": f"{c['fact']}. What will you do about it?"}
                for c in concerns], "note": "stand-in model"})
        if "submit_actions" in names:                         # Red: do nothing
            return call("submit_actions", {"actions": []})
        submit = next(n for n in names if n.startswith("submit_"))
        return call(submit, {})                              # anything else: an empty submission (engine may refuse)


@pytest.fixture()
def endpoint(monkeypatch):
    srv = HTTPServer(("127.0.0.1", 0), FakeModel)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    FakeModel.strict, FakeModel.seen = False, []
    for k in ("CA_API_KEY", "CA_API_KEY_FILE", "CA_BASE_URL", "CA_MODEL", "LLM_API_KEY_FILE", "ANTHROPIC_API_KEY",
              "OPENAI_API_KEY", "OPENROUTER_API_KEY", "LLM_MAX_CALLS_PER_SESSION", "CA_MAX_CALLS_PER_SESSION"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("LLM_API_KEY", "test-key")
    monkeypatch.setenv("LLM_BASE_URL", f"http://127.0.0.1:{srv.server_port}/v1")
    monkeypatch.setenv("LLM_MODEL", "stand-in-1")
    yield srv
    srv.shutdown()


def test_connection_check_passes_and_sends_a_user_agent(endpoint):
    r = check_connection()
    assert r["ok"], r
    assert FakeModel.seen[-1]["ua"] and "urllib" not in FakeModel.seen[-1]["ua"].lower()


def test_client_adapts_to_a_model_that_rejects_max_tokens_and_temperature(endpoint):
    FakeModel.strict = True
    c = LLMClient.from_env()
    r = check_connection(c)
    assert r["ok"], r
    assert c.quirks["tokens_field"] == "max_completion_tokens" and c.quirks["temperature"] is False
    assert "max_tokens" not in FakeModel.seen[-1]["keys"] and "temperature" not in FakeModel.seen[-1]["keys"]


def test_bad_key_and_missing_model_are_explained(endpoint, monkeypatch):
    monkeypatch.setenv("LLM_API_KEY", "wrong")
    r = check_connection()
    assert not r["ok"] and "401" in r["detail"] and "key" in r["detail"].lower()
    monkeypatch.setenv("LLM_API_KEY", "test-key")
    monkeypatch.setenv("LLM_MODEL", "missing-model")
    r = check_connection()
    assert not r["ok"] and "404" in r["detail"] and "stand-in-1" in r["models"]


def test_placeholder_key_is_reported_not_called(endpoint, monkeypatch):
    monkeypatch.setenv("LLM_API_KEY", "sk-...")
    assert LLMClient.from_env() is None
    assert "placeholder" in config.llm_settings()["reason"]
    assert not check_connection()["ok"] and not FakeModel.seen


def test_legacy_and_provider_variables_still_configure_the_client(monkeypatch):
    for k in ("LLM_API_KEY", "LLM_BASE_URL", "LLM_MODEL", "CA_API_KEY", "CA_BASE_URL", "CA_MODEL", "LLM_API_KEY_FILE",
              "CA_API_KEY_FILE", "OPENAI_API_KEY", "OPENROUTER_API_KEY"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("ANTHROPIC_API_KEY", "sk-ant-test")
    c = LLMClient.from_env()
    assert c.host == "api.anthropic.com" and c.base_url.endswith("/v1")
    monkeypatch.delenv("ANTHROPIC_API_KEY")
    monkeypatch.setenv("CA_API_KEY", "k")
    monkeypatch.setenv("CA_BASE_URL", "https://openrouter.ai/api/v1")
    assert LLMClient.from_env().host == "openrouter.ai"


def test_base_url_forms_people_paste():
    assert normalise_base_url("https://api.anthropic.com") == "https://api.anthropic.com/v1"
    assert normalise_base_url("https://api.anthropic.com/v1/") == "https://api.anthropic.com/v1"
    assert normalise_base_url("https://api.openai.com/v1/chat/completions") == "https://api.openai.com/v1"
    assert normalise_base_url("https://openrouter.ai/api") == "https://openrouter.ai/api/v1"


def test_dotenv_is_read_without_a_wrapper_script(tmp_path, monkeypatch):
    for k in ("LLM_API_KEY", "LLM_MODEL"):
        monkeypatch.delenv(k, raising=False)
    f = tmp_path / ".env"
    f.write_text('# comment\nLLM_API_KEY="abc123"\nexport LLM_MODEL=some-model  # trailing note\n')
    names = config.load_dotenv(f)
    assert set(names) == {"LLM_API_KEY", "LLM_MODEL"}
    s = config.llm_settings()
    assert s["api_key"] == "abc123" and s["model"] == "some-model"


def test_a_whole_turn_runs_on_live_tool_calls_not_the_scripted_stand_ins(endpoint, tmp_path):
    FakeModel.strict = True                                   # the hard case: a provider that needs adapting to
    sess = Session(load_scenario(), seed=7, client=LLMClient.from_env(), red_policy="agent",
                   log_path=str(tmp_path / "live.jsonl"))
    r = autoplay_turn(sess)
    assert r["critique"]["mode"] == "llm+tools", r["critique"]
    # the stand-in submits nothing useful for Blue's alternative plan or the narration, so the engine rightly
    # refuses those and uses its labelled stand-ins; the challenge and Red's move must have run live
    assert not [d for d in sess.degraded if "challenge" in d or "red_agent" in d], sess.degraded
    assert sess.tool_calls(), "no tool calls were logged"
    assert len(sess.tool_calls()) > 3
