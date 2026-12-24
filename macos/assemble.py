"""Assemble an Apple silicon local test build from isolated build products."""
import importlib.metadata
import os
from pathlib import Path
import plistlib
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

os.chdir(Path(__file__).resolve().parent.parent)
target = Path(os.environ.get("WATCHFLOOR_STAGE", "work")) / "install"
camera = Path("Unreal/Saved/StagedBuilds/Mac/WatchCamera-Mac-Shipping.app")
server = Path("work/frozen/WatchfloorService")
build = subprocess.check_output(["node", "--input-type=module", "-e",
    "import {buildFingerprint} from './frontend/build.mjs'; console.log(buildFingerprint())"], text=True).strip()
player = Path("watchfloor/web/continuous.js").read_bytes()
if build.encode() not in player or b"/api/unreal/frame" not in player or b"WebGLRenderer" in player:
    sys.exit("Run npm run build first")


def sign(bundle):
    # Finder metadata on copied directories is not part of a signed bundle.
    for name in ("com.apple.FinderInfo", "com.apple.ResourceFork"):
        subprocess.run(["/usr/bin/xattr", "-rsd", name, str(bundle)], stderr=subprocess.DEVNULL)
    subprocess.run(["codesign", "--verbose=3", "--force", "--sign", "-", "--timestamp=none", str(bundle)], check=True)
    subprocess.run(["codesign", "--verify", "--deep", "--strict", str(bundle)], check=True)


def notices(folder):
    folder.mkdir()
    shutil.copy(Path(sys.base_prefix) / "lib" / f"python{sys.version_info.major}.{sys.version_info.minor}" / "LICENSE.txt", folder / "Python.txt")
    for line in Path("macos/requirements.txt").read_text().splitlines():
        name = line.split("==")[0]
        dist = importlib.metadata.distribution(name)
        for file in dist.files or ():
            if file.name.lower().startswith(("license", "copying", "notice")):
                dest = folder / (name + "-" + "_".join(file.parts).replace("/", "_"))
                if file.locate().is_file():
                    shutil.copy(file.locate(), dest)
    three = next(d / "node_modules/three/LICENSE" for d in [Path.cwd(), *Path.cwd().parents] if (d / "node_modules/three/LICENSE").is_file())
    shutil.copy(three, folder / "Three.txt")


with TemporaryDirectory(dir=target.parent) as temp:
    stage = Path(temp) / "install"
    app = stage / "Watchfloor.app"
    contents = app / "Contents"
    resources = contents / "Resources"
    (contents / "MacOS").mkdir(parents=True)
    resources.mkdir()
    shutil.copy("work/Watchfloor", contents / "MacOS/Watchfloor")
    shutil.copy("work/Watchfloor.icns", resources)
    shutil.copy("macos/smoke.js", resources)
    info = dict(CFBundleName="Watchfloor", CFBundleDisplayName="Watchfloor", CFBundleExecutable="Watchfloor",
                CFBundleIdentifier="org.watchfloor.mac", CFBundlePackageType="APPL", CFBundleIconFile="Watchfloor.icns",
                CFBundleShortVersionString="3.2.0", CFBundleVersion="1", WatchfloorBuild=build,
                LSMinimumSystemVersion="14.0", LSArchitecturePriority=["arm64"], NSPrincipalClass="NSApplication",
                NSHighResolutionCapable=True, NSAppTransportSecurity=dict(NSAllowsLocalNetworking=True))
    (contents / "Info.plist").write_bytes(plistlib.dumps(info))
    shutil.copytree(server, resources / "Server", symlinks=True, copy_function=shutil.copy)
    runtime = resources / "Camera" / camera.name
    shutil.copytree(camera, runtime, symlinks=True, copy_function=shutil.copy)
    plist = runtime / "Contents/Info.plist"
    data = plistlib.loads(plist.read_bytes())
    data.update(CFBundleIdentifier="org.watchfloor.mac.camera", LSUIElement=True)
    plist.write_bytes(plistlib.dumps(data))
    sign(runtime)

    # Include only versioned player resources, never a save, log or exchange.
    files = subprocess.check_output(["git", "ls-files", "-z", "--", "watchfloor/web"]).decode().split("\0")
    # Generated player files are packaged even in a source-only checkout.
    for name in ["continuous.js", "continuous.js.LEGAL.txt", "continuous.css"]:
        path = "watchfloor/web/" + name
        if path not in files:
            files.append(path)
    for file in filter(None, files):
        src = Path(file)
        dest = resources / src.relative_to("watchfloor")
        if src.is_symlink() or not src.is_file():
            sys.exit(f"Unexpected web asset {src}")
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(src, dest)
    if not (resources / "web/assets/geo/index.json").is_file():
        sys.exit("Missing terrain catalogue")
    if not (resources / "web/assets/relief.bin").is_file():
        sys.exit("Missing flight terrain")
    for link in resources.rglob("*"):
        if link.is_symlink() and not link.resolve(strict=True).is_relative_to(resources.resolve()):
            sys.exit(f"External runtime dependency {link}")
    notices(resources / "Licenses")
    sign(app)
    (stage / "Applications").symlink_to("/Applications")
    if target.exists():
        if not (target / "Watchfloor.app/Contents/Info.plist").is_file():
            sys.exit(f"Unexpected staging directory {target}")
        target.rename(Path(temp) / "previous")
    stage.rename(target)
    print(f"Watchfloor {build} staged in {target} with {len(files)-1} player files")
