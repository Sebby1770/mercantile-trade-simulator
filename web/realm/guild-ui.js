import {GOODS} from './economy.js';
import {TOWNS} from './towns.js';
import {localMarket,listings,activeLeg,town,ranks,coats,milestones,postPrice,saddleRequirement} from './freight.js';
import {CARAVAN_STOPS} from './caravans.js';

const button=(action,label,id='',disabled=false,cls='')=>
  `<button class="${cls}" data-action="guild-${action}" data-id="${id}" ${disabled?'disabled':''}>${label}</button>`;
const vista=id=>`<div class="destination-art ${id}" aria-hidden="true"></div>`;
const tabs={ship:'Freight',stable:'Stables',posts:'Trading posts'};
const clock=t=>Math.max(0,Math.ceil(t))+'s';

function contractCard({r,good,qty,cost,gain,bonus,reason}){
  return `<article class="dispatch">
    ${vista(r.to)}
    <div class="manifest">
    <small>${r.title} · ${r.length} m</small>
    <h3>${town(r.to).name}</h3>
    <div class="cargo"><b>${qty} × ${GOODS[good].name}</b><span>${r.gates.length} seals</span></div>
    <dl><dt>Buy cargo</dt><dd>${cost} ◈</dd><dt>On delivery</dt><dd>${cost+gain} ◈</dd>
    <dt>Net profit</dt><dd class="profit">+${gain} ◈</dd></dl>
    <p>+${bonus} ◈ extra within ${r.limit}s</p>
    ${button('start',reason||'Load & ride  →',r.id,!!reason,'gilded')}</div>
  </article>`;
}
function activeCard({r,job,dest,ready},confirm){
  const fast=job.seconds<r.limit;
  return `<article class="shipment">${vista(dest.id)}
    <div class="manifest">
    <small>${r.title} · ${job.qty} × ${GOODS[job.good].name}</small>
    <h3>${town(r.from).name} → ${dest.name}</h3>
    <div class="stamps">${r.gates.map((_,i)=>`<span class="${i<job.gate?'passed':''}">${i<job.gate?'✓':i+1}</span>`).join('')}<span class="${ready?'passed':''}">⚑</span></div>
    <p>${ready?'Your freight is ready to unload.':job.gate===r.gates.length?'All seals collected. Head into '+dest.name+'.':'Ride through the gold rings in order. Check the map for your route.'}</p>
    <dl><dt>Guaranteed payment</dt><dd>${job.cost+job.gain} ◈</dd>
    <dt>Express bonus ${fast&&!ready?'· '+clock(r.limit-job.seconds)+' left':''}</dt><dd>${fast?'+'+job.bonus+' ◈':'Expired'}</dd></dl>
    ${ready?button('complete','Unload · Collect '+(job.cost+job.gain+(fast?job.bonus:0))+' ◈','','','gilded'):
    confirm?`<p>Return the cargo for ${Math.floor(job.cost*.8)} of your ${job.cost} coin?</p>${button('abandon','Return cargo')} ${button('keep','Keep shipment')}`:
    button('resume','Back to the road','','','gilded')+button('confirm','Cancel shipment','','','cancel-job')}
    </div></article>`;
}
function stable(g,defeated){
  return `<div class="orders stables">${Object.entries(coats).map(([id,c])=>{
    const selected=g.coat===id,locked=saddleRequirement(g.rank,id,defeated);
    return `<article class="dispatch ${selected?'current':''}">
      <canvas width="560" height="280" data-horse="${id}" aria-label="${c.detail}"></canvas>
      <div class="manifest"><small>${ranks[c.rank]}</small><h3>${c.name}</h3><p>${c.detail}</p>
      ${button('coat',selected?'✓ Saddled':locked||'Saddle '+c.name,id,selected||locked,locked?'':'gilded')}
      </div></article>`;
  }).join('')}</div><p class="guild-foot">Ride outdoors with H. Steer with A and D and hold Shift to gallop. Using an attack or entering a boss fight dismounts you.</p>`;
}
function posts(g,local,s){
  return `<div class="orders posts">${TOWNS.map(t=>{
    const owned=g.posts.includes(t.id),here=t===local;
    return `<article class="dispatch ${owned?'current':''}">${vista(t.id)}<div class="manifest">
      <small>${t.tag}</small><h3>${t.name}</h3>
      ${button('found',owned?'✓ Established':!g.rank?'Reach Outrider':!here?'Visit '+t.name:'Establish · '+postPrice+' ◈',t.id,owned||!here||!g.rank||s.coins<postPrice,here?'gilded':'')}</div></article>`;
  }).join('')}</div><p class="guild-foot">After your first delivery, invest ${postPrice} coin in the town you’re visiting. Each trading post improves local bids for your goods and adds 15 coin to new freight jobs that start or end there.</p>`;
}
export function guildPanel(s,tab,confirm){
  const g=s.guild,local=localMarket(s.position),leg=activeLeg(s),next=milestones[g.rank+1];
  const nav=Object.entries(tabs).map(([id,label])=>`<button data-action="guild-tab" data-id="${id}" aria-pressed="${tab===id}">${label}</button>`).join('');
  let body;
  if(tab==='stable')body=stable(g,s.hero.bosses);
  else if(tab==='posts')body=posts(g,local,s);
  else if(leg)body=activeCard(leg,confirm);
  else if(!local)body='<p class="guild-foot">Visit a market town to load freight. Your horse is available on the road.</p>'+posts(g,local,s);
  else body=`<div class="orders">${listings(s,local.id).map(contractCard).join('')}</div>
    <p class="guild-foot">Departing ${local.name} · Load at the town square. Ride through the gold seals in order, then open Caravan at your destination to unload. Cargo travels separately from your satchel. Waystones are unavailable while hauling.</p>`;
  const html=`<div class="guild-tools"><nav>${nav}</nav><span>◈ ${s.coins.toLocaleString()} coin</span></div>
    ${body}
    <footer class="guild-record">
      <div><strong>${ranks[g.rank]}</strong><small>${next?next-g.completed+' to '+ranks[g.rank+1]:'Highest rank attained'}</small></div>
      <div><strong>${g.completed}</strong><small>Delivered</small></div><div><strong>${g.fast}</strong><small>Express</small></div>
      <div><strong>${g.earned.toLocaleString()} ◈</strong><small>Profit</small></div>
    </footer>`;
  return {title:'Caravan Guild',kicker:(local?.name||'The open road')+'   ·   DAY '+s.day,html};
}
export function freightTracker(s){
  const leg=activeLeg(s),pointer=document.querySelector('#freight-arrow');
  pointer.hidden=!leg||leg.ready;
  if(!leg)return;
  const {ready,target,r,job,dest}=leg,p=s.position;
  const dx=target.x-p.x,dz=target.z-p.z;
  const angle=Math.atan2(dx,-dz)+p.yaw;
  pointer.firstElementChild.style.transform='rotate('+angle+'rad)';
  pointer.lastElementChild.textContent=Math.round(Math.hypot(dx,dz))+' m';
  document.querySelector('#tracker-title').textContent=ready?'SHIPMENT ARRIVED':r.title.toUpperCase();
  document.querySelector('#objective').textContent=ready?'Unload in '+dest.name:'Freight to '+dest.name;
  document.querySelector('#objective-detail').textContent=ready?'Open Caravan to collect payment':job.gate+'/'+r.gates.length+' seals · '+(job.seconds<r.limit?clock(r.limit-job.seconds)+' for +'+job.bonus+' ◈':'Standard fare');
}
export function freightMap(ctx,s,px,pz,mini){
  const leg=activeLeg(s);
  ctx.save();
  if(leg){
    const {job,r}=leg;
    ctx.strokeStyle='#ffdb76';ctx.lineWidth=mini?2:4;ctx.setLineDash([6,5]);ctx.beginPath();
    ctx.moveTo(px(s.position.x),pz(s.position.z));
    for(const p of r.path.slice(job.gate+1))ctx.lineTo(px(p.x),pz(p.z));
    ctx.stroke();ctx.setLineDash([]);
    r.gates.forEach((p,i)=>{
      ctx.fillStyle=i<job.gate?'#75be99':'#ffdb76';ctx.strokeStyle='#20190f';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(px(p.x),pz(p.z),mini?4:8,0,Math.PI*2);ctx.fill();ctx.stroke();
      if(!mini){ctx.font='bold 12px sans-serif';ctx.fillStyle='#132127';ctx.fillText(String(i+1),px(p.x),pz(p.z)+4);}
    });
  }
  if(mini)for(const stop of CARAVAN_STOPS){
    ctx.fillStyle='#ffcb5a';ctx.font='bold 15px sans-serif';ctx.fillText('⚑',px(stop.x),pz(stop.z)+4);
  }
  ctx.restore();
}
