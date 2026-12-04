# Smart Leftover & Ingredient Tracker — FreshKeeper

A complete, offline, object-oriented Java 17 + Swing desktop application for managing kitchen ingredients, tracking expiry dates, rescuing leftovers, discovering recipes from available stock, maintaining a shopping list and measuring food waste.

This project was built as a second-year **Object Oriented Programming (Java)** university project for **BITS Pilani, Dubai Campus**. It uses no database, no cloud service, no login and no paid API. Every record is stored in local text files.

---

## Verification status (honest summary)

| Item | Status |
|---|---|
| Java source compiles with `--release 17` | Tested (JDK 17) |
| Backend tests: CRUD, validation, expiry, recipes, analytics, shopping, file persistence, notifications (`tests/SmokeTest.java`) | Tested — all pass |
| Swing window, unread bell badge, notification popup (`tests/GuiSmokeTest.java`) | Tested under a virtual display |
| jpackage `app-image` with bundled runtime, launched without system Java, writes data to user folder | Tested on Linux (proves the pipeline; not a Windows build) |
| Windows `.exe` / `.msi` installers | **Built by `packaging/windows/build-windows.ps1` on Windows only. Must be installed and tested on a clean Windows 11 machine using the checklist in `docs/TEST_CASES.md` before submission.** |

## 1. Features

| Module | What it does |
|---|---|
| Dashboard | Live statistics, expiry watchlist, impact donut chart, recipe previews, activity summary, quick actions |
| Ingredient Management | Add, edit, delete, search, filter by category, sort by expiry, full-detail dialog, validation |
| Expiry Tracker | Calculates expired / today / within 3 days / fresh from real `LocalDate` values; visual indicators |
| Leftover Management | Record meals, quantity, preparation and use-by dates, mark consumed / wasted / restore |
| Recipe Recommendations | 15 local recipes; rule-based matching; match percentage; missing items; expiry priority boost |
| Shopping List | Add, edit quantity, delete, toggle purchased, bulk-add missing recipe ingredients |
| Food Waste Analytics | Added / consumed / wasted / saved, waste percentage, category bars and donut chart drawn with Java2D |
| Settings & About | Project details, team placeholders, demo flow, reset sample data, clear data |

## 2. Technologies and requirements

- Java Development Kit (JDK) 17 or newer (Java 11+ also works)
- Java Swing (`javax.swing`) and Java AWT (`java.awt`) — both are part of the JDK
- `ArrayList`, `Collections`/`Comparator`, `LocalDate`, `DateTimeFormatter`
- `BufferedReader`, `BufferedWriter`, `FileReader`, `FileWriter`
- Custom exceptions and multithreading (`Thread`)
- No Maven, Gradle or external dependency is required

## 3. Build and run

```bash
cd SmartLeftoverTracker
chmod +x build.sh run.sh
./build.sh
./run.sh
```

Manual alternative:

```bash
mkdir -p bin
find src -name "*.java" > sources.txt
javac -encoding UTF-8 -d bin @sources.txt
cp -r resources/images bin/images
java -cp bin main.Main
```

Headless smoke test (no GUI needed):

```bash
./build.sh
javac -encoding UTF-8 -cp bin -d bin tests/SmokeTest.java
java -cp bin SmokeTest
```

IntelliJ IDEA: open the folder → mark `src` as Sources Root → run `main.Main`.
Eclipse: File → Open Projects into Workspace → new Java project → add `src` → run `main.Main`.

On first launch, realistic sample records are created automatically in your user data folder (see "Where your data is stored" below). Data is saved after every change.

## 3A. Windows installation (for the teacher — no Java needed)

FreshKeeper ships as a Windows installer with its own bundled Java runtime. You do **not** need to install Java, the JDK, Maven, VS Code or IntelliJ.

**Requirements:** Windows 11 64-bit. No administrator rights are needed (the installer is per-user).

1. Download `FreshKeeper-Setup.exe` (or `FreshKeeper-1.0.0.msi`) from the release folder.
2. Double-click the installer. If Windows SmartScreen shows "Windows protected your PC", click **More info → Run anyway** (the app is not code-signed).
3. Follow the wizard. You can choose the install folder. Leave **Create desktop shortcut** and **Start Menu** options ticked.
4. Launch **FreshKeeper** from the desktop icon or the Start Menu.

**Portable option (no installer):** unzip `FreshKeeper-Portable-1.0.0.zip` anywhere and double-click `FreshKeeper\FreshKeeper.exe`.

