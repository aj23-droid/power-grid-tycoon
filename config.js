// All economy values live here so balancing does not require editing game logic.
window.CONFIG = {
  priceGrowth: 1.15, saleRate: 1, manualEnergyWh: 1, offlineCap: 86400,
  equipment: [
    {id:'bike',name:'Bicycle generator',cost:15,power:2,unlock:0},
    {id:'diesel',name:'Diesel generator',cost:100,power:15,unlock:15},
    {id:'solar',name:'Solar array',cost:500,power:80,unlock:100},
    {id:'wind',name:'Wind turbine',cost:2500,power:450,unlock:500},
    {id:'gas',name:'Natural gas plant',cost:15000,power:3000,unlock:2500},
    {id:'hydro',name:'Hydroelectric dam',cost:100000,power:25000,unlock:15000},
    {id:'geo',name:'Geothermal plant',cost:750000,power:200000,unlock:100000},
    {id:'nuclear',name:'Nuclear plant',cost:5000000,power:1500000,unlock:750000},
    {id:'fusion',name:'Fusion reactor',cost:100000000,power:50000000,unlock:5000000}
  ],
  upgrades:[
    {id:'crank',name:'Better crank',desc:'Double manual generation',cost:40,kind:'manual',factor:2},
    {id:'bikeEff',name:'Bicycle efficiency',desc:'Double bicycle output',cost:100,kind:'bike',factor:2},
    {id:'market',name:'Better energy contracts',desc:'Earn 50% more from all sales',cost:350,kind:'sale',factor:1.5},
    {id:'solarEff',name:'High-efficiency panels',desc:'Double solar output',cost:1500,kind:'solar',factor:2},
    {id:'scada',name:'SCADA automation',desc:'Double all passive generation',cost:10000,kind:'global',factor:2},
    {id:'windEff',name:'Larger rotor blades',desc:'Double wind output',cost:25000,kind:'wind',factor:2},
    {id:'grid',name:'Smart grid',desc:'Double all passive generation again',cost:250000,kind:'global',factor:2}
  ],
  awards:[{id:'first',name:'First spark',desc:'Generate electricity manually',test:s=>s.clicks>0},{id:'hundred',name:'First $100',desc:'Earn $100 total',test:s=>s.earned>=100},{id:'ten',name:'Power company',desc:'Own 10 generators',test:s=>Object.values(s.owned).reduce((a,b)=>a+b,0)>=10},{id:'wind',name:'Riding the wind',desc:'Build a wind turbine',test:s=>s.owned.wind>0},{id:'megawatt',name:'Megawatt milestone',desc:'Reach 1 MW capacity',test:(s,p)=>p>=1000000},{id:'million',name:'Millionaire',desc:'Earn $1 million',test:s=>s.earned>=1000000},{id:'atomic',name:'Atomic age',desc:'Build a nuclear plant',test:s=>s.owned.nuclear>0}]
};
