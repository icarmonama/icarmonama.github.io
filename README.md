# Iker Carmona — Software & Game Development Portfolio

Personal English portfolio with eight projects, playable demos, Osiris development footage, and a one-page résumé. The site uses static HTML, CSS, and JavaScript with no build step or external fonts.

## Open the downloaded ZIP

Extract the entire archive first. Python 3 is required for the local launcher.

- Windows: run `START-WINDOWS.bat`.
- macOS/Linux: run `START-MAC-LINUX.command`, or run `python3 run_portfolio.py` in the extracted folder.
- Windows terminal alternative: `py -3 run_portfolio.py`.

The launcher serves the folder at `http://127.0.0.1:8765/index.html` (or another free port) and opens the browser. Keep the terminal open while using the demos. The server is accessible only from your own computer.

**Do not double-click the Godot HTML file.** Local `file://` pages cannot fetch Godot's WebAssembly and resource pack, resulting in “Failed to fetch”. The Godot HTML now detects this case and displays instructions without attempting the blocked request. The main portfolio also explains how to open the downloaded folder correctly. Memory Canvas now includes classic-script builds so its HTML can also be opened directly from the extracted folder in browsers that allow local scripts and storage. A publicly hosted website does not require the visitor to install Python.

For development, a standard static server also works: `python -m http.server 3000` from this folder. Serve the whole directory and keep the `.wasm`, `.pck`, and JavaScript assets together.

## Edit

- `index.html`: personal profile, skills, eight project cards.
- `style.css`: Japanese corporate cyberpunk visual design in black, red, and off-white; responsive layouts.
- `app.js`: category filters and local-file guidance.
- `tools/build_memory_browser.py`: regenerates classic-script Memory Canvas files after editing the original modules.
- `cv.html`: résumé and A4 print stylesheet.
- `assets/Iker-Carmona-CV.pdf`: generated from `cv.html`; regenerate after editing.
- `demos/`: runnable project copies.

## Projects and attribution

1. Rush Hour — Iker Carmona and Pau Martínez. Supplied ZIP. A 12-level JavaScript sliding puzzle with MVC organisation, constrained mouse dragging, undo, and move counts. The original source and README are retained under `demos/rush-hour/`. Individual authorship of particular systems has not been assigned.
2. Snake Rift — supplied ZIP. JavaScript and WebGL2 game with portals, energy, scoring, and collisions.
3. Robotic Arm — supplied ZIP. WebGL2 hierarchical model, animation, and controls.
4. Lockpicking — https://github.com/phaser-iker-gerard/demo-phaser-lockpicking. Team project; exact individual contributions have not been attributed. Phaser 3.90.0 is bundled locally and retains its licence header.
5. Memory Canvas — https://github.com/icarmonama/DDJW_2526/tree/treball-individual. Extension of a classroom exercise. The portfolio copy uses clearRect for broader Canvas compatibility, scales click coordinates, and saves directly to localStorage without a PHP backend.
6. Crystal Escape — supplied Godot project. Exported using Godot 4.7.2, GL Compatibility, and single-threaded Web templates; no cross-origin isolation headers required. The build copy uses explicit scene paths, a 1280×720 canvas viewport, and returns to the portfolio on Exit. Invalid atlas declarations outside the supplied texture were removed from the build copy. Original uploaded source is unchanged.
7. Osiris — in development in Unity. `projects/osiris.html` contains the development video, an interactive class diagram, and a stat calculation demo. The video was supplied by Iker. The MP4 has been remuxed for streaming; its content has not been changed.

Education, programming skills, Oracle SQL knowledge, 2024 pre-monitor qualification, Technological Baccalaureate at Institut Narcís Xifra, and flexible availability were supplied by Iker. Portrait and previous CV details came from https://github.com/icarmonama/hypermedia-cv. Email, English B2, and previous jobs were confirmed by Iker.

The Godot editable build copy is available separately as `Crystal-Escape-Web-Source.zip` in the workspace. Academic PDF reports and student IDs have not been copied into this portfolio. The robotic arm's original interface still includes its original attribution.

## Publication and pending details

This version has not been publicly published or pushed to GitHub. The Cloud preview is private and temporary. For a public deployment, publish the entire folder as a static site, with WebAssembly served as `application/wasm`.

Add employment dates, the pre-monitor training provider, and exact individual contributions to team projects when available. No graduation date has been assumed.

Memory Canvas now loads local classic scripts instead of ES modules, including its options and saved-game screens. The original modular source is retained. The local browser must allow scripts, local image files, and browser storage; use the launcher if any of these are blocked.

The résumé now focuses on education, detailed technical skills (including Arduino), languages, availability, and work experience; the project showcase remains on the portfolio website.

## Osiris architecture content

Architecture explanations were recovered from the chat “Sistema de multiplicadores Unity”, including the Enemy source supplied by Iker and the subsequent stat, combat, and health implementation discussed there. They describe that development version, not a freshly inspected Unity checkout. PlayerStats and Enemy contain Dictionary<StatType, Stat> instances; they do not inherit from Stat. BasicEnemy and RangedEnemy inherit from Enemy. The page distinguishes these relationships and retains the known pending work on animation timing, projectile damage, and subclass multiplier usage. The browser stat simulator is illustrative and does not connect to Unity.

## Dejorn

`projects/dejorn.html` explains the supplied native iOS project from `app.zip`. The source was inspected directly: AlarmService, IniciarRetoIntent, ContentView, RetoView, CameraManager, GeneradorCartas, BibliotecaObjetos, AprendizajeObjetosManager, RachaManager, and HistorialManager. The page has a selectable architecture flow, an illustrative learning simulator matching the last-five/minimum-three/integer-median rules, and a scoring example matching Swift integer arithmetic. The card cover and project page use the eleven original app screenshots supplied by Iker. The page includes a gallery grouped into the challenge flow, pet evolution, history, and achievements, with an accessible image viewer.

No camera permission, real alarm, native app execution, or photo recognition is simulated. The source targets iOS 26.5 and uses AlarmKit and AVFoundation; native compilation and device testing have not been performed in this Linux environment. The original source stays outside the portfolio's served directory. No native build or private Xcode user data is published.

Dejorn screenshots are stored locally under `assets/dejorn/`. They retain their original image data, with no external expiring URLs. Gallery images link directly to the originals when JavaScript or the dialog API is unavailable. The screenshot viewer supports previous/next, arrow keys, and Escape.
