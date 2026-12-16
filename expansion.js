// Grid expansion: pure rules first, browser UI second. All values are game abstractions.
(function(root){
const research=[
 {id:'automation',name:'Industrial automation',cost:25,desc:'+25% generation',kind:'power',factor:1.25},
 {id:'materials',name:'Advanced materials',cost:100,desc:'+50% generation',kind:'power',factor:1.5},
 {id:'contracts',name:'Regional energy market',cost:250,desc:'+50% electricity sale price',kind:'sale',factor:1.5},
 {id:'fusionScience',name:'Advanced reactor control',cost:1000,desc:'Double generation',kind:'power',factor:2}
];
const infrastructure=[
 {id:'transformer',name:'Transformers',cost:2500,desc:'+10% generation each'},
 {id:'substation',name:'Substations',cost:12000,desc:'+25% generation each; unlock grid contracts'},
 {id:'line',name:'Transmission lines',cost:50000,desc:'+15% sale price each; +50 MW demand'},
 {id:'battery',name:'Battery banks',cost:20000,desc:'Stores 50,000 Wh each'},
 {id:'control',name:'SCADA control center',cost:150000,desc:'+50% generation each'}
];
const fresh=()=>({points:0,research:[],owned:Object.fromEntries(infrastructure.map(i=>[i.id,0])),stored:0,contract:false,prestige:0});
function restore(data){const g=fresh();if(data==null)return g;if(typeof data!=='object')throw Error('Invalid grid save');for(const k of ['points','stored','prestige']){if(!Number.isFinite(data[k])||data[k]<0||data[k]>Number.MAX_SAFE_INTEGER)throw Error('Invalid grid '+k);g[k]=data[k];}if(!Number.isSafeInteger(g.prestige)||!Array.isArray(data.research)||!data.owned)throw Error('Invalid grid save');g.research=[...new Set(data.research)].filter(id=>research.some(r=>r.id===id));for(const i of infrastructure){let n=data.owned[i.id];if(!Number.isSafeInteger(n)||n<0||n>10000)throw Error('Invalid infrastructure');g.owned[i.id]=n;}g.stored=Math.min(g.stored,capacity(g));g.contract=data.contract===true&&g.owned.substation>0;return g;}
const bonus=(g,kind)=>research.filter(r=>r.kind===kind&&g.research.includes(r.id)).reduce((a,r)=>a*r.factor,1);
const powerBonus=g=>bonus(g,'power')*(1+.1*g.owned.transformer+.25*g.owned.substation+.5*g.owned.control)*(1+.5*g.prestige);
const saleBonus=g=>bonus(g,'sale')*(1+.15*g.owned.line);
const capacity=g=>50000*g.owned.battery;
const demand=g=>1000000*g.owned.substation+50000000*g.owned.line;
const eventFactor=t=>[1,1.2,1,.8][Math.floor(t/120)%4];
const eventName=t=>['Normal operation','High demand: +20% generation','Normal operation','Maintenance: -20% generation'][Math.floor(t/120)%4];
function dispatch(g,generated,seconds){if(!g.contract)return generated;const required=demand(g)*seconds;if(generated>=required){g.stored=Math.min(capacity(g),g.stored+generated-required);return required;}const discharge=Math.min(g.stored,required-generated);g.stored-=discharge;return generated+discharge;}
function estimate(g,generated){if(!g.contract)return generated;return Math.min(demand(g),generated+g.stored);}
const price=(g,i)=>Math.ceil(i.cost*1.25**g.owned[i.id]);
function buy(s,i){let p=price(s.grid,i);if(s.earned<1000||!Number.isFinite(p)||s.cash<p||s.grid.owned[i.id]>=10000)return false;s.cash-=p;s.grid.owned[i.id]++;return true;}
function study(s,r){if(s.earned<1000||s.grid.points<r.cost||s.grid.research.includes(r.id))return false;s.grid.points-=r.cost;s.grid.research.push(r.id);return true;}
const canPrestige=s=>s.earned>=1e11&&s.owned.fusion>0;
function prestige(s){if(!canPrestige(s))return null;let next=root.Game.fresh();next.grid.prestige=s.grid.prestige+1;next.awards=[...s.awards];return next;}
root.Grid={research,infrastructure,fresh,restore,powerBonus,saleBonus,capacity,demand,eventFactor,eventName,dispatch,estimate,price,buy,study,canPrestige,prestige};
if(typeof document==='undefined')return;
// Build this panel once; the existing update loop refreshes its values and buttons.
let refs, actions=[];
function mount(onAction){const host=document.getElementById('gridExpansion');if(!host)return;host.innerHTML=`<div class="panel-head"><div><span class="eyebrow">04 / GRID EXPANSION</span><h2>Research & infrastructure</h2></div><span class="muted" id="researchPoints">0 RP</span></div><div class="expansion-body"><p id="gridLocked" class="muted">Earn $1,000 lifetime to unlock the control center.</p><div id="gridContent" hidden><p id="gridEvent"></p><p id="gridStatus"></p><p class="muted">Contract-delivered energy earns a 50% premium when sold; surplus may be stored or curtailed.</p><div class="grid-controls"><button id="contractToggle"></button><button id="soundToggle">Sound: off</button></div><nav class="grid-tabs"><button data-grid-view="research" class="active">Research</button><button data-grid-view="build">Infrastructure</button><button data-grid-view="prestige">Prestige</button></nav><div data-grid-section="research"><p class="muted">1 RP per 1,000 Wh generated.</p><div id="researchList"></div></div><div data-grid-section="build" hidden><div id="infrastructureList"></div></div><div data-grid-section="prestige" hidden><p id="prestigeStatus" class="muted"></p><button id="prestigeBtn">Restart with permanent bonus</button></div></div></div>`;
 const $=id=>document.getElementById(id);refs={locked:$('gridLocked'),content:$('gridContent'),points:$('researchPoints'),event:$('gridEvent'),status:$('gridStatus'),contract:$('contractToggle'),prestige:$('prestigeBtn'),prestigeStatus:$('prestigeStatus')};actions=[];
 function row(parent,item,kind){let el=document.createElement('div');el.className='expansion-row';let info=document.createElement('div'),h=document.createElement('strong'),p=document.createElement('small'),b=document.createElement('button');h.textContent=item.name;p.textContent=item.desc;info.append(h,p);el.append(info,b);parent.append(el);b.onclick=()=>onAction(kind,item);actions.push({item,kind,b});}
 host.querySelectorAll('[data-grid-view]').forEach(b=>b.onclick=()=>{host.querySelectorAll('[data-grid-view]').forEach(x=>x.classList.toggle('active',x===b));host.querySelectorAll('[data-grid-section]').forEach(x=>x.hidden=x.dataset.gridSection!==b.dataset.gridView);});research.forEach(r=>row($('researchList'),r,'research'));infrastructure.forEach(i=>row($('infrastructureList'),i,'build'));
 refs.contract.onclick=()=>onAction('contract');refs.prestige.onclick=()=>onAction('prestige');$('soundToggle').onclick=()=>{sound=!sound;$('soundToggle').textContent='Sound: '+(sound?'on':'off');beep();};
}
let sound=false,audio;function beep(){if(!sound)return;try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='square';o.frequency.value=440;g.gain.setValueAtTime(.035,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.1);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+.1);}catch(e){/* audio is optional */}}
function render(s){if(!refs)return;let g=s.grid,unlocked=s.earned>=1000;refs.locked.hidden=unlocked;refs.content.hidden=!unlocked;refs.points.textContent=Math.floor(g.points).toLocaleString()+' RP';if(!unlocked)return;const n=v=>Math.round(v).toLocaleString();refs.event.textContent=eventName(s.playSeconds);refs.status.textContent='Demand: '+n(demand(g))+' W · Battery: '+n(g.stored)+' / '+n(capacity(g))+' Wh';refs.contract.disabled=!g.owned.substation;refs.contract.textContent=g.contract?'Grid contract: ON':'Grid contract: OFF';refs.prestige.disabled=!canPrestige(s);refs.prestigeStatus.textContent='Prestige level '+g.prestige+' · +'+(g.prestige*50)+'% permanent generation. Unlock at $100B lifetime earnings and a fusion reactor.';for(const {item,kind,b} of actions){if(kind==='research'){let done=g.research.includes(item.id);b.textContent=done?'Researched':item.cost+' RP';b.disabled=done||g.points<item.cost;}else{let p=price(g,item);b.textContent='$'+p.toLocaleString()+' · '+g.owned[item.id]+' owned';b.disabled=!Number.isFinite(p)||s.cash<p||g.owned[item.id]>=10000;}}}
root.GridUI={mount,render,beep};
})(typeof window==='undefined'?globalThis:window);
