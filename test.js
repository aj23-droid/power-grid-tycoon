const assert=require('node:assert/strict');global.window=global;require('./config.js');require('./expansion.js');require('./market.js');require('./game.js');

let s=Game.fresh(0),bike=CONFIG.equipment[0];
assert.equal(Game.buy(s,bike,1),0);for(let i=0;i<25;i++)Game.click(s);assert.equal(s.cash,0);assert.equal(s.market.stock,25);Game.sellEnergy(s,1);
assert.equal(Game.buy(s,bike,1),1);assert.equal(s.cash,0);assert.equal(Game.rate(s),.25);
Game.tick(s,7.5);assert.equal(s.market.stock,0);Game.tick(s,.5);assert.equal(s.market.stock,2);assert.equal(s.cash,0);
assert.equal(Game.price(bike,1,1),31);
s.cash=1000;let speed=CONFIG.upgrades.find(u=>u.id==='bike_speed_1'),amount=CONFIG.upgrades.find(u=>u.id==='bike_amount_1');
assert.ok(!Game.canUpgrade(s,CONFIG.upgrades.find(u=>u.id==='bike_speed_2')));
assert.ok(Game.upgrade(s,speed));assert.equal(Game.interval(s,bike),6);assert.ok(Game.upgrade(s,amount));assert.equal(Game.output(s,bike),4);
let stock=s.market.stock;Game.tick(s,6);assert.equal(s.market.stock-stock,4);
let clone=Game.validate(s);assert.equal(clone.cycles.bike,s.cycles.bike);assert.equal(clone.cycleCarry,s.cycleCarry);
let one=Game.validate(s),many=Game.validate(s);Game.tick(one,60);for(let i=0;i<300;i++)Game.tick(many,.2);assert.equal(one.cash,many.cash);assert.equal(one.market.stock,many.market.stock);assert.equal(one.cycles.bike,many.cycles.bike);
let old=Game.fresh(0);delete old.grid;delete old.cycles;delete old.cycleCarry;delete old.arcade;assert.equal(Game.validate(old).grid.prestige,0);assert.equal(Game.validate(old).cycles.bike,0);
assert.throws(()=>Game.validate({...s,cash:-1}));assert.equal(Game.restore({...s,savedAt:0},1e9).elapsed,86400);
assert.ok(Game.awards(s).some(a=>a.id==='first'));assert.equal(Game.awards(s).length,0);
let g=Game.fresh();g.earned=1000;g.cash=1e9;assert.ok(Grid.buy(g,Grid.infrastructure[1]));assert.ok(Grid.buy(g,Grid.infrastructure[3]));g.grid.contract=true;assert.equal(Grid.dispatch(g.grid,1100000,1),1000000);assert.equal(g.grid.stored,50000);assert.equal(Grid.dispatch(g.grid,950000,1),1000000);assert.equal(g.grid.stored,0);g.grid.points=25;assert.ok(Grid.study(g,Grid.research[0]));assert.ok(!Grid.study(g,Grid.research[0]));
g.earned=1e11;g.owned.fusion=1;g.awards=['first'];assert.equal(Grid.prestige(g).grid.prestige,1);assert.equal(Grid.prestige(g).awards[0],'first');
g.cash=1000;let earned=g.earned;assert.equal(Game.slot(g,101,()=>0),null);assert.equal(Game.slot(g,100,()=>0).net,1900);let seq=[0,0,.4];assert.equal(Game.slot(g,100,()=>seq.shift()).net,0);seq=[0,.4,.8];assert.equal(Game.slot(g,100,()=>seq.shift()).net,-100);assert.equal(g.earned,earned);assert.equal(g.arcade.net,1800);assert.equal(Game.validate(g).arcade.plays,3);
let unique=new Set(CONFIG.awards.map(a=>a.id));assert.equal(unique.size,CONFIG.awards.length);assert.equal(CONFIG.upgrades.length,70);

console.log('Economy, timing, upgrades, saves, grid, arcade and achievement tests passed.');

