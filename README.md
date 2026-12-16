# Power Grid Tycoon ⚡
A small, original pixel-art idle game made with HTML, CSS and vanilla JavaScript. No dependencies, server, database, or build step.

## Play locally
Open `index.html` in a browser after extracting the ZIP. For a local development server, run `python -m http.server 8000` from this folder and visit http://localhost:8000. A server is not required to play, but some browsers restrict localStorage on file URLs. Export a save if local storage is unavailable.

## Publish on GitHub Pages
1. Create a repository called `power-grid-tycoon` (a public repository works with GitHub Free).
2. Upload the contents of this folder, not the ZIP itself. Make sure `index.html` is at the repository root.
3. Open the repository **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. After GitHub finishes deploying, open the URL shown in Pages settings.

## Files
- `index.html`: semantic page layout and controls.
- `style.css`: responsive design and visual styling.
- `config.js`: equipment, prices, production, upgrades and achievements.
- `game.js`: pure economy calculations, rules and save validation.
- `graphics.js`: original procedural pixel-art drawings and animation.
- `app.js`: UI, buttons, game loop and save/export/import controls.
- `DEVELOPMENT.md`: current scope and future ideas.
- `test.js`: basic economy regression tests (`node test.js`).

## Gameplay
Click Generate 15 times to buy a bicycle generator. Passive income buys more equipment. Prices rise 15% for every unit purchased (bulk purchases use a geometric sum). Unlocks depend on lifetime income. Buy upgrades and earn awards. Progress saves locally, with a 24-hour offline cap. Export/import allows backup and transfer between browsers.

Game time is intentionally accelerated: one real second represents one simulated operating hour for energy accounting. Capacity is displayed in W/kW/MW; generated energy in Wh/kWh/MWh. Sale prices are fictional game values, not actual electricity market rates.
