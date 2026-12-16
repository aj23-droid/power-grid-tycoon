// Pure game rules. The DOM and drawing code are kept separate.
(function(root){const C=root.CONFIG, KEY='power-grid-tycoon-v1';
function fresh(now=Date.now()){return {version:1,cash:0,earned:0,energy:0,clicks:0,owned:Object.fromEntries(C.equipment.map(e=>[e.id,0])),upgrades:[],awards:[],savedAt:now,playSeconds:0,grid:Grid.fresh(),cycleCarry:0,cycles:Object.fromEntries(C.equipment.map(e=>[e.id,0])),arcade:{plays:0,net:0},market:Market.fresh()};}
function multiplier(s,kind){return C.upgrades.filter(u=>u.kind===kind&&s.upgrades.includes(u.id)).reduce((m,u)=>m*u.factor,1);}
function output(s,e){return e.power*multiplier(s,e.id)*multiplier(s,'global')*Grid.powerBonus(s.grid);}
function globalSpeed(s){return C.upgrades.filter(u=>u.globalSpeed&&s.upgrades.includes(u.id)).reduce((m,u)=>m*u.globalSpeed,1);}
function crankAssist(s){return C.upgrades.reduce((m,u)=>s.upgrades.includes(u.id)?Math.max(m,u.advance||0):m,0);}
function interval(s,e){return Math.max(1,Math.ceil(e.cycle/(multiplier(s,'speed:'+e.id)*globalSpeed(s))));}
function average(s,e){return output(s,e)/interval(s,e);}
function power(s){return C.equipment.reduce((sum,e)=>sum+s.owned[e.id]*average(s,e),0);}
// A game-time second represents one operating hour: watts -> Wh per tick.
function saleMultiplier(s){return C.saleRate*multiplier(s,'sale')*Grid.saleBonus(s.grid);}
function rate(s){return Grid.estimate(s.grid,power(s)*Grid.eventFactor(s.playSeconds));}
function sellEnergy(s,fraction){return Market.sellEnergy(s,fraction,saleMultiplier(s));}
function quoteEnergy(s,fraction){return Market.quoteEnergy(s,fraction,saleMultiplier(s));}
function clickValue(s){return C.manualEnergyWh*multiplier(s,'manual');}
function credit(s,wh,contract=false){return Market.deposit(s,wh,contract);}
function click(s){s.clicks++;let total=credit(s,C.manualEnergyWh*multiplier(s,'manual')),assist=crankAssist(s),generated=0;if(assist>0){for(const e of C.equipment){if(!s.owned[e.id])continue;const duration=interval(s,e);s.cycles[e.id]+=assist;const completed=Math.floor(s.cycles[e.id]/duration);s.cycles[e.id]%=duration;generated+=completed*output(s,e)*s.owned[e.id]*Grid.eventFactor(s.playSeconds);}if(generated>0){if(s.earned>=1000)s.grid.points+=generated/1000;total+=credit(s,Grid.dispatch(s.grid,generated,1),s.grid.contract);}}return total;}
// Each real second advances active generator cycles. Fractional time is saved.
function tick(s,seconds){
 if(!Number.isFinite(seconds)||seconds<=0)return 0;
 const elapsed=s.cycleCarry+seconds,steps=Math.floor(elapsed+1e-9);s.cycleCarry=Math.max(0,elapsed-steps);
 const running=C.equipment.filter(e=>s.owned[e.id]>0).map(e=>({id:e.id,interval:interval(s,e),energy:output(s,e)*s.owned[e.id]}));
 let total=0;
 for(let t=0;t<steps;t++){
  let generated=0;const event=Grid.eventFactor(s.playSeconds);
  for(const e of running){s.cycles[e.id]+=1;if(s.cycles[e.id]>=e.interval){const completed=Math.floor(s.cycles[e.id]/e.interval);s.cycles[e.id]%=e.interval;generated+=completed*e.energy*event;}}
  if(s.earned>=1000)s.grid.points+=generated/1000;
  total+=credit(s,Grid.dispatch(s.grid,generated,1),s.grid.contract);s.playSeconds++;
 }
 return total;
}
function remaining(s,e){return Math.max(0,interval(s,e)-s.cycles[e.id]-s.cycleCarry);}
function canUpgrade(s,u){return !s.upgrades.includes(u.id)&&(!u.requiresEquipment||s.owned[u.requiresEquipment]>0)&&(!u.requires||s.upgrades.includes(u.requires));}
// Three independent fair reels, six engineering symbols each. All money is fictional.
const slotSymbols=['⚡','⚙','☀','🔋','🔌','⚛'];
function slotLimit(s){return Math.max(0,Math.min(1e9,Math.floor(s.cash*.1)));}
function slot(s,stake,rng=Math.random){if(!Number.isSafeInteger(stake)||stake<1||stake>slotLimit(s))return null;const rolls=[rng(),rng(),rng()];if(rolls.some(r=>!Number.isFinite(r)||r<0||r>=1))return null;const reels=rolls.map(r=>Math.floor(r*slotSymbols.length)),unique=new Set(reels).size,payout=unique===1?stake*20:unique===2?stake:0;s.cash+=payout-stake;s.arcade.plays++;s.arcade.net+=payout-stake;return {reels,payout,net:payout-stake};}
function unlocked(s,e){return s.earned>=e.unlock;}
function price(e,n,q){return Math.ceil(e.cost*Math.pow(C.priceGrowth,n)*(Math.pow(C.priceGrowth,q)-1)/(C.priceGrowth-1)-1e-8);}
function quote(s,e,qty){let n=s.owned[e.id],q=Number(qty);if(qty==='max'){q=0;let hi=10000-n;while(q<hi){const mid=Math.ceil((q+hi)/2);if(price(e,n,mid)<=s.cash)q=mid;else hi=mid-1;}}return {q,cost:q>0?price(e,n,q):0};}
function buy(s,e,qty){const {q,cost}=quote(s,e,qty);if(!unlocked(s,e)||!Number.isInteger(q)||q<1||!Number.isFinite(cost)||s.cash<cost||s.owned[e.id]+q>10000)return 0;s.cash-=cost;s.owned[e.id]+=q;return q;}
function upgrade(s,u){if(!canUpgrade(s,u)||s.cash<u.cost)return false;const before=Object.fromEntries(C.equipment.map(e=>[e.id,interval(s,e)]));s.cash-=u.cost;s.upgrades.push(u.id);for(const e of C.equipment)s.cycles[e.id]=Math.min(interval(s,e)-1e-9,s.cycles[e.id]*interval(s,e)/before[e.id]);return true;}
function awards(s){const p=power(s);return C.awards.filter(a=>!s.awards.includes(a.id)&&a.test(s,p)).map(a=>{s.awards.push(a.id);return a;});}
function validate(data){if(!data||data.version!==1||typeof data.owned!=='object'||!data.owned)throw Error('Invalid save file');const s=fresh();for(const k of ['cash','earned','energy','clicks','savedAt','playSeconds']){if(!Number.isFinite(data[k])||data[k]<0||data[k]>Number.MAX_SAFE_INTEGER)throw Error('Invalid '+k);s[k]=data[k];}for(const e of C.equipment){let n=data.owned[e.id];if(!Number.isSafeInteger(n)||n<0||n>10000)throw Error('Invalid equipment count');s.owned[e.id]=n;}if(!Array.isArray(data.upgrades)||!Array.isArray(data.awards))throw Error('Invalid upgrades or awards');s.upgrades=[...new Set(data.upgrades)].filter(x=>C.upgrades.some(u=>u.id===x));s.awards=[...new Set(data.awards)].filter(x=>C.awards.some(a=>a.id===x));s.grid=Grid.restore(data.grid);s.market=Market.restore(data.market);if(Number.isFinite(data.cycleCarry)&&data.cycleCarry>=0&&data.cycleCarry<1)s.cycleCarry=data.cycleCarry;for(const e of C.equipment){let v=data.cycles?.[e.id];if(Number.isFinite(v)&&v>=0)s.cycles[e.id]=Math.min(v,interval(s,e)-1e-9);}if(Number.isSafeInteger(data.arcade?.plays)&&data.arcade.plays>=0&&Number.isFinite(data.arcade.net)){s.arcade={plays:data.arcade.plays,net:data.arcade.net};}return s;}
function restore(data,now=Date.now()){let s=validate(data),elapsed=Math.max(0,Math.min(C.offlineCap,(now-s.savedAt)/1000)),offline=tick(s,elapsed);s.savedAt=now;return {s,offline,elapsed};}
root.Game={KEY,fresh,power,rate,saleMultiplier,sellEnergy,quoteEnergy,output,interval,average,remaining,canUpgrade,slot,slotLimit,slotSymbols,globalSpeed,crankAssist,clickValue,click,tick,unlocked,price,quote,buy,upgrade,awards,validate,restore};})(window);