**Uninstall:** Settings → Apps → Installed apps → FreshKeeper → Uninstall. Your data is kept (see below).

### Where your data is stored
Records are written to a writable per-user folder, never to the program folder:

- Windows: `%APPDATA%\FreshKeeper\` (for example `C:\Users\<you>\AppData\Roaming\FreshKeeper\`)
- Files: `ingredients.txt`, `leftovers.txt`, `shopping.txt`, `read-notifications.txt`
- Settings → **Open data folder** opens it directly.
- To use a different folder for testing, set the environment variable `FRESHKEEPER_DATA` before starting the app.

### Using the app
1. **Dashboard** — statistics, expiry watchlist, impact chart, recipe previews. Click any card or table row to navigate.
2. **Ingredients** — click **+ Add ingredient**; select a row and use **Edit selected**, **Mark consumed** or **Delete selected**; double-click a row for full details. Search is in the top bar.
3. **Expiry Tracker** — Expired / Today / Within 3 days / Fresh, calculated from today's date.
4. **Leftovers** — **+ Record leftover**, then mark each card Consumed, Wasted or Restore.
5. **Recipe Ideas** — rule-based matches; **Add missing** pushes missing ingredients to the shopping list.
6. **Shopping List** — add items, toggle purchased, edit quantity, delete, add recipe suggestions.
7. **Waste Analytics** — saved vs wasted kilograms, waste %, category charts.
8. **Settings & About** — project team, reset sample data, clear all data, open data folder.
9. **Bell icon (top bar)** — shows expired, expiring and leftover-due notifications with an unread badge. Use **Mark all as read**.

## 3B. Building the Windows installer (for the team)

Build machine: Windows 11 64-bit.

1. Install **Eclipse Temurin JDK 25** (https://adoptium.net) and set `JAVA_HOME` to its folder (for example `C:\Program Files\Eclipse Adoptium\jdk-25...`).
2. Install **WiX Toolset 3.14** (https://github.com/wixtoolset/wix3/releases) and make sure `light.exe` and `candle.exe` are on PATH. WiX is required for both EXE and MSI installers.
3. Open PowerShell in the project folder and run:

```powershell
powershell -ExecutionPolicy Bypass -File packaging\windows\build-windows.ps1
```

The script produces, in `dist\`:

| Output | Description |
|---|---|
| `FreshKeeper-1.0.0.exe` | Windows installer (rename to `FreshKeeper-Setup.exe` for submission) |
| `FreshKeeper-1.0.0.msi` | Windows Installer package |
| `FreshKeeper-Portable-1.0.0.zip` | Portable app image with the bundled runtime |

Intermediate step: `build\app-image\FreshKeeper\FreshKeeper.exe` is the app-image produced before the installers are built, and it is the first thing to test.

Installer features: desktop shortcut, Start Menu group "FreshKeeper", selectable install folder, per-user install, fixed upgrade identifier so future versions upgrade cleanly, and the custom FreshKeeper icon.

Java compatibility: the code is compiled with `javac --release 17`, so it runs on Java 17 and newer. The installer bundles the JDK 25 runtime it was built with, so end users need nothing else.

## 4. Folder structure

```
SmartLeftoverTracker/
├── src/
│   ├── main/Main.java                 # application entry point
│   ├── interfaces/                    # Trackable, Saveable
│   ├── models/                        # FoodItem, Ingredient, Leftover, ShoppingItem, Recipe
│   ├── exceptions/                    # ValidationException, InvalidRecordException, StorageException
│   ├── utils/                         # DateUtil, ValidationUtil, EncodingUtil
│   ├── storage/                       # FileRepository, SampleData
│   ├── services/                      # DataService, InventoryService, ExpiryService,
│   │                                  # RecipeService, AnalyticsService
│   └── gui/                           # MainFrame, Theme, ChartPanel
├── resources/images/                  # bundled local food photographs
├── packaging/                         # jpackage scripts, Windows .ico, icon PNGs (see packaging/README-PACKAGING.md)
├── tests/                             # SmokeTest (backend) and GuiSmokeTest (Swing)
├── docs/                              # diagrams, report, viva questions, test cases, image credits
├── .gitignore                         # keeps bin/, build/, dist/ and personal data out of Git
├── build.sh / run.sh
└── README.md
```

## 5. Important classes

- **`FoodItem`** — abstract base class; private fields and public getters/setters (encapsulation) and abstract `statusLabel()` (abstraction/polymorphism).
- **`Ingredient` / `Leftover`** — extend `FoodItem`; override `statusLabel()`, `getExpiryDate()` and file serialization; runtime polymorphism demonstrated in `InventoryService.allFoodItems()`.
- **`Trackable`** — interface requiring expiry date, remaining days, status and expiring-soon check.
- **`Saveable`** — interface implemented by all persistent records (`serialize` / `deserialize`).
- **`FileRepository<T>`** — generic file storage using `BufferedReader`/`BufferedWriter` with delimiter escaping, corrupt-line skipping and automatic file creation.
- **`InventoryService`** — all CRUD operations; overloaded `addIngredient(...)` and `addLeftover(...)`; search, filter and sort with `ArrayList` and `Comparator`.
- **`RecipeService`** — the 15-recipe collection and the rule-based matcher. It is deliberately *rule-based*, not AI.
- **`ExpiryService.ExpiryMonitor`** — daemon background thread that refreshes alerts every minute.
- **`MainFrame`** — sidebar, eight screens, tables, dialogs, confirmation prompts and notifications.
- **`ChartPanel`** — custom Java2D bar and donut charts; no chart library needed.

## 6. File storage format

Each line is one record, fields separated by `|`. Names and notes are escaped (`|` → `%7C`, `\` → `%5C`, newline → `%0A`) by `EncodingUtil`. Dates use ISO `yyyy-MM-dd` through `DateTimeFormatter.ISO_LOCAL_DATE`.

- `data/ingredients.txt`: `id|name|category|quantity|unit|purchase|expiry|location|notes`
- `data/leftovers.txt`: `id|name|quantity|unit|prepared|useBy|status|source|notes`
- `data/shopping.txt`: `id|name|quantity|unit|purchased|source`

Missing files are created; empty files are allowed; malformed lines are reported to the console and skipped so one bad line never destroys the rest of the data. Saving never appends blindly — the full current list is rewritten safely after each change.

## 7. OOP concepts demonstrated

| Concept | Where to look |
|---|---|
| Encapsulation | Private fields + getters/setters in all model classes |
| Inheritance | `Ingredient extends FoodItem`, `Leftover extends FoodItem` |
| Abstraction | `FoodItem` abstract class with abstract `statusLabel()`; `Trackable`, `Saveable` interfaces |
| Polymorphism | `List<FoodItem>` holds both types; `statusLabel()` dispatch at runtime; `printPolymorphicStatus()` |
| Method overloading | `InventoryService.addIngredient(Ingredient)` vs `addIngredient(8 parameters)`; `Ingredient.details()` vs `details(boolean)` |
| Interfaces | `Trackable`, `Saveable` implemented by relevant classes |
| Composition | `Recipe` contains `RecipeIngredient` objects; `DataService` owns repositories |
| Collections | `ArrayList`, `HashMap`, `Comparator` sorting |
| Exception handling | try/catch/finally in `FileRepository`, custom exceptions, form validation |
| Multithreading | `ExpiryService.ExpiryMonitor` background thread with Swing-safe callback |
| Event handling | `ActionListener`, `MouseAdapter` on tables in `MainFrame` |

## 8. 5-minute demonstration flow

1. Start the app → dashboard statistics and expiry alerts.
2. Add an ingredient with a near expiry date → validation and watchlist update.
3. Open Expiry Tracker → show the four calculated status groups.
4. Record a leftover → mark it consumed → analytics updates.
5. Open Recipe Ideas → explain match %, missing ingredients and priority boost.
6. Add missing ingredients → Shopping List → mark one purchased.
7. Open Waste Analytics → explain kg conversion and waste percentage.
8. Settings → explain packages and run "Print OOP demonstration" (console output).

## 9. Troubleshooting

- **`class file not found`** — run `./build.sh` first, then `./run.sh` from the project folder.
- **Blank food images** — the app still works; images are optional. Check `bin/images` after building.
- **`javac: command not found`** — install JDK 17 and add its `bin` folder to PATH.
- **Port/permission errors** — run from a writable folder so `data/` can be created.
- **Corrupted data line** — the line is skipped and logged; remaining records load normally.
- **Reset demo** — Settings → Reset sample data.

## 10. Further documentation

- `docs/DIAGRAMS.md` — UML class diagram, use case diagram and flowchart (Mermaid source)
- `docs/REPORT.md` — full university project report (also provided as editable `REPORT.docx`)
- `docs/VIVA.md` — 30 likely viva questions with beginner-friendly answers
- `docs/TEST_CASES.md` — 20 test cases and expected results
- `docs/IMAGE_CREDITS.md` — photo sources and licences
