#!/bin/bash
# Run separately from other renderers. Use a throwaway user directory.
set -euo pipefail
cd "$(dirname "$0")/.."
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
world="${1:-Saved/QA/Standard42.json}"
log="${2:-}"
[[ -f "$world" ]] || { echo 'Run Tests/check.sh or supply a generated exercise.' >&2; exit 2; }
[[ $# -le 2 ]] || { echo 'Usage: Tests/outbrief-render.sh [exercise.json [Watch.txt]]' >&2; exit 2; }
mkdir -p Saved/QA
root=$(mktemp -d "$PWD/Saved/QA/Outbrief.XXXXXXXX")
qa="$root/Saved/QA"
node - "$world" "$log" "$qa/Fixture" <<'NODE'
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict'), path=require('node:path');
const [exercise,log,out]=process.argv.slice(2);
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
const world=read(exercise), input=log ? read(log) : null, api={};
if(input?.record) assert.equal(input.id,world.id);
vm.runInNewContext(fs.readFileSync('Content/Rules/watch.js','utf8'),api);
const call=(op,extra={})=>{
  const result=JSON.parse(api.watchRequest(JSON.stringify({op,t:world.duration,...extra})));
  assert.ok(result.ok,result.why);
  return result;
};
const state=call('open',{world,save:input?.record ?? input});
const assessment=call('assess'), {save,cues}=call('save',{high:world.duration});
assert.equal(state.t,world.duration);
assert.equal(state.score,assessment.score);
fs.mkdirSync(out,{recursive:true});
fs.copyFileSync(exercise,path.join(out,'Exercise.json'));
fs.writeFileSync(path.join(out,'Watch.txt'),JSON.stringify({
  format:'sentry-native-1',id:world.id,seed:world.seed,heavy:world.meta.load==='heavy',
  time:world.duration,high:world.duration,hold:{passes:'all',events:true},cues,record:save
}));
fs.writeFileSync(path.join(out,'Check.json'),JSON.stringify(assessment));
// The transition QA watch uses a single native exposure on PIR-3.
if (input?.record && world.pirs.length===6 && save.shots.length===1 &&
    save.shots[0].pir==='PIR-3' && !save.shots[0].bumped && save.shots[0].availableAt<=world.duration) {
  const image=path.join(path.dirname(log),'Frame-0001.png');
  if (fs.existsSync(image)) fs.copyFileSync(image,path.join(out,'Frame-0001.png'));
}
NODE
echo "QA folder $qa"
if [[ -n "${WATCHFLOOR_PLAYER:-}" ]]; then
    game=("$WATCHFLOOR_PLAYER")
else
    game=("$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" -game -NoLiveCoding)
fi
"${game[@]}" -WatchPlanningQA -WatchOutbriefQA -WatchNativePixels -RenderOffscreen \
    -ResX=1728 -ResY=1084 -ForceRes -windowed -NoAnalytics -NoSound -nosplash -nop4 -unattended \
    -userdir="$root" -abslog="$root/Render.log"
id=$(cat "$qa/PlanRun.txt")
[[ "$id" =~ ^[a-fA-F0-9]{32}$ ]]
"${PYTHON:-python3}" -B Tests/outbrief-frames.py "$qa/PlanRun/$id"
