"""
Builds all distributions of Vroom Vroom Explorer:
  1. dist/VroomVroomExplorer-SingleFile.html   (100% self-contained single HTML file, works offline anywhere)
  2. dist/VroomVroomExplorer-Windows.exe       (serverless standalone Windows .exe, zero ports, zero 404s)
  3. dist/VroomVroomExplorer-Windows-Share.zip (ready-to-send ZIP for friends)
  4. dist/VroomVroomExplorer-KindleFire.apk    (signed Android / Amazon Kindle Fire APK, minSdk 21)
"""
import base64, os, re, shutil, subprocess, sys, zipfile

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(ROOT, "dist")
os.makedirs(DIST, exist_ok=True)

def safe_copy_exe(src_exe, dst_exe):
    old_exe = dst_exe + ".old"
    try:
        if os.path.exists(old_exe):
            os.remove(old_exe)
    except OSError:
        pass
    try:
        shutil.copy2(src_exe, dst_exe)
        return True
    except PermissionError:
        try:
            os.replace(dst_exe, old_exe)
            shutil.copy2(src_exe, dst_exe)
            return True
        except OSError as e:
            print(f" (Note: {os.path.basename(dst_exe)} is currently open: {e})")
            return False

def build_single_html():
    html = open(os.path.join(ROOT, "index.html"), "r", encoding="utf-8").read()
    # Inline Fredoka.ttf as base64 data URI
    ttf_b64 = base64.b64encode(open(os.path.join(ROOT, "fonts", "Fredoka.ttf"), "rb").read()).decode("ascii")
    html = html.replace("url('fonts/Fredoka.ttf')", f"url('data:font/ttf;base64,{ttf_b64}')")
    # Inline icon.svg as base64 data URI & remove external manifest / service-worker registration
    svg_b64 = base64.b64encode(open(os.path.join(ROOT, "icon.svg"), "rb").read()).decode("ascii")
    html = html.replace('<link rel="manifest" href="manifest.json">', "")
    html = html.replace('href="icon.svg"', f'href="data:image/svg+xml;base64,{svg_b64}"')
    html = re.sub(r"if \('serviceWorker' in navigator[^\n]*\n[^\n]*\n\s*\}", "", html)
    # Inline optional offline UK Neural Voice Pack (audio/voice_index.json + audio/voice_pack.bin)
    vp_idx = os.path.join(ROOT, "audio", "voice_index.json")
    vp_bin = os.path.join(ROOT, "audio", "voice_pack.bin")
    if os.path.isfile(vp_idx) and os.path.isfile(vp_bin):
        idx_json = open(vp_idx, "r", encoding="utf-8").read()
        bin_b64 = base64.b64encode(open(vp_bin, "rb").read()).decode("ascii")
        vp_tag = f'<script>window.__VOICE_INDEX__={idx_json};window.__VOICE_PACK_B64__="{bin_b64}";</script>\n'
        html = html.replace('<script src="js/core.js"></script>', vp_tag + '<script src="js/core.js"></script>', 1)
    # Inline all <script src="js/..."></script>
    def repl_script(m):
        js_rel = m.group(1)
        js_code = open(os.path.join(ROOT, js_rel.replace("/", os.sep)), "r", encoding="utf-8").read()
        return "<script>\n" + js_code + "\n</script>"
    html = re.sub(r'<script src="(js/[^"]+)"></script>', repl_script, html)

    out_html = os.path.join(DIST, "VroomVroomExplorer-SingleFile.html")
    with open(out_html, "w", encoding="utf-8") as f:
        f.write(html)
    print(" ->", out_html, f"({os.path.getsize(out_html):,} bytes)")
    return out_html