let c=Game.fresh(0);c.cash=1e12;c.earned=1e12;c.owned.bike=1;c.owned.diesel=1;for(const id of ['crank','manual3','manual4','crank5','crank6','crank7','crank8','crank9','crank10','crank11'])assert.ok(Game.upgrade(c,CONFIG.upgrades.find(u=>u.id===id)));assert.ok(Game.interval(c,bike)<bike.cycle);assert.equal(Game.crankAssist(c),1.25);const before=c.cycles.bike;const duration=Game.interval(c,bike);const clicks=c.clicks;Game.click(c);assert.equal(c.clicks,clicks+1);assert.equal(c.cycles.bike,(before+1.25)%duration);assert.equal(Game.validate(c).upgrades.length,c.upgrades.length);
let payoutSum=0;for(let a=0;a<6;a++)for(let b=0;b<6;b++)for(let d=0;d<6;d++){let t=Game.fresh();t.cash=10000;t.earned=5000;let r=[a/6+.001,b/6+.001,d/6+.001];payoutSum+=Game.slot(t,100,()=>r.shift()).payout;}assert.equal(payoutSum,21000);
console.log('Crank scaling, save migration and all 216 slot combinations passed.');

let m=Game.fresh(0);m.market.seed=123;for(let i=0;i<40;i++)Game.click(m);assert.equal(m.cash,0);assert.equal(m.energy,40);assert.equal(Game.sellEnergy(m,.25).cash,10);assert.equal(m.market.stock,30);assert.equal(m.earned,10);assert.equal(Game.sellEnergy(m,1).cash,30);assert.equal(m.market.stock,0);assert.equal(Game.sellEnergy(m,1),null);
Market.deposit(m,10,true);Market.deposit(m,10,false);assert.equal(Game.sellEnergy(m,.5).cash,12.5);assert.equal(m.market.premium,5);assert.equal(m.market.stock,10);
let saved=Game.validate(m);assert.equal(saved.market.stock,10);assert.equal(saved.market.seed,123);assert.equal(saved.market.premium,5);
let legacy=Game.fresh(0);legacy.cash=100;legacy.energy=500;delete legacy.market;assert.equal(Game.validate(legacy).cash,100);assert.equal(Game.validate(legacy).market.stock,0);
let inv=Game.fresh(0);inv.market.seed=123;inv.cash=10000;inv.earned=5000;assert.equal(Market.trade(inv,'copper','buy',10).cash,252.5);assert.equal(inv.market.holdings.copper,10);assert.equal(Market.trade(inv,'copper','sell',11),null);assert.equal(Market.trade(inv,'copper','sell',5).cash,123.75);assert.equal(inv.market.realized,-2.5);assert.equal(inv.earned,5000);assert.equal(inv.market.basis.copper,126.25);
inv.playSeconds=300;assert.ok(Market.price(inv,'copper')!==25);assert.equal(Market.history(inv,'copper').length,11);assert.equal(Market.price(Game.validate(inv),'copper'),Market.price(inv,'copper'));
let off=Game.fresh(0);off.owned.bike=1;let back=Game.restore(off,8000);assert.equal(back.s.cash,0);assert.equal(back.s.market.stock,2);assert.equal(back.offline,2);
console.log('Market sales, premium allocation, trade accounting, save migration and offline storage passed.');

// The arcade can be used with earned game cash from the beginning; its cap still applies.
let early=Game.fresh(0);assert.equal(Game.slotLimit(early),0);assert.equal(Game.slot(early,1,()=>0),null);early.cash=9.99;assert.equal(Game.slotLimit(early),0);early.cash=10;assert.equal(Game.slotLimit(early),1);assert.equal(Game.slot(early,2,()=>0),null);assert.equal(Game.slot(early,0,()=>0),null);assert.equal(Game.slot(early,1.5,()=>0),null);assert.equal(Game.slot(early,1,()=>0).net,19);assert.equal(early.cash,29);assert.equal(early.earned,0);assert.equal(early.arcade.plays,1);early.cash=1e12;assert.equal(Game.slotLimit(early),1e9);console.log('Early arcade access and wager limits passed.');
