# v0.5.1 — Arcade controls
Removed the lifetime revenue gate, shared the wager limit between the game rules and UI, added accessible inline validation and form submission, and tested early-game wagering. Existing odds and wager cap retained.

# v0.5 — Energy exchange
Manual sale and inventory system; market prices on 30-second game clock; six fictional assets with trade fees and cost basis; purchased upgrade view; two energy sales awards. Offline generation now deposits stock. Inventory is an unlimited game abstraction; actual electricity would require storage. Existing balances retained, no double credit for old generation. Small screens can use panel scrolling. Browser visual verification and progression balancing remain outstanding.

# v0.4 — Control room dashboard
Viewport dashboard with paging and dedicated efficiency, grid and arcade views; seven more crank upgrades with global speed and manual cycle assist; three-reel virtual-currency slot machine; two more achievements. Existing save structure retained. Browser layout needs real-device verification; extremely small windows can scroll inside panels.

# v0.3 — Long-haul economy
Timed generators with visible progress, 54 generator-specific upgrades, two extra manual upgrades, expanded awards, slower progression, preserved awards on prestige, optional virtual-currency arcade with disclosed odds. Existing save migration and offline timing regression tests included. Prices are initial balancing choices; playtesting is still needed. Browser UI testing is not covered by the logic tests.

# Development log
## v0.2 — Grid expansion
Added research points and four research upgrades, five infrastructure types, optional grid contracts with demand-limited sales and battery charging/discharging, repeating generation events, opt-in sound, prestige, and backwards-compatible saves. Existing core features remain. Economy and expansion logic tests are included.

## v0.1 — playable prototype
Manual generator, nine automatic equipment types, escalating prices, bulk purchase, seven upgrades, seven awards, day/night pixel art, responsive layout, local saves, offline income, export/import/reset.

## Next steps and limitations
- Balance progression with real playtesting; all electrical quantities are game abstractions.
- Add individual building placement, infrastructure sprites, multiple regions, more achievements, expanded sound and a richer technology tree.
- Events are a deterministic cycle rather than randomized equipment failures; contracts and storage are simplified, not a real grid stability or SCADA simulation.
- No accounts, cloud saves or multiplayer. Browser storage can be unavailable; export saves manually if needed. Offline earnings are capped at 24 hours.
