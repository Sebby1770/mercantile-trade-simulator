/** Legendary foes: arenas, affinities and data-driven attack patterns. Pure data and geometry. */
// Attack shapes: cone, circle, ring and line resolve as telegraphed hazards; rain and pool place
// several delayed circles; volley, summon and blink resolve at the end of the boss's windup;
// charge dashes along a line; sequence chains its steps, re-aiming at the player before each.
export const BOSSES={
 frost:{key:'frost',id:'boss-frost',kind:'wyrm',name:'Hrimfang',title:'Wyrm of the White Pass',region:'Frostfang Highlands',sigil:'Sigil of Winter',x:22,z:-250,arena:23,level:7,
  health:1900,poise:420,speed:2.6,turn:1.8,keep:4.2,gap:.9,size:{r:2.3,y:2.1},xp:520,coin:260,points:2,weapon:'frostfang',color:0x9fdcff,
  affinity:{ice:.3,fire:1.4,storm:1.1},phases:[.66,.33],
  lines:['Hrimfang rises, frost howling from its wings!','The White Pass freezes. Hrimfang calls down the hail!'],
  attacks:[
   {id:'bite',name:'Crushing bite',shape:'cone',radius:5.6,angle:.62,windup:.75,damage:30,parry:true,cooldown:2.2,max:6.5},
   {id:'tail',name:'Tail sweep',shape:'cone',rear:true,radius:7,angle:1.05,windup:.8,damage:26,push:5,cooldown:3,max:8,when:'behind',weight:3},
   {id:'breath',name:'Frost breath',shape:'cone',radius:14,angle:.46,windup:1.25,damage:22,status:{chill:5},cooldown:6,min:3.5,max:15},
   {id:'spikes',name:'Ice spikes',shape:'circle',at:'player',radius:2.7,windup:1.1,damage:28,cooldown:4.5,max:24},
   {id:'nova',name:'Glacial nova',shape:'ring',inner:3.6,radius:13,windup:1.6,damage:36,unblockable:true,cooldown:10,phase:1,max:14},
   {id:'wolves',name:'Call of the pack',shape:'summon',summon:'frostwolf',count:2,windup:1.2,cooldown:18,phase:1},
   {id:'hail',name:'Icicle rain',shape:'rain',radius:2.3,count:7,spread:7,windup:1.1,damage:24,cooldown:9,phase:2}
  ]},
 mire:{key:'mire',id:'boss-mire',kind:'witch',name:'Morwen',title:'the Mire Witch',region:'Mirefen Marsh',sigil:'Sigil of the Mire',x:-192,z:148,arena:22,level:9,
  health:1500,poise:300,speed:2.4,turn:3,keep:10,gap:.8,hover:true,size:{r:1.1,y:1.8},xp:560,coin:260,points:2,weapon:'thornstaff',color:0x9be36b,
  affinity:{nature:.35,fire:1.25,storm:1.4,radiant:1.2},phases:[.6,.3],
  lines:['Morwen shrieks and the bog boils with thorns!','The mire itself answers Morwen’s wailing hex!'],
  attacks:[
   {id:'hex',name:'Hex bolts',shape:'volley',count:3,countByPhase:[3,4,5],spread:.22,speed:15,windup:.7,damage:16,status:{slow:1.5},parry:true,element:'nature',cooldown:2.6,max:30},
   {id:'pool',name:'Bog pool',shape:'pool',at:'player',radius:3.4,windup:1,duration:6,tick:9,status:{poison:3},cooldown:6.5,max:24},
   {id:'blink',name:'Mire step',shape:'blink',windup:.35,cooldown:5,max:5.5,weight:3},
   {id:'thralls',name:'Rise, drowned ones',shape:'summon',summon:'thrall',count:2,windup:1.2,cooldown:16},
   {id:'thorns',name:'Thorn lash',shape:'line',length:20,width:2.4,windup:1.1,damage:30,status:{root:1.2},cooldown:5.5,phase:1,max:20},
   {id:'wail',name:'Wailing hex',shape:'circle',radius:7.5,windup:1.4,damage:36,unblockable:true,cooldown:8,phase:2,max:7}
  ]},
 cinder:{key:'cinder',id:'boss-cinder',kind:'colossus',name:'Pyrrhus',title:'the Cinder Colossus',region:'Cinder Reach',sigil:'Sigil of Cinder',x:230,z:-55,arena:25,level:11,
  health:2300,poise:560,speed:1.8,turn:1.15,keep:4.6,gap:1,size:{r:2.2,y:3},xp:620,coin:300,points:2,weapon:'cindermaul',color:0xff8a3d,
  affinity:{fire:.1,ice:1.5,earth:.7,storm:.9},phases:[.66,.33],
  lines:['Pyrrhus roars. Cinders rain across the caldera!','The Colossus cracks open. The ground erupts!'],
  attacks:[
   {id:'slam',name:'Molten slam',shape:'circle',at:'front',offset:4,radius:3.8,windup:1.05,damage:44,cooldown:2.6,max:8},
   {id:'sweep',name:'Magma sweep',shape:'cone',radius:7.2,angle:1.05,windup:.95,damage:34,parry:true,cooldown:2.6,max:7.5},
   {id:'stomp',name:'Quake stomp',shape:'circle',radius:8.5,windup:1.5,damage:38,unblockable:true,push:4,cooldown:8,max:9},
   {id:'wave',name:'Fire wave',shape:'line',length:24,width:3.2,windup:1.2,damage:30,status:{burn:3},cooldown:5.5,min:5,max:24},
   {id:'meteors',name:'Cinderfall',shape:'rain',radius:3,count:5,spread:8,windup:1.3,damage:34,status:{burn:3},cooldown:9,phase:1},
   {id:'imps',name:'Kindle the imps',shape:'summon',summon:'imp',count:2,windup:1.2,cooldown:18,phase:1},
   {id:'eruption',name:'Eruption',shape:'pool',at:'arena',count:3,radius:3.2,windup:1.2,duration:8,tick:12,status:{burn:2},cooldown:11,phase:2}
  ]},
 // These three hunts are side routes. The Old Stones still respond to the original three sigils.
 amber:{key:'amber',id:'boss-amber',kind:'goldenhart',name:'Oren',title:'the Gilded Hart',region:'Amberfall Grove',sigil:'Sigil of Autumn',x:-221,z:-63,arena:21,level:4,
  health:1050,poise:245,speed:3.5,turn:2.4,keep:3.3,gap:1.25,size:{r:1.6,y:2.1},xp:335,coin:170,points:2,weapon:'hornbow',color:0xffb654,
  affinity:{fire:1.35,nature:.4,earth:.7},phases:[.68,.32],
  lines:['Oren calls his herd. Watch the gaps between the trails!','The boughs crack. Oren turns for a second charge!'],
  attacks:[
   {id:'sweep',name:'Antler sweep',shape:'cone',radius:5.5,angle:1.05,windup:.85,damage:19,push:3,parry:true,cooldown:2,max:6},
   {id:'rush',name:'Autumn rush',shape:'charge',length:14,width:2.8,windup:1.1,damage:24,push:2,cooldown:5,min:5,max:16},
   {id:'briar',name:'Briar snare',shape:'circle',at:'player',radius:2.5,windup:1.25,damage:12,status:{root:.8},cooldown:5},
   {id:'herd',name:'Call the herd',shape:'summon',summon:'hart',count:1,windup:1.2,cooldown:16,phase:1},
   {id:'hunt',name:'The wild hunt',shape:'line',lanes:[-5,0,5],length:22,width:2.6,windup:1.5,damage:25,unblockable:true,cooldown:7,phase:1},
   {id:'return',name:'Double charge',shape:'sequence',steps:[
    {shape:'charge',length:11,width:2.6,windup:1.2,damage:21},
    {shape:'charge',length:15,width:2.6,turn:Math.PI,windup:1.15,damage:23}
   ],cooldown:8,phase:2,weight:2}
  ]},
 bloom:{key:'bloom',id:'boss-bloom',kind:'mothqueen',name:'Lysara',title:'the Moth Queen',region:'Starbloom Vale',sigil:'Sigil of Starlight',x:-55,z:218,arena:22,level:6,
  health:1275,poise:260,speed:2.7,turn:3,keep:9,gap:1.1,hover:true,size:{r:1.4,y:2.2},xp:430,coin:220,points:2,weapon:'moonloom',color:0xfc9ee5,
  affinity:{arcane:.35,storm:1.45,shadow:1.25},phases:[.65,.3],
  lines:['Lysara sheds her scales. Step between the petals!','The queen folds her wings. Stay close, then break away!'],
  attacks:[
   {id:'silk',name:'Silken needles',shape:'volley',countByPhase:[3,5,7],spread:.28,speed:13,windup:.8,damage:13,status:{slow:1.25},parry:true,element:'arcane',cooldown:3},
   {id:'dust',name:'Dream dust',shape:'pool',at:'player',radius:3,windup:1.1,duration:5,tick:8,status:{slow:1.5},cooldown:6},
   {id:'fold',name:'Fold the sky',shape:'blink',windup:.5,cooldown:5,max:6,weight:3},
   {id:'swarm',name:'Lunar swarm',shape:'summon',summon:'moth',count:2,windup:1.4,cooldown:18,phase:1},
   {id:'flower',name:'Sixfold bloom',shape:'circle',at:'player',radius:2.2,petals:6,spread:5.5,windup:1.6,damage:23,unblockable:true,cooldown:7,phase:1,weight:2},
   {id:'equinox',name:'Wax and wane',shape:'sequence',steps:[
    {shape:'ring',inner:5.5,radius:16,windup:2,damage:28,unblockable:true},
    {shape:'circle',radius:6,windup:1.45,damage:24,push:4}
   ],max:12,cooldown:9,phase:2,weight:2}
  ]},
 tide:{key:'tide',id:'boss-tide',kind:'reefcrab',name:'Marrox',title:'the Pearl Hoarder',region:'Jade Coast',sigil:'Sigil of the Deep',x:-248,z:-236,arena:21,level:8,
  health:1840,poise:365,speed:2.68,turn:2.3,keep:4.6,gap:1.04,size:{r:2.43,y:2.08},xp:545,coin:285,points:2,weapon:'undertow',color:0x59f1ce,
  affinity:{fire:.52,nature:.75,storm:1.5},phases:[.68,.32],openers:['vault','kingtide'],
  lines:['Marrox seals the vault. Break the glowing pearl with a heavy blow or lightning!','King tide! Race the waves inward, then escape the centre.'],
  attacks:[
   {id:'pincer',name:'Port claw',shape:'sequence',steps:[
    {shape:'cone',offsetYaw:.48,angle:.9,radius:7,windup:.96,damage:22,parry:true},
    {shape:'cone',offsetYaw:-.48,angle:.9,radius:7.5,windup:.83,name:'Starboard claw',damage:26,parry:true}
   ],max:8,cooldown:4,weight:2},
   {id:'pearl',name:'Pearl mortar',shape:'sequence',steps:[
    {shape:'circle',at:'player',radius:3.2,windup:1.45,damage:24},
    {shape:'line',at:'impact',name:'Shattered pearl',spokes:5,length:10,width:1.85,turn:0,windup:1.15,damage:19}
   ],cooldown:7,max:28},
   {id:'scuttle',name:'Razor reef',shape:'charge',length:17,width:4.4,windup:1.28,flight:.55,damage:32,min:7,max:18,cooldown:6,weight:2},
   {id:'surf',name:'Breaker',shape:'sequence',steps:[
    {shape:'ring',inner:4.5,radius:10,windup:1.28,damage:22},
    {shape:'ring',inner:10,radius:16,windup:.95,damage:24},
    {shape:'ring',inner:16,radius:22,windup:.88,damage:26}
   ],min:5,max:22,cooldown:9},
   {id:'vault',name:'Pearl vault',shape:'circle',radius:11,windup:2.35,damage:42,unblockable:true,max:12,cooldown:10,phase:1,weight:2},
   {id:'kingtide',name:'King tide',shape:'sequence',steps:[
    {shape:'ring',at:'arena',inner:14,radius:29,windup:2.1,damage:28,unblockable:true},
    {shape:'ring',at:'arena',inner:7,radius:16,windup:1.72,name:'Rising tide',damage:29,unblockable:true},
    {shape:'circle',at:'arena',radius:7.2,windup:1.92,name:'Riptide',damage:33,unblockable:true}
   ],phase:2,cooldown:14,weight:3}
  ]},
 sun:{key:'sun',id:'boss-sun',kind:'sunslayer',name:'Khezir',title:'the Sun Scourge',region:'Sunspire Basin',sigil:'Sigil of Noon',x:179,z:170,arena:24,level:12,
  health:2550,poise:530,speed:2.55,turn:1.8,keep:4.3,gap:.9,size:{r:2.2,y:1.55},xp:740,coin:370,points:3,weapon:'sunsting',color:0x5be4da,
  affinity:{earth:.55,fire:.4,nature:.25,ice:1.45,storm:1.2},phases:[.67,.33],
  lines:['Khezir splits the sand. Dodge the spreading rays!','The sun wheel turns. Find the gap between each flare!'],
  attacks:[
   {id:'crush',name:'Pincer crush',shape:'sequence',steps:[
    {shape:'cone',radius:6.8,angle:.9,windup:.8,damage:25,parry:true},
    {shape:'cone',radius:7.5,angle:.7,windup:.65,damage:29,parry:true}
   ],cooldown:3,max:7},
   {id:'venom',name:'Venom lance',shape:'line',length:22,width:2.6,windup:1.05,damage:28,status:{poison:4},cooldown:4,max:23},
   {id:'barb',name:'Scorpion sting',shape:'circle',at:'player',radius:3.2,windup:1.25,damage:40,unblockable:true,cooldown:5},
   {id:'oasis',name:'False oasis',shape:'pool',at:'arena',count:4,radius:3.5,windup:1.3,duration:8,tick:10,status:{poison:2},cooldown:10,phase:1},
   {id:'brood',name:'Hatching sands',shape:'summon',summon:'scorpion',count:2,windup:1.2,cooldown:18,phase:1},
   {id:'rays',name:'Solar fracture',shape:'line',spokes:6,length:19,width:2.3,windup:1.5,damage:34,push:3,cooldown:7,phase:1,weight:2},
   {id:'wheel',name:'The sun wheel',shape:'sequence',steps:[
    {shape:'line',spokes:6,length:21,width:2.4,windup:1.7,damage:35,unblockable:true},
    {shape:'line',spokes:6,turn:0,angleOffset:Math.PI/6,length:21,width:2.4,windup:1.2,damage:35,unblockable:true}
   ],cooldown:10,phase:2,weight:3}
  ]},
 storm:{key:'storm',id:'boss-storm',kind:'stormdrake',name:'Vaelith',title:'the Tempest Sovereign',region:'Stormbreak Heights',sigil:'Sigil of Thunder',x:184,z:-185,arena:26,level:16,
  health:3800,poise:620,speed:3.45,turn:2.25,keep:5.4,gap:1.04,patrol:6,size:{r:2.9,y:2.9},xp:1100,coin:700,points:3,weapon:'skyfork',color:0x7cecff,
  affinity:{storm:.2,earth:1.6,ice:.72},phases:[.7,.33],openers:['maelstrom','tempest'],
  lines:['Vaelith calls the maelstrom! Run towards her as the eye shrinks.','The storm breaks! Slip between the bolts, then change lanes.'],
  attacks:[
   {id:'fang',name:'Thunderbite',shape:'cone',radius:7,angle:.83,windup:.88,damage:34,parry:true,cooldown:3,max:7.5},
   {id:'gust',name:'Wing buffet',shape:'cone',radius:13,angle:1.24,windup:1.25,damage:24,push:7,cooldown:6,max:12},
   {id:'swoop',name:'Skyfall dive',shape:'charge',length:22,width:4.4,windup:1.5,damage:46,unblockable:true,flight:.5,cooldown:7,min:7,max:22,weight:2},
   {id:'fork',name:'Forked lightning',shape:'line',lanes:[-5,0,5],length:28,width:2.5,windup:1.35,damage:32,cooldown:5,max:28},
   {id:'thunderhead',name:'Rolling thunder',shape:'sequence',steps:[
    {shape:'circle',at:'player',radius:3,windup:1.3,damage:28},
    {shape:'circle',at:'player',radius:2.6,windup:1.05,damage:26},
    {shape:'circle',at:'player',radius:3.6,windup:1.35,damage:37,unblockable:true}
   ],cooldown:9,phase:1},
   {id:'maelstrom',name:'Eye of the storm',shape:'sequence',steps:[
    {shape:'ring',inner:11,radius:26,windup:1.95,damage:36,unblockable:true},
    {shape:'ring',name:'Closing eye',inner:5.8,radius:26,windup:1.85,damage:44,unblockable:true}
   ],max:17,cooldown:12,phase:1,weight:2},
   {id:'tempest',name:'Tempest barrage',shape:'sequence',steps:[
    {shape:'line',lanes:[-10,-5,0,5,10],turn:Math.PI,length:31,width:2.4,windup:1.75,damage:40,unblockable:true},
    {shape:'line',lanes:[-12.5,-7.5,-2.5,2.5,7.5,12.5],name:'Change lanes',turn:0,length:31,width:2.4,windup:1.3,damage:40,unblockable:true},
    {shape:'line',lanes:[-10,-5,0,5,10],name:'Final discharge',turn:0,length:31,width:2.4,windup:1.2,damage:43,unblockable:true}
   ],max:30,cooldown:13,phase:2,weight:3}
  ]},
 hollow:{key:'hollow',id:'boss-hollow',kind:'hollowking',name:'Aurelian',title:'the Hollow King',region:'The Old Stones',sigil:'Crown of the Valley',x:-64,z:-132,arena:21,level:14,requires:['frost','mire','cinder'],
  health:3000,poise:480,speed:2.9,turn:2.6,keep:3.4,gap:.8,size:{r:1.3,y:2.1},xp:900,coin:600,points:3,weapon:'riftblade',color:0xc6a4ff,
  affinity:{radiant:1.6,arcane:.6,shadow:.5},phases:[.66,.33],
  lines:['Aurelian calls his hollow court to the stones!','The eclipse deepens. The Hollow King’s wrath awakens!'],
  attacks:[
   {id:'combo',name:'Hollow edge',shape:'sequence',steps:[{shape:'cone',radius:4.8,angle:.8,windup:.7,damage:28,parry:true},{shape:'cone',radius:4.8,angle:.8,windup:.45,damage:28,parry:true},{shape:'cone',radius:5.4,angle:.5,windup:.65,damage:42,parry:true}],cooldown:3,max:6},
   {id:'lunge',name:'Sovereign’s lunge',shape:'charge',length:13,width:2.4,windup:.85,damage:36,cooldown:4.5,min:5,max:16},
   {id:'orbs',name:'Rift orbs',shape:'volley',count:5,spread:.35,speed:11,windup:.8,damage:18,parry:true,element:'arcane',cooldown:4.5,max:30},
   {id:'eclipse',name:'Eclipse',shape:'ring',inner:4.5,radius:19,windup:1.7,damage:40,unblockable:true,cooldown:10,phase:1},
   {id:'court',name:'Summon the hollow court',shape:'summon',summon:'wraith',count:2,windup:1.3,cooldown:18,phase:1},
   {id:'crowns',name:'Falling crowns',shape:'rain',radius:2.6,count:7,spread:8,windup:1.1,damage:30,cooldown:8,phase:2},
   {id:'wrath',name:'Hollow wrath',shape:'circle',radius:9,windup:1.3,damage:44,unblockable:true,cooldown:10,phase:2,max:9}
  ]}
};
export const BOSS_KEYS=Object.keys(BOSSES);
// Where a fallen legend's echo can be called back: inside its arena, a safe stride from the centre.
export const echoStone=key=>BOSSES[key]&&{x:BOSSES[key].x,z:BOSSES[key].z+BOSSES[key].arena*.55};
export const bossRequirementsMet=(key,defeated=[])=>(BOSSES[key]?.requires||[]).every(k=>defeated.includes(k));
// Forward is (sin yaw, cos yaw), matching enemy headings. pad is the player's body radius.
export function inHazard(h,p,pad=.35){const dx=p.x-h.x,dz=p.z-h.z,d=Math.hypot(dx,dz);
 if(h.shape==='circle'||h.shape==='pool')return d<=h.radius+pad;
 if(h.shape==='ring')return d>=h.inner-pad&&d<=h.radius+pad;
 const fx=Math.sin(h.yaw),fz=Math.cos(h.yaw),along=dx*fx+dz*fz,side=dx*fz-dz*fx;
 if(h.shape==='cone')return d<=h.radius+pad&&(d<1.2||along/Math.max(d,1e-6)>=Math.cos(h.angle));
 if(h.shape==='line')return along>=-pad&&along<=h.length+pad&&Math.abs(side)<=h.width/2+pad;
 return false;}
