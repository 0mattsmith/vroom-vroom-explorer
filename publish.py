"""
One-command publisher for Vroom Vroom Explorer:
  python publish.py "Short note about what changed"

What it does automatically:
  1. Bumps build number & patch version in version.json and js/data.js
  2. Rebuilds SingleFile HTML, Windows .exe, Windows Share .zip, and Kindle Fire .apk
  3. Commits & pushes web assets to GitHub main -> GitHub Pages serves the OTA update
     (Kindle Fire tablets on Wi-Fi pick up the new game update automatically on launch!)
  4. Uploads the fresh APK, EXE, HTML, and ZIP to the latest GitHub Release
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))

def run(cmd, check=True):
    print(">>", " ".join(cmd))
    return subprocess.run(cmd, cwd=ROOT, check=check)

def main():
    notes = sys.argv[1] if len(sys.argv) > 1 else "New levels, improvements & fixes!"
    ver_path = os.path.join(ROOT, "version.json")
    meta = json.load(open(ver_path, "r", encoding="utf-8"))

    old_build = int(meta.get("build", 200))
    new_build = old_build + 1
    parts = [int(x) for x in meta.get("version", "2.0.0").split(".")]
    while len(parts) < 3:
        parts.append(0)
    parts[2] += 1
    new_ver = f"{parts[0]}.{parts[1]}.{parts[2]}"

    meta["build"] = new_build
    meta["version"] = new_ver
    meta["notes"] = notes
    with open(ver_path, "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)
        f.write("\n")

    data_js_path = os.path.join(ROOT, "js", "data.js")
    data_js = open(data_js_path, "r", encoding="utf-8").read()
    data_js = re.sub(r"G\.GAME_VERSION\s*=\s*'[^']+';", f"G.GAME_VERSION = '{new_ver}';", data_js)
    data_js = re.sub(r"G\.GAME_BUILD\s*=\s*\d+;", f"G.GAME_BUILD = {new_build};", data_js)
    with open(data_js_path, "w", encoding="utf-8") as f:
        f.write(data_js)

    print(f"Bumped version to v{new_ver} (build {new_build})")
    run([sys.executable, "build.py"])

    run(["git", "add", "-A"])
    run(["git", "commit", "-m", f"Release v{new_ver}: {notes}"])
    run(["git", "push", "origin", "main"])

    tag = f"v{new_ver}"
    dist_files = [
        os.path.join("dist", "VroomVroomExplorer-KindleFire.apk"),
        os.path.join("dist", "VroomVroomExplorer-Windows.exe"),
        os.path.join("dist", "VroomVroomExplorer-Windows-Share.zip"),
        os.path.join("dist", "VroomVroomExplorer-SingleFile.html"),
    ]
    existing = [f for f in dist_files if os.path.exists(os.path.join(ROOT, f))]
    run(["gh", "release", "create", tag, *existing, "--title", f"Vroom Vroom Explorer {tag}", "--notes", notes])
    print(f"\nPublished {tag}! Kindle Fire will auto-update over Wi-Fi on next launch.")

if __name__ == "__main__":
    main()
