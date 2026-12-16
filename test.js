const assert=require('node:assert/strict');global.window=global;require('./config.js');require('./expansion.js');require('./game.js');

let s=Game.fresh(0),bike=CONFIG.equipment[0];
assert.equal(Game.buy(s,bike,1),0);for(let i=0;i<25;i++)Game.click(s);
assert.equal(Game.buy(s,bike,1),1);assert.equal(s.cash,0);assert.equal(Game.rate(s),.25);
Game.tick(s,7.5);assert.equal(s.cash,0);Game.tick(s,.5);assert.equal(s.cash,2);
assert.equal(Game.price(bike,1,1),31);
s.cash=1000;let speed=CONFIG.upgrades.find(u=>u.id==='bike_speed_1'),amount=CONFIG.upgrades.find(u=>u.id==='bike_amount_1');
assert.ok(!Game.canUpgrade(s,CONFIG.upgrades.find(u=>u.id==='bike_speed_2')));
assert.ok(Game.upgrade(s,speed));assert.equal(Game.interval(s,bike),6);assert.ok(Game.upgrade(s,amount));assert.equal(Game.output(s,bike),4);
let cash=s.cash;Game.tick(s,6);assert.equal(s.cash-cash,4);
let clone=Game.validate(s);assert.equal(clone.cycles.bike,s.cycles.bike);assert.equal(clone.cycleCarry,s.cycleCarry);
let one=Game.validate(s),many=Game.validate(s);Game.tick(one,60);for(let i=0;i<300;i++)Game.tick(many,.2);assert.equal(one.cash,many.cash);assert.equal(one.cycles.bike,many.cycles.bike);
let old=Game.fresh(0);delete old.grid;delete old.cycles;delete old.cycleCarry;delete old.arcade;assert.equal(Game.validate(old).grid.prestige,0);assert.equal(Game.validate(old).cycles.bike,0);
assert.throws(()=>Game.validate({...s,cash:-1}));assert.equal(Game.restore({...s,savedAt:0},1e9).elapsed,86400);
assert.ok(Game.awards(s).some(a=>a.id==='first'));assert.equal(Game.awards(s).length,0);
let g=Game.fresh();g.earned=1000;g.cash=1e9;assert.ok(Grid.buy(g,Grid.infrastructure[1]));assert.ok(Grid.buy(g,Grid.infrastructure[3]));g.grid.contract=true;assert.equal(Grid.dispatch(g.grid,1100000,1),1000000);assert.equal(g.grid.stored,50000);assert.equal(Grid.dispatch(g.grid,950000,1),1000000);assert.equal(g.grid.stored,0);g.grid.points=25;assert.ok(Grid.study(g,Grid.research[0]));assert.ok(!Grid.study(g,Grid.research[0]));
g.earned=1e11;g.owned.fusion=1;g.awards=['first'];assert.equal(Grid.prestige(g).grid.prestige,1);assert.equal(Grid.prestige(g).awards[0],'first');
g.cash=1000;let earned=g.earned;assert.equal(Game.arcade(g,'coin',101,()=>0),null);assert.equal(Game.arcade(g,'coin',100,()=>0).net,90);assert.equal(Game.arcade(g,'dice',100,()=>.99).net,400);assert.equal(Game.arcade(g,'coin',100,()=>.9).net,-100);assert.equal(g.earned,earned);assert.equal(g.arcade.net,390);assert.equal(Game.validate(g).arcade.plays,3);
let unique=new Set(CONFIG.awards.map(a=>a.id));assert.equal(unique.size,CONFIG.awards.length);assert.equal(CONFIG.upgrades.length,63);

console.log('Economy, timing, upgrades, saves, grid, arcade and achievement tests passed.');
