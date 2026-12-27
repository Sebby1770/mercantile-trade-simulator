import {ports,port,landPort,alongside,distance,heading,flotsam,compassParts,objective,relics} from './coast.js';
import {contract,offer,upgrades,fish,blockedPassage} from './voyages.js';
import {localMarket} from './ledger.js';
const button=(op,label,id='',disabled=false,cls='')=>`<button data-action="sea-${op}" data-id="${id}" ${disabled?'disabled':''} class="${cls}">${label}</button>`;
const painting=t=>`<div class="port-art ${t.id}" aria-hidden="true"></div>`;
function welcome(s){
  const near=localMarket(s.position),reason=blockedPassage(s);
  return `<div class="harbour-cover"><div><small>Free passage · From any market town</small>
    <h3>Pearlwatch</h3><p>Sail between four harbours. Trade spices and black pearls, fish the shoals or challenge Marrox in a ruined palace.</p>
    ${button('passage',reason||(near?'Travel to Pearlwatch  →':'Return to a market town'),'',!near||!!reason,'accent')}</div></div>
    <p class="harbour-note">Your first ship is waiting at the west pier. You can also ride north from Mossbrook and follow the western road.</p>`;
}
function shipyard(s,t){
  const c=s.coast,ship=upgrades[c.tier],next=upgrades[c.tier+1];
  const record=c.trips
    ?`You’ve delivered ${c.trips} shipment${c.trips===1?'':'s'} for ${c.earned} coin in profit.`
    :'Choose a buyer in Voyages to earn your first upgrade.';
  const needed=next?next.trips-c.trips:0;
  const reason=next&&(needed>0?needed+' more sale'+(needed===1?'':'s')+' required':s.coins<next.cost?'Need '+(next.cost-s.coins)+' more coin':null);
  return `<div class="sea-feature">${painting(ports[0])}<div><small>Shipwright · Olin</small><h3>${ship.name}</h3>
    <p>${ship.detail} ${record}</p>
    ${next?`<p><b>${next.name} · ${next.cost} ◈</b><br>${next.detail} Adds 1.25 m/s to your sailing speed.</p>
    ${button('upgrade',t!==ports[0]?'Visit Pearlwatch':reason||'Commission '+next.name,'',!!reason||t!==ports[0],'accent')}`:'<p>All ship upgrades complete.</p>'}</div></div>`;
}
function fishing(s,t){
  const c=s.coast,local=fish[ports.indexOf(t)],spent=c.fished.includes(t.id);
  return `<div class="sea-feature">${painting(t)}<div><small>Shore fishing · ${t.name}</small>
    <h3>${local.name}</h3><p>${spent?'You’ve fished this shore today. The shoal returns at dawn.':'Reel in when the float crosses the gold band. Niska pays '+local.price+' coin for this catch.'}</p>
    ${spent?'':`<div class="fish-meter" aria-hidden="true"><span></span><i></i></div>${button('fish','Reel in','','','accent')}`}</div></div>
    <div class="fish-record">${fish.map((f,i)=>`<div style="--fish:${f.color}" class="${c.species.includes(ports[i].id)?'caught':''}"><svg viewBox="0 0 48 26" fill="currentColor" aria-hidden="true"><path d="M2 2 12 11 Q19 5 23 6 L21 1 Q31 1 33 6 Q41 7 46 13 Q40 21 32 20 L22 25 24 20 Q18 20 12 15 L2 24 5 13Z"/><circle cx="37" cy="12" r="1.9" fill="#081823"/></svg><b>${f.name}</b>${ports[i].name}</div>`).join('')}</div>
    <p class="harbour-note">${c.species.length} / 4 species · Catch all four to earn a one-time 100 coin bounty.</p>`;
}
export function reelIn(root){
  const band=root.querySelector('.fish-meter span')?.getBoundingClientRect(),float=root.querySelector('.fish-meter i')?.getBoundingClientRect();
  if(!band||!float)return false;
  const x=float.x+float.width/2;
  return x>=band.left&&x<=band.right;
}
function treasure(s){
  const complete=s.coast.compass;
  const parts=[...relics,{name:'Sigil of the Deep',hint:'Defeat Marrox at the Sunken Crown.'}];
  return `<div class="compass-page">
    <div class="compass-rose ${complete?'restored':''}" aria-hidden="true">
      <span>N</span>${Array.from({length:8},(_,i)=>`<i style="--i:${i}"></i>`).join('')}<b></b>
    </div>
    <div><small>Admiral’s hall · ${compassParts(s)} / 3</small>
    <h3>The Pearl Compass</h3>
    <p>${complete?'You restored the admiral’s compass. Your ships sail 12% faster and each wreck yields 6 extra coin.':'Recover the two lost needles and the sigil. Use Interact at the shell throne inside Pearlwatch’s sea fort to restore the compass.'}</p>
    ${parts.map((r,i)=>{
      const got=i===2?s.hero.bosses.includes('tide'):s.coast.relics.includes(r.id);
      return `<div class="relic ${got?'collected':''}"><b>${got?'✓':'◇'}  ${r.name}</b><span>${r.hint}</span></div>`;
    }).join('')}
    ${complete?'':'<p class="harbour-note">Reward · 200 coin, 250 XP, faster sailing and extra salvage.</p>'}
    </div></div>`;
}
function orders(s,t){
  const c=s.coast,shipment=contract(c);
  const guidance=!shipment?'Dock inside the gold ring, then choose Deliver. Orders refresh at dawn.'
    :c.cargo.to===t.id?'Your buyer is here. Choose Deliver above to collect payment.'
    :`Your hold is full. Choose Sail to buyer to deliver at ${port(c.cargo.to).name}.`;
  const cards=ports.filter(d=>d!==t).map(d=>{
    const o=offer(t,d,s.day,c.tier),sold=c.sold.includes(o.key),reason=sold?'Sold today':o.cost>s.coins?'Need '+(o.cost-s.coins)+' more coin':'';
    return `<article>${painting(d)}<div><small>${Math.round(distance({x:t.berth[0],z:t.berth[1]},d.berth))} m ${!shipment&&o.premium?' · High demand':''}</small><h3>${d.name}</h3>
      ${shipment?`<p>${d.detail}</p>`:`<p>${o.count} × ${t.goods} · ${o.cost} ◈<br>Delivery ${o.payment} ◈ <b>+${o.gain} profit</b></p>
      ${button('load',reason||'Load & sail  →',d.id,!!reason,'accent')}`}
      ${button('sail',shipment&&d.id===c.cargo.to?'Sail to buyer  →':shipment?'Set sail':'Sail empty',d.id,false,shipment&&d.id===c.cargo.to?'accent':'quiet')}</div></article>`;
  }).join('');
  return `${shipment?`<div class="sea-load"><span>${shipment.count} × ${port(c.cargo.from).goods} for ${port(c.cargo.to).name}</span>${c.cargo.to===t.id?button('sell','Deliver · +'+shipment.payment+' ◈','','','accent'):'<b>'+shipment.payment+' ◈ on delivery</b>'}</div>`:''}
    <div class="sea-orders">${cards}</div>
    <p class="harbour-note">${guidance}</p>
    ${t===ports[0]&&!shipment?button('passage','Return to Eldermere · Free','','','quiet'):''}`;
}
function atSea(s){
  const c=s.coast,near=alongside(s.position);
  const controls=globalThis.matchMedia?.('(pointer:coarse)').matches
    ?'Push the stick up to sail or down to reverse. Drag to steer and hold Sail for speed.'
    :'Steer with A and D or turn the camera. Hold W to sail, S to back up and Shift for full sail.';
  return `<div class="sea-load"><span>${c.cargo?port(c.cargo.from).goods+' for '+port(c.cargo.to).name+' · '+contract(c).payment+' ◈':'Empty hold · '+c.salvage.length+' / 8 wrecks salvaged today'}</span>${near?button('dock','Dock at '+near.name,'',false,'accent'):button('resume','Resume sailing')}</div>
    <div class="sea-orders sea-chart">${ports.map(t=>`<article>${painting(t)}<div><small>${Math.round(distance(s.position,t.berth))} m ${c.visits.includes(t.id)?'· Visited':''}</small><h3>${t.name}</h3><p>${t.detail}</p>${button('target',t.id===c.target?'Current course':'Mark harbour',t.id,t.id===c.target)}</div></article>`).join('')}</div>
    <p class="harbour-note">${controls} Sail through floating chests to salvage them.</p>`;
}
export function coastPanel(s,tab){
  const c=s.coast,t=c.sailing?null:landPort(s.position);
  const nav=t?['Voyages','Fishing','Shipyard','Treasure'].map((name,i)=>button('tab',name,['voyage','fish','yard','treasure'][i],false,tab===['voyage','fish','yard','treasure'][i]?'selected':'')).join(''):'';
  const content=c.sailing?atSea(s):!t?welcome(s):tab==='fish'?fishing(s,t):tab==='yard'?shipyard(s,t):tab==='treasure'?treasure(s):orders(s,t);
  return {title:t?t.name:c.sailing?'Set a course':'The Jade Coast',kicker:'JADE COAST   ·   DAY '+s.day,html:`
    <div class="harbour"><div class="sea-tools"><nav>${nav||upgrades[c.tier].name}</nav><span>◈ ${s.coins.toLocaleString()} coin</span></div>${content}</div>`};
}
export function seaTracker(s){
  const c=s.coast,p=s.position,readout=document.querySelector('#sailing-readout');
  readout.hidden=!c.sailing;
  const set=(id,msg)=>{document.getElementById(id).textContent=msg;};
  if(!c.sailing&&!c.cargo){
    const t=landPort(p);
    const relic=objective(s);
    if(relic&&!s.hunt&&!s.guild.run){
      set('tracker-title','THE PEARL COMPASS');
      set('objective',relic.hint?'Find the '+relic.name.toLowerCase():'Restore the compass');
      set('objective-detail',relic.hint||'Interact at the admiral’s throne.');
    }else if(t&&!s.hunt&&!s.guild.run&&t.id!=='crown'){
      set('tracker-title',t.name.toUpperCase());
      set('objective',t===ports[0]?'Meet the harbour traders':'Discover '+t.name);
      set('objective-detail','Open Coast to trade, fish or sail.');
    }
    return;
  }
  const t=c.sailing?port(c.target):port(c.cargo.to);
  set('tracker-title',upgrades[c.tier].name.toUpperCase());
  set('objective',c.cargo?port(c.cargo.from).goods+' to '+port(c.cargo.to).name:'Sailing to '+t.name);
  set('objective-detail',c.cargo?contract(c).payment+' ◈ on delivery':c.salvage.length+' / 8 wrecks salvaged');
  if(c.sailing){
    const a=p.yaw-heading(p,t.berth),turn=Math.atan2(Math.sin(a),Math.cos(a));
    const dir=Math.abs(turn)<.11?'↑':turn<0?'◀':'▶';
    set('voyage-course',dir+'  '+t.name+'  ·  '+Math.round(distance(p,t.berth))+' m');
  }
}
export function chartPorts(ctx,s,px,pz,mini,markets){
  ctx.save();
  const c=s.coast;
  if(c?.sailing){
    const [x,z]=port(c.target).berth;
    ctx.strokeStyle='#f3cd78';ctx.lineWidth=2;ctx.setLineDash([4,5]);
    ctx.beginPath();ctx.moveTo(px(s.position.x),pz(s.position.z));ctx.lineTo(px(x),pz(z));ctx.stroke();ctx.setLineDash([]);
  }
  if(mini)for(const [i,[x,z]] of flotsam.entries()){
    if(!c?.salvage.includes(i)){ctx.fillStyle='#ffd26c';ctx.fillRect(px(x)-2,pz(z)-2,4,4);}
  }
  for(const t of ports){
    const x=px(t.dock[0]),z=pz(t.dock[1]);
    ctx.fillStyle=c?.visits.includes(t.id)?'#ffe392':'#a7f4e9';
    ctx.beginPath();ctx.arc(x,z,mini?4:5,0,Math.PI*2);ctx.fill();
    if(!mini&&(markets||t.id!=='crown')){
      ctx.font='bold 16px Georgia';ctx.textAlign='center';ctx.fillText(t.name,px(t.x),pz(t.z)+(t.id==='gull'?21:-12));
    }
  }
  ctx.restore();
}
