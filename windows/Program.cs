using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Vroom Vroom Explorer")]
[assembly: AssemblyDescription("Side-scrolling driving adventure game")]
[assembly: AssemblyProduct("Vroom Vroom Explorer")]
[assembly: AssemblyVersion("1.1.0.0")]

namespace VroomVroomExplorer
{
    internal static class Program
    {
        [STAThread]
        private static void Main(string[] args)
        {
            try
            {
                string appDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "VroomVroomExplorer");
                Directory.CreateDirectory(appDir);

                // Extract the 100% self-contained single-file HTML (all JS, CSS, SVG & Fredoka font baked inside).
                // Using a fixed path in LocalApplicationData means:
                //   1. Zero localhost HTTP server -> zero ports, zero proxy/VPN conflicts, zero 404s ever!
                //   2. Even if Edge/Chrome hands the window off to an existing browser process, the game never drops!
                //   3. Fixed file:/// origin -> localStorage (coins, bikes, tyres, custom names) persists permanently!
                string htmlPath = Path.Combine(appDir, "VroomVroomExplorer.html");
                byte[] htmlBytes = LoadEmbeddedGameHtml();
                if (htmlBytes == null || htmlBytes.Length == 0)
                {
                    MessageBox.Show("Could not load embedded game data.", "Vroom Vroom Explorer",
                        MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return;
                }
                File.WriteAllBytes(htmlPath, htmlBytes);

                if (args != null && args.Length > 0 && args[0] == "--extract-only")
                {
                    Console.WriteLine(htmlPath);
                    return;
                }

                string fileUri = new Uri(htmlPath).AbsoluteUri;
                LaunchAppWindow(fileUri, htmlPath, appDir);
            }
            catch (Exception ex)
            {
                MessageBox.Show("Could not start Vroom Vroom Explorer:\n" + ex.Message,
                    "Vroom Vroom Explorer", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }

        private static byte[] LoadEmbeddedGameHtml()
        {
            Assembly asm = Assembly.GetExecutingAssembly();
            using (Stream s = asm.GetManifestResourceStream("asset.singlefile.html"))
            {
                if (s == null) return null;
                using (MemoryStream ms = new MemoryStream())
                {
                    s.CopyTo(ms);
                    return ms.ToArray();
                }
            }
        }

        private static void LaunchAppWindow(string fileUri, string htmlPath, string appDir)
        {
            List<string> candidates = new List<string>();
            string pf64 = Environment.GetEnvironmentVariable("ProgramW6432");
            string pf86 = Environment.GetEnvironmentVariable("ProgramFiles(x86)");
            string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);

            foreach (string root in new string[] { pf64, pf86, pf, local })
            {
                if (string.IsNullOrEmpty(root)) continue;
                candidates.Add(Path.Combine(root, @"Microsoft\Edge\Application\msedge.exe"));
                candidates.Add(Path.Combine(root, @"Google\Chrome\Application\chrome.exe"));
            }

            string profileDir = Path.Combine(appDir, "AppProfile");
            try { Directory.CreateDirectory(profileDir); } catch { }

            foreach (string exe in candidates)
            {
                if (!File.Exists(exe)) continue;
                try
                {
                    ProcessStartInfo psi = new ProcessStartInfo
                    {
                        FileName = exe,
                        Arguments = "--user-data-dir=\"" + profileDir + "\" "
                            + "--app=\"" + fileUri + "\" "
                            + "--window-size=1280,800 "
                            + "--no-first-run --no-default-browser-check --disable-background-mode "
                            + "--disable-features=Translate,msEdgeSidebarV2 "
                            + "--autoplay-policy=no-user-gesture-required",
                        UseShellExecute = false
                    };
                    Process.Start(psi);
                    return;
                }
                catch
                {
                }
            }

            // Universal fallback: open the self-contained HTML directly in the system default browser
            Process.Start(new ProcessStartInfo { FileName = htmlPath, UseShellExecute = true });
        }
    }
}
