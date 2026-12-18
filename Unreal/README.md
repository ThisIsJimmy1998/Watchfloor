# Watchfloor Unreal camera on macOS

Double-click **Launch Unreal Camera.command** at the repository root. The launcher builds the editor target, starts the local game server and runs the camera offscreen. It opens [Watchfloor with the Unreal camera](http://127.0.0.1:8876/?unreal=1) after the renderer publishes a new heartbeat. Keep Terminal open. Press **Control-C** there to stop both processes. Closing the browser alone leaves them running.

The browser owns the watch, rules and sensor controls. The camera receives scene geometry and view requests through the local server. Use the same browser profile and address to resume your watch. Local exercise files live in `runs/continuous/`, and the browser keeps the decision history. The renderer uses `Unreal/Saved/Exchange/` for temporary frames, heartbeats and cached meshes.

## First launch from a clone

Install Unreal Engine 5.9 for Mac, Xcode with the Metal toolchain and Python 3.10 or newer. Open Xcode once to finish setup. The default engine folder is `/Users/Shared/Epic Games/UE_5.9`. Set `UE_ROOT` to a different engine folder or `DEVELOPER_DIR` to a different Xcode developer directory if needed.

From the repository root, run the following to create an independent Python environment and launch the game.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
bash "Launch Unreal Camera.command"
```

The launcher can also do the Python setup automatically. It first checks this checkout's `.venv`, then a sibling `../Watchfloor/.venv`. If neither works it installs the requirements locally. The committed browser bundle is included. After changing browser source, rebuild it with `npm ci` and `npm run build` from the repository root.

## Troubleshooting

- Keep port 8876 available and use one renderer per exchange directory. The server binds to IPv4 loopback and preserves the original restriction on launching when `APP_PASSCODE` is configured.
- Allow time for first-run shader compilation. The launcher waits up to ten minutes. Check Terminal and `Unreal/Saved/Logs/WatchCamera.log` if setup fails.
- [Renderer status](http://127.0.0.1:8876/api/unreal/ready) should show `{"ready":true}` during use. To compare the original camera while the server is running, open [Watchfloor without the Unreal flag](http://127.0.0.1:8876/).
