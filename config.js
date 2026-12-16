// All economy values live here so balancing does not require editing game logic.
window.CONFIG = {
  priceGrowth: 1.22, saleRate: 1, manualEnergyWh: 1, offlineCap: 86400,
  equipment: [
  {
    "id": "bike",
    "name": "Bicycle generator",
    "cost": 25,
    "power": 2,
    "cycle": 8,
    "unlock": 0
  },
  {
    "id": "diesel",
    "name": "Diesel generator",
    "cost": 250,
    "power": 20,
    "cycle": 15,
    "unlock": 100
  },
  {
    "id": "solar",
    "name": "Solar array",
    "cost": 1800,
    "power": 100,
    "cycle": 20,
    "unlock": 1000
  },
  {
    "id": "wind",
    "name": "Wind turbine",
    "cost": 12000,
    "power": 700,
    "cycle": 30,
    "unlock": 6000
  },
  {
    "id": "gas",
    "name": "Natural gas plant",
    "cost": 100000,
    "power": 5000,
    "cycle": 45,
    "unlock": 60000
  },
  {
    "id": "hydro",
    "name": "Hydroelectric dam",
    "cost": 850000,
    "power": 40000,
    "cycle": 60,
    "unlock": 500000
  },
  {
    "id": "geo",
    "name": "Geothermal plant",
    "cost": 8000000,
    "power": 300000,
    "cycle": 90,
    "unlock": 4000000
  },
  {
    "id": "nuclear",
    "name": "Nuclear plant",
    "cost": 100000000,
    "power": 2500000,
    "cycle": 120,
    "unlock": 50000000
  },
  {
    "id": "fusion",
    "name": "Fusion reactor",
    "cost": 5000000000,
    "power": 100000000,
    "cycle": 180,
    "unlock": 2000000000
  }
],
  upgrades:[
    {id:'crank',name:'Better crank',desc:'Double manual generation',cost:60,kind:'manual',factor:2},
    {id:'bikeEff',name:'Bicycle efficiency',desc:'Double bicycle output',cost:150,kind:'bike',factor:2},
    {id:'market',name:'Better energy contracts',desc:'Earn 50% more from all sales',cost:1000,kind:'sale',factor:1.5},
    {id:'solarEff',name:'High-efficiency panels',desc:'Double solar output',cost:5000,kind:'solar',factor:2},
    {id:'scada',name:'SCADA automation',desc:'Double all passive generation',cost:100000,kind:'global',factor:2},
    {id:'windEff',name:'Larger rotor blades',desc:'Double wind output',cost:60000,kind:'wind',factor:2},
    {id:'grid',name:'Smart grid',desc:'Double all passive generation again',cost:25000000,kind:'global',factor:2}
  ],
  awards:[{id:'first',name:'First spark',desc:'Generate electricity manually',test:s=>s.clicks>0},{id:'hundred',name:'First $100',desc:'Earn $100 total',test:s=>s.earned>=100},{id:'ten',name:'Power company',desc:'Own 10 generators',test:s=>Object.values(s.owned).reduce((a,b)=>a+b,0)>=10},{id:'wind',name:'Riding the wind',desc:'Build a wind turbine',test:s=>s.owned.wind>0},{id:'megawatt',name:'Megawatt milestone',desc:'Reach 1 MW capacity',test:(s,p)=>p>=1000000},{id:'million',name:'Millionaire',desc:'Earn $1 million',test:s=>s.earned>=1000000},{id:'atomic',name:'Atomic age',desc:'Build a nuclear plant',test:s=>s.owned.nuclear>0}]
};

