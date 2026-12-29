# Vroom Vroom Explorer

A bright, toddler-friendly side-scrolling driving & learning adventure built for a three-year-old — playable both on **Amazon Kindle Fire** (as a native offline Android app) and on **Windows** (as a standalone `.exe`).

---

## Downloads & Live Web Play

- **Play Online (Web / Tablet Browser):** https://0mattsmith.github.io/vroom-vroom-explorer/
- **Amazon Kindle Fire / Android APK (with Wi-Fi OTA Auto-Updater):** [Download `VroomVroomExplorer-KindleFire.apk`](https://github.com/0mattsmith/vroom-vroom-explorer/releases/latest/download/VroomVroomExplorer-KindleFire.apk) (local build: `dist/VroomVroomExplorer-KindleFire.apk`)
- **Windows Standalone App (single file, zero install):** [Download `VroomVroomExplorer-Windows.exe`](https://github.com/0mattsmith/vroom-vroom-explorer/releases/latest/download/VroomVroomExplorer-Windows.exe) (local build: `dist/VroomVroomExplorer-Windows.exe` / `Play Vroom Vroom Explorer.exe`)
- **Shareable Windows ZIP (EXE + offline Browser HTML):** [Download `VroomVroomExplorer-Windows-Share.zip`](https://github.com/0mattsmith/vroom-vroom-explorer/releases/latest/download/VroomVroomExplorer-Windows-Share.zip)

---

## Playing on Windows

Double-click **`Play Vroom Vroom Explorer.exe`** (or copy **`dist/VroomVroomExplorer-Windows.exe`** anywhere — even onto your Desktop or another Windows 10/11 PC).

- All game files, sound synthesis, and fonts are embedded directly inside the `.exe` (no installation, internet, or admin rights needed).
- Coins, unlocked bikes/cars, tyres, and custom names save automatically between sessions.
- **PC Arrow Controls:** On PC, the tablet corner touch buttons automatically swap out for a visual 4-arrow keycap HUD (`Right` = Go forward, `Left` = Reverse, `Up` / `Down` = Move up & down across lanes, `Space` = Honk horn / buckle seatbelt, `L` = Toggle headlights, `Esc` = Map; mouse clicks & drags interact with obstacles, friends, tools, and puzzles, and clicking the on-screen arrow keycaps works too!).

---

## Installing on Amazon Kindle Fire (One-Time Setup + Wi-Fi Auto-Updates!)

The APK works 100% offline, uses **no Google Play Services**, supports Fire OS 5, 6, 7, and 8 (`minSdk 21`), speaks words aloud using natural UK voice scoring, locks to landscape fullscreen, and **automatically checks GitHub Pages over Wi-Fi for new game updates** so you only ever need to sideload the APK **once**!

### One-Time Install (via Silk Browser or USB/ADB)
- **Directly on Kindle Fire (no cable needed):** Open **Silk Browser**, go to `https://github.com/0mattsmith/vroom-vroom-explorer/releases/latest`, tap **`VroomVroomExplorer-KindleFire.apk`**, and tap **Install** (allowing Unknown Sources if prompted).
- **Or via USB / ADB once:**
```powershell
adb install -r dist\VroomVroomExplorer-KindleFire.apk
```
After that, whenever updates are pushed to GitHub (`python publish.py`), the Kindle Fire app silently downloads the updated levels & scripts over Wi-Fi on launch (or on demand via **Check for Game Updates** in Grown-ups' Corner)!

---

## Grown-Ups' Corner (Personalise His & His Friends' Names!)

On the **Title Screen**, **press and hold the gear icon** in the top-right corner for **1.5 seconds** (held down so little fingers don't open it by accident):

- **Driver & 6 Friends Character Studio:** Customise your child's name and appearance alongside 6 real-life friends (name, skin tone, 9 hair styles, hair colour, trousers/shorts/dungarees/dress, glasses, top & bottoms colours) with a live waving preview and **"Hear"** voice test!
- **Voice picker & OTA updates:** Choose any installed voice style and tap **Check for Game Updates** anytime.
- **Drive buttons mode:** Switch between **Hold to drive** (default) or **Tap to start / tap to stop** (single-tap cruise mode!).
- **Audio toggles:** Toggle Voice, Music, and Sound Effects, or add bonus coins / unlock all vehicles.

---

## What's Inside the Game

- **Controls made for a 3-year-old:**
  - **Bottom-right green button** = Drive forward (sticky hold — keeps driving even if a little finger drifts off the button while holding!)
  - **Bottom-left blue button** = Reverse
  - **Slide finger up & down anywhere on the road** = Steer up and down across lanes
  - **Tap your vehicle** = Honk the horn!
  - **Gentle animated ghost hand** appears after a few seconds if he gets unsure what to tap or drag.
- **15 Land, Water & Underwater Vehicles + Safety Lessons:**
  - **8 Land Vehicles:** Car, Jeep, Tractor (with trailer!), Dirt Bike, Road Bike, Quad, ATV, Monster Truck
  - **6 Watercraft:** Wooden Raft, Rowing Boat, Canoe, Kayak, Jet Ski, Speedboat (requiring a **Lifejacket** before setting off!)
  - **Submarine:** Yellow Submarine with periscope, spinning brass propeller, porthole windows, and deep-sea searchlight!
  - **Interactive Garage:** Separate **Land** and **Boats & Submarine** tabs — buy paint colours, horns, Engine 1→2→3 speed upgrades, and **tap parts of any vehicle, boat, or submarine** to hear what each part is called and does!
- **11 Flowing Adventure Island Levels (with Out-and-Back Turnaround & Randomized Variety!):**
  - **Town (with High Street shops!), Farm, Forest, Mud, Dirt Track (fast Dirt Bike + stunt ramps!), Monster Hills (Monster Truck + rolling canyon hills & big jumps!), Snow, Building Site, Beach, Boat Bay (on water with dolphins, turtles & ocean cleanup!), and Under the Sea (submarine, sunken treasure chest & dark deep-sea cave!)**
  - **Round-Trip Journeys:** Reach the **Halfway** turnaround landmark to flip around and drive back the other way through fresh events and obstacles — including **dropping your friend off at their home**!
  - **Endless Adventure Loop:** Finishing the 11th destination (`Under the Sea`) flows straight back into `Town` on the connected island map, and each level shuffles events every playthrough!
  - **Wrong tyres get stuck!** Road tyres spin in **Snow** and **Mud**, and small tyres sink in **Deep Mud** and **Beach Sand** — opening the **Pit Stop** where he picks **Snow tyres**, **Mud tyres**, and sizes them up from **Small → Medium → Big**!
- **Obstacles, Tools, Bridges & Mini-Games:**
  - **Knock or POP obstacles:** Drive straight through cones, signs, hay bales, snowmen, barrels, sandcastles (+1 coin), **or stop and tap them to POP!** in a burst of confetti (+5 coins & speaks the object's name).
  - **Friends along the road:** Car stops automatically — drag his friend into a seat and buckle their seatbelt (or put on their spare helmet; if seats are full, they pedal along behind on their own bicycle with a helmet!).
  - **Tools & Tough Blockers:** Pick up an **Axe** (chops fallen trees — *"One, two, three — Timber!"*), **Hammer** (smashes giant boulders), **Spade** (digs through snowdrifts), and **Key** (unlocks farm gates).
  - **3 Different Bridge Builders:**
    1. **Plank Bridge:** Drag wooden planks across the river gap.
    2. **Floating Barrel Raft:** Drag barrels into the water (*"It floats!"*) to support a floating bridge.
    3. **Draw-a-Bridge:** Draw a bridge across the chasm directly with his finger — the car follows the exact curve he drew!
  - **Roadside Mini-Games & Real-World Learning:**
    - **Stack old tyres** neatly at the side of the road (counting 1 to 5).
    - **Tidy up rubbish** by dragging litter into the wheelie bin (counting 1 to 6).
    - **Herd lost sheep** back through the farm gate into their field.
    - **Traffic lights** (Red = Stop, Amber = Get ready, Green = Go) & **Animal crossings** (ducks, cows, penguins, crabs).
    - **Dark tunnels** (tap the lightbulb button to switch headlights on!), **Petrol station** (drag fuel nozzle to fill the tank from E to F), **Car Wash** (scrub muddy spots off with bubbles!), and **Flat tyre repair** (drag the spare wheel on when nails pop a tyre!).

---

## Rebuilding & Publishing OTA Updates

To rebuild local Windows & Kindle Fire packages only:
```powershell
python build.py
```

To bump the version, rebuild all packages, push an instant Wi-Fi OTA update to GitHub Pages (for Kindle Fire), and publish a new GitHub Release in one command:
```powershell
python publish.py "Describe your update here"
```
