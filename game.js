// Pure game rules. The DOM and drawing code are kept separate.
(function(root){const C=root.CONFIG, KEY='power-grid-tycoon-v1';
function fresh(now=Date.now()){return {version:1,cash:0,earned:0,energy:0,clicks:0,owned:Object.fromEntries(C.equipment.map(e=>[e.id,0])),upgrades:[],awards:[],savedAt:now,playSeconds:0,grid:Grid.fresh()};}
function multiplier(s,kind){return C.upgrades.filter(u=>u.kind===kind&&s.upgrades.includes(u.id)).reduce((m,u)=>m*u.factor,1);}
function output(s,e){return e.power*multiplier(s,e.id)*multiplier(s,'global')*Grid.powerBonus(s.grid);}
function power(s){return C.equipment.reduce((sum,e)=>sum+s.owned[e.id]*output(s,e),0);}
// A game-time second represents one operating hour: watts -> Wh per tick.
function rate(s){return Grid.estimate(s.grid,power(s)*Grid.eventFactor(s.playSeconds))*C.saleRate*multiplier(s,'sale')*Grid.saleBonus(s.grid);}
function clickValue(s){return C.manualEnergyWh*multiplier(s,'manual')*C.saleRate*multiplier(s,'sale')*Grid.saleBonus(s.grid);}
function credit(s,wh){const amount=wh*C.saleRate*multiplier(s,'sale')*Grid.saleBonus(s.grid);s.energy+=wh;s.cash+=amount;s.earned+=amount;return amount;}
function click(s){s.clicks++;return credit(s,C.manualEnergyWh*multiplier(s,'manual'));}
function tick(s,seconds){if(!Number.isFinite(seconds)||seconds<=0)return 0;let total=0;while(seconds>1e-9){if(120-s.playSeconds%120<1e-8)s.playSeconds=Math.ceil(s.playSeconds/120)*120;const dt=Math.min(seconds,120-s.playSeconds%120),generated=power(s)*Grid.eventFactor(s.playSeconds)*dt;if(s.earned>=1000)s.grid.points+=generated/1000;total+=credit(s,Grid.dispatch(s.grid,generated,dt));s.playSeconds+=dt;seconds-=dt;}return total;}
function unlocked(s,e){return s.earned>=e.unlock;}
function price(e,n,q){return Math.ceil(e.cost*Math.pow(C.priceGrowth,n)*(Math.pow(C.priceGrowth,q)-1)/(C.priceGrowth-1)-1e-8);}
function quote(s,e,qty){let n=s.owned[e.id],q=Number(qty);if(qty==='max'){q=0;while(q<10000&&price(e,n,q+1)<=s.cash)q++;}return {q,cost:q>0?price(e,n,q):0};}
function buy(s,e,qty){const {q,cost}=quote(s,e,qty);if(!unlocked(s,e)||!Number.isInteger(q)||q<1||!Number.isFinite(cost)||s.cash<cost)return 0;s.cash-=cost;s.owned[e.id]+=q;return q;}
function upgrade(s,u){if(s.upgrades.includes(u.id)||s.cash<u.cost)return false;s.cash-=u.cost;s.upgrades.push(u.id);return true;}
function awards(s){const p=power(s);return C.awards.filter(a=>!s.awards.includes(a.id)&&a.test(s,p)).map(a=>{s.awards.push(a.id);return a;});}
function validate(data){if(!data||data.version!==1||typeof data.owned!=='object'||!data.owned)throw Error('Invalid save file');const s=fresh();for(const k of ['cash','earned','energy','clicks','savedAt','playSeconds']){if(!Number.isFinite(data[k])||data[k]<0||data[k]>Number.MAX_SAFE_INTEGER)throw Error('Invalid '+k);s[k]=data[k];}for(const e of C.equipment){let n=data.owned[e.id];if(!Number.isSafeInteger(n)||n<0||n>10000)throw Error('Invalid equipment count');s.owned[e.id]=n;}if(!Array.isArray(data.upgrades)||!Array.isArray(data.awards))throw Error('Invalid upgrades or awards');s.upgrades=[...new Set(data.upgrades)].filter(x=>C.upgrades.some(u=>u.id===x));s.awards=[...new Set(data.awards)].filter(x=>C.awards.some(a=>a.id===x));s.grid=Grid.restore(data.grid);return s;}
function restore(data,now=Date.now()){let s=validate(data),elapsed=Math.max(0,Math.min(C.offlineCap,(now-s.savedAt)/1000)),offline=tick(s,elapsed);s.savedAt=now;return {s,offline,elapsed};}
root.Game={KEY,fresh,power,rate,output,clickValue,click,tick,unlocked,price,quote,buy,upgrade,awards,validate,restore};})(window);
