// Fictional, offline-capable exchange. Prices are game values, not live financial data.
(function(root){
const PERIOD=30, assets=[
{id:'copper',name:'Copper',base:25,vol:.32},
{id:'silicon',name:'Silicon',base:65,vol:.42},
{id:'lithium',name:'Lithium',base:120,vol:.50},
{id:'uranium',name:'Uranium',base:400,vol:.42},
{id:'batteryTech',name:'Battery research',base:800,vol:.58},
{id:'fusionTech',name:'Fusion research',base:2500,vol:.65}];
const blank=()=>Object.fromEntries(assets.map(a=>[a.id,0]));
function fresh(){return {stock:0,premium:0,seed:Math.floor(Math.random()*1e9),holdings:blank(),basis:blank(),realized:0,sold:0,sales:0,trades:0};}
function restore(d){const m=fresh();if(!d)return m;for(const k of ['stock','premium','sold','sales','trades'])if(Number.isFinite(d[k])&&d[k]>=0)m[k]=d[k];m.premium=Math.min(m.stock,m.premium);if(Number.isSafeInteger(d.seed)&&d.seed>=0&&d.seed<1e9)m.seed=d.seed;if(Number.isFinite(d.realized))m.realized=d.realized;for(const a of assets){const q=d.holdings?.[a.id],b=d.basis?.[a.id];if(Number.isSafeInteger(q)&&q>=0&&Number.isFinite(b)&&b>=0){m.holdings[a.id]=q;m.basis[a.id]=q?b:0;}}return m;}
function step(s){return Math.floor(s.playSeconds/PERIOD);}
function noise(seed,n,i){let x=Math.sin((seed%100003+1)*.137+n*12.9898+i*78.233)*43758.5453;return (x-Math.floor(x))*2-1;}
function priceAt(s,id,n){const i=assets.findIndex(a=>a.id===id),a=assets[i],base=a?.base||1,vol=a?.vol||.65;if(n<=0)return base;const phase=(s.market.seed%997)/997*6.28+i*1.37;const wave=.56*Math.sin(n*.39+phase)+.29*Math.sin(n*.113+phase*2)+.15*noise(s.market.seed,n,i+1);return Math.round(base*(1+vol*wave)*100)/100;}
const price=(s,id)=>priceAt(s,id,step(s));
const history=(s,id,count=18)=>Array.from({length:Math.min(count,step(s)+1)},(_,i)=>priceAt(s,id,Math.max(0,step(s)-count+1)+i));
const next=s=>Math.max(0,PERIOD-s.playSeconds%PERIOD-s.cycleCarry);
function deposit(s,wh,contract=false){if(!Number.isFinite(wh)||wh<=0)return 0;s.market.stock+=wh;if(contract)s.market.premium+=wh;s.energy+=wh;return wh;}
function blended(s){return s.market.stock>0?1+.5*s.market.premium/s.market.stock:1;}
function quoteEnergy(s,fraction,bonus=1){if(![.25,.5,1].includes(fraction))return {wh:0,cash:0};const wh=s.market.stock*fraction;return {wh,cash:wh*price(s,'energy')*bonus*blended(s)};}
function sellEnergy(s,fraction,bonus=1){const q=quoteEnergy(s,fraction,bonus);if(!q.wh||!Number.isFinite(q.cash))return null;s.market.stock-=q.wh;s.market.premium*=1-fraction;s.cash+=q.cash;s.earned+=q.cash;s.market.sold+=q.wh;s.market.sales++;return q;}
const FEE=.01;
function trade(s,id,side,qty){const a=assets.find(a=>a.id===id);if(s.earned<5000||!a||!['buy','sell'].includes(side)||!Number.isSafeInteger(qty)||qty<1)return null;const m=s.market,p=price(s,id),gross=p*qty,fee=gross*FEE;if(!Number.isFinite(gross))return null;if(side==='buy'){const cost=gross+fee;if(cost>s.cash||!Number.isSafeInteger(m.holdings[id]+qty))return null;s.cash-=cost;m.holdings[id]+=qty;m.basis[id]+=cost;m.trades++;return {qty,cash:cost};}if(qty>m.holdings[id])return null;const basis=m.basis[id]*qty/m.holdings[id],net=gross-fee;m.holdings[id]-=qty;m.basis[id]=m.holdings[id]?Math.max(0,m.basis[id]-basis):0;m.realized+=net-basis;s.cash+=net;m.trades++;return {qty,cash:net};}
function portfolio(s){return assets.reduce((v,a)=>v+s.market.holdings[a.id]*price(s,a.id),0);}
root.Market={PERIOD,assets,FEE,fresh,restore,step,priceAt,price,history,next,deposit,quoteEnergy,sellEnergy,trade,portfolio};
})(typeof window==='undefined'?globalThis:window);