// Repeatable progression through three distinct tiers per technology.
for(const e of window.CONFIG.equipment){
 for(let tier=1;tier<=3;tier++){
  for(const type of ['speed','amount']){
   const factor=type==='speed'?1.5:2;
   window.CONFIG.upgrades.push({id:e.id+'_'+type+'_'+tier,name:e.name+' · '+(type==='speed'?'Speed':'Output')+' '+['I','II','III'][tier-1],desc:type==='speed'?'33% shorter production cycle':'Double energy per cycle',cost:Math.ceil(e.cost*(type==='speed'?1.5:2)*5**(tier-1)),kind:type==='speed'?'speed:'+e.id:e.id,factor,requiresEquipment:e.id,requires:tier>1?e.id+'_'+type+'_'+(tier-1):null});
  }
 }
}
window.CONFIG.upgrades.push({id:'manual3',name:'Precision crank',desc:'Triple manual output',cost:750,kind:'manual',factor:3,requires:'crank'},{id:'manual4',name:'Industrial hand generator',desc:'Triple manual output',cost:15000,kind:'manual',factor:3,requires:'manual3'});
const more=window.CONFIG.awards;
for(const n of [100,1000,10000])more.push({id:'click'+n,name:n.toLocaleString()+' Sparks',desc:'Generate manually '+n.toLocaleString()+' times',test:s=>s.clicks>=n});
for(const n of [1000,10000,100000,1e7,1e8,1e9,1e10,1e11,1e12])more.push({id:'earn'+n,name:'Revenue milestone: $'+n.toLocaleString(),desc:'Earn $'+n.toLocaleString()+' from electricity sales',test:s=>s.earned>=n});
for(const n of [25,50,100,250,500])more.push({id:'fleet'+n,name:'Fleet of '+n,desc:'Own '+n+' generators',test:s=>Object.values(s.owned).reduce((a,b)=>a+b,0)>=n});
for(const e of window.CONFIG.equipment){more.push({id:'build_'+e.id,name:'Commissioned: '+e.name,desc:'Own a '+e.name,test:s=>s.owned[e.id]>0},{id:'master_'+e.id,name:'Master engineer: '+e.name,desc:'Install all six '+e.name+' cycle upgrades',test:s=>['speed','amount'].every(t=>[1,2,3].every(n=>s.upgrades.includes(e.id+'_'+t+'_'+n)))});}
for(const n of [10,25,50])more.push({id:'upgrades'+n,name:'Innovation '+n,desc:'Install '+n+' upgrades',test:s=>s.upgrades.length>=n});
for(const n of [600,3600,36000,86400])more.push({id:'time'+n,name:'Grid uptime: '+(n/60)+' minutes',desc:'Operate for '+(n/60)+' minutes including offline production',test:s=>s.playSeconds>=n});
more.push({id:'researchAll',name:'Research pioneer',desc:'Complete all four research projects',test:s=>s.grid.research.length>=4},{id:'gridAll',name:'Integrated grid',desc:'Own every infrastructure type',test:s=>Object.values(s.grid.owned).every(n=>n>0)},{id:'storage',name:'Energy reserve',desc:'Store 10,000 Wh',test:s=>s.grid.stored>=10000},{id:'prestige1',name:'A new beginning',desc:'Prestige once',test:s=>s.grid.prestige>=1},{id:'prestige5',name:'Power dynasty',desc:'Prestige five times',test:s=>s.grid.prestige>=5});

// Manual crank progression also drives automatic equipment through a shared flywheel.
const crankTiers=[
 ['crank5','Flywheel crank',75000,3,1.10,.15,'manual4'],
 ['crank6','Gear reduction',400000,3,1.15,.30,'crank5'],
 ['crank7','Hydraulic crank',2500000,4,1.20,.45,'crank6'],
 ['crank8','Servo-assisted crank',18000000,4,1.20,.60,'crank7'],
 ['crank9','Industrial flywheel',150000000,5,1.25,.80,'crank8'],
 ['crank10','Magnetic drive',1500000000,5,1.25,1.0,'crank9'],
 ['crank11','Superconducting crank',20000000000,5,1.30,1.25,'crank10']
];
for(const [id,name,cost,factor,globalSpeed,advance,requires] of crankTiers)window.CONFIG.upgrades.push({id,name,cost,factor,globalSpeed,advance,requires,kind:'manual',desc:factor+'× manual output · '+Math.round((globalSpeed-1)*100)+'% faster auto cycle rate · '+advance+'s cycle assist per click (replaces prior assist)'});
for(const u of window.CONFIG.upgrades){
 if(u.kind.startsWith('speed:')){u.name=u.name.replace('Speed','Efficiency');u.desc='33% shorter cycle · 1.5× cycle speed';}
}
window.CONFIG.awards.push({id:'crankmaster',name:'Master machinist',desc:'Install the superconducting crank',test:s=>s.upgrades.includes('crank11')},{id:'allEfficiency',name:'Efficiency expert',desc:'Install all 27 generator efficiency upgrades',test:s=>window.CONFIG.equipment.every(e=>[1,2,3].every(t=>s.upgrades.includes(e.id+'_speed_'+t)))});

window.CONFIG.awards.push({id:'firstSale',name:'First energy sale',desc:'Sell stored energy on the exchange',test:s=>s.market.sales>0},{id:'energyTrader',name:'Energy merchant',desc:'Sell 1 million Wh of energy',test:s=>s.market.sold>=1e6});
