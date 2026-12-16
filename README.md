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

## v0.2 — Grid expansion
Earn $1,000 in lifetime sales to unlock research and infrastructure. Generate 1 RP per 1,000 Wh after unlocking. Buy transformers, substations, transmission lines, batteries, and SCADA control centers. Enable optional grid contracts after building a substation: demand caps passive sales, surplus charges batteries, deficits discharge them, and contracts pay 50% more per unit. Events rotate every 120 game seconds. With $1 billion in lifetime sales and a fusion reactor, prestige resets the district for a permanent +50% generation bonus per level. Existing v1 saves migrate automatically. `expansion.js` contains the new rules and panel. Run `node test.js` for economy and expansion checks. All generation, demand, and pricing are simplified game mechanics, not an engineering simulation.

## v0.3 — Long-haul economy
Generators now pay out in discrete production cycles (8–180 seconds base). Each type has three speed and three output upgrades, unlocked sequentially, with a live countdown. Prices grow 22% per unit. Later plants and prestige are substantially more expensive ($100B lifetime sales plus fusion for prestige). Existing saves retain cash, equipment, upgrades and awards; new cycle progress starts at zero when migrating. Awards persist across prestige. The optional arcade unlocks at $5,000 electricity sales: fictional dollars only, 10% balance maximum per round ($1B cap), no real money, and no effect on lifetime sales or achievements. Offline generation uses the same one-second cycle rules, capped at 24 hours. Run `node test.js` to verify core rules. Timing and prices are fictional, and the new economy still needs human playtesting.

## v0.4 — Control room dashboard
Fixed viewport layout, paginated shops, separate Efficiency tab (three speed tiers per generator), filtered crank/output upgrades, research/infrastructure sub-tabs and engineering-themed three-reel arcade. Seven new crank upgrades add manual output, passive speed and per-click cycle assistance. Existing saves retain all existing IDs, clocks and aggregate arcade statistics. The slot machine uses only fictional currency; three matching symbols return 20×, two return the stake, and all different lose the stake. Six equally likely symbols per reel. Very small viewports may use internal panel scrolling to keep controls reachable. Run `node test.js` for the logic tests.

## v0.5 — Energy and materials exchange
Production now fills an unlimited virtual energy inventory instead of directly crediting cash. Sell 25%, 50%, or all at a fictional spot price that changes every 30 simulated seconds. The quick Sell all button stays on the main dashboard. Existing electricity sale bonuses apply when selling; contract-delivered energy carries a 50% premium and is tracked separately in the inventory. Offline generation accumulates energy rather than cash. Old saves retain existing cash, earned revenue, upgrades and generator clocks; historical sold energy is not credited again. At $5,000 lifetime electricity sales, unlock six fictional materials and research assets, with buy/sell trades, 1% fees and portfolio accounting. Trade profits do not advance electricity revenue milestones. Prices are bounded simulated values, not real market data. Purchased upgrades are removed from the shopping list and available via the Purchased button in the Upgrades and Efficiency tabs.

### v0.5.1 — Arcade input fix
The wager field is visible immediately instead of hidden behind a lifetime-sales threshold. Enter a positive whole game dollar amount and press Spin or Enter. The 10% balance limit and $1B cap remain; at least $10 in cash is needed for a $1 spin. Inline feedback explains invalid wagers. No real currency is involved. Existing saves and payout odds are unchanged.