def build_windows():
    out_html = build_single_html()
    csc = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
    if not os.path.exists(csc):
        csc = r"C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe"
    tmp_exe = os.path.join(DIST, "_vroom_build_tmp.exe")
    out_exe = os.path.join(DIST, "VroomVroomExplorer-Windows.exe")
    root_exe = os.path.join(ROOT, "Play Vroom Vroom Explorer.exe")
    ico = os.path.join(ROOT, "windows", "app.ico")
    src = os.path.join(ROOT, "windows", "Program.cs")
    cmd = [
        csc, "/nologo", "/optimize+", "/target:winexe",
        "/out:" + tmp_exe,
        "/win32icon:" + ico,
        "/r:System.dll", "/r:System.Windows.Forms.dll",
        f"/resource:{out_html},asset.singlefile.html",
        src,
    ]
    print("Compiling serverless Windows standalone .exe ...")
    subprocess.check_call(cmd, cwd=ROOT)
    safe_copy_exe(tmp_exe, out_exe)
    safe_copy_exe(tmp_exe, root_exe)
    try: os.remove(tmp_exe)
    except OSError: pass
    print(" ->", out_exe, f"({os.path.getsize(out_exe):,} bytes)")

    readme_txt = (
        "VROOM VROOM EXPLORER\r\n"
        "====================\r\n\r\n"
        "HOW TO PLAY ON WINDOWS:\r\n"
        "  - Double-click 'Vroom Vroom Explorer.exe' to open the game in its own window!\r\n"
        "    (Or double-click 'Vroom Vroom Explorer (Browser Version).html' to play in any web browser —\r\n"
        "     both work 100% offline with nothing to install!)\r\n\r\n"
        "CONTROLS:\r\n"
        "  - Right Arrow  : Drive forward\r\n"
        "  - Left Arrow   : Reverse\r\n"
        "  - Up / Down    : Move up and down across the road\r\n"
        "  - Spacebar     : Honk the horn (or buckle seatbelt at the start)\r\n"
        "  - Mouse        : Click obstacles to POP them for coins, or drag friends, helmets, tools & bridge parts!\r\n"
        "  - Touchscreen  : Automatically switches to big corner touch buttons on tablets/touchscreens!\r\n\r\n"
        "GROWN-UPS' CORNER (PERSONALISE NAMES!):\r\n"
        "  - On the title screen, press and HOLD the gear icon in the top-right corner for 1.5 seconds.\r\n"
        "  - Type in your child's name and up to 6 friends' names — they will wave along the road\r\n"
        "    and the game's voice will call them out by name!\r\n"
    )

    out_zip = os.path.join(DIST, "VroomVroomExplorer-Windows-Share.zip")
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.write(out_exe, "Vroom Vroom Explorer/Vroom Vroom Explorer.exe")
        z.write(out_html, "Vroom Vroom Explorer/Vroom Vroom Explorer (Browser Version).html")
        z.writestr("Vroom Vroom Explorer/HOW TO PLAY.txt", readme_txt)
    print(" ->", out_zip, f"({os.path.getsize(out_zip):,} bytes)")

def build_android():
    gradle = shutil.which("gradle")
    if not gradle:
        print("Gradle not found on PATH; skipping Android rebuild.")
        return
    env = os.environ.copy()
    jdk = r"C:\Program Files\Android\openjdk\jdk-21.0.8"
    sdk = os.path.join(os.environ.get("LOCALAPPDATA", ""), "Android", "Sdk")
    if os.path.exists(jdk): env["JAVA_HOME"] = jdk
    if os.path.exists(sdk): env["ANDROID_HOME"] = sdk
    print("Building signed Kindle Fire APK ...")
    subprocess.check_call([gradle, "assembleRelease", "--console=plain"],
                          cwd=os.path.join(ROOT, "android"), env=env)
    apk_src = os.path.join(ROOT, "android", "app", "build", "outputs", "apk", "release", "app-release.apk")
    apk_dst = os.path.join(DIST, "VroomVroomExplorer-KindleFire.apk")
    shutil.copy2(apk_src, apk_dst)
    print(" ->", apk_dst, f"({os.path.getsize(apk_dst):,} bytes)")

if __name__ == "__main__":
    only = sys.argv[1] if len(sys.argv) > 1 else "all"
    if only in ("all", "windows"): build_windows()
    if only in ("all", "android"): build_android()
