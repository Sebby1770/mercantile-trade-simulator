import {GOODS,OFFERS,cargoUsed,quote} from './economy.js';
import {TOWNS} from './towns.js';

// A route compares buying a fresh lot with selling it at another market.
// For goods this merchant only buys, use the carried lot's average cost.
export function tradeQuotes(state,{role,town},quantity){
  const offers=OFFERS[role];
  const goods=new Set([...offers,...Object.keys(GOODS).filter(g=>state.inventory[g]>0)]);
  const space=state.capacity-cargoUsed(state);
  return [...goods].map(good=>{
    const owned=state.inventory[good];
    const stock=offers.includes(good)?state.stock[town][good]:null;
    const buy=stock===null?null:quote(state,town,good,'buy')*quantity;
    const sell=quote(state,town,good,'sell')*quantity;
    const average=owned?state.costBasis[good]/owned:null;
    const cost=owned>=quantity?state.costBasis[good]*quantity/owned:null;
    const localProfit=cost===null?null:sell-cost;
    let buyer=null,resale=0;
    for(const other of TOWNS){
      if(other.id===town)continue;
      const total=quote(state,other.id,good,'sell')*quantity;
      if(total>resale){buyer=other.name;resale=total;}
    }
    const basis=buy??cost;
    const margin=basis===null?null:resale-basis;
    const canBuy=buy!==null&&space>=quantity&&stock>=quantity&&state.coins>=buy;
    return {good,stock,owned,buy,sell,average,localProfit,buyer,resale,margin,canBuy,canSell:owned>=quantity};
  });
}

const marks={
  grain:'M4 22 21 3M8 18Q2 16 4 9Q10 12 8 18Q10 24 17 19Q13 15 8 18M13 13Q7 11 9 4Q15 7 13 13Q15 19 22 14Q18 10 13 13M16 8Q15 3 22 2Q21 8 16 8Z',
  timber:'M10 16a4 5 0 1 0-8 0a4 5 0 1 0 8 0M4 12 15 4Q20 1 22 7Q23 11 20 13L8 20M6 14v4M10 13l8-5M14 13l5-3',
  cloth:'M3 8 14 2 22 6 11 12 3 8Q1 10 4 13L11 17 22 11Q20 9 22 6M4 13Q1 15 4 18L11 22 22 16Q20 14 22 11M11 12v5M9 5l8 4v5',
  wool:'M12 3a9 9 0 1 0 .1 0M4 9q11 2 15 8M6 6q10 1 15 8M18 6l-3 3M12 12l-6 7M8 11l-4 5M16 14l-6 7M18 18q5 0 4 4',
  iron:'M2 15l3-7 11-4 4 2 2 7-12 6-8-4ZM5 8l6 3 9-5M11 11l-1 8M7 6l11-4',
  herbs:'M4 22Q15 16 17 6M13 14Q10 5 21 2Q23 11 13 14ZM9 17Q2 16 3 8Q10 9 9 17ZM9 18Q16 13 21 18Q16 24 9 18Z',
  berries:'M13 9Q10 2 4 3Q6 10 13 9Q17 1 22 4Q19 10 13 9M13 9l-2-7M11 13a4 4 0 1 1-8 0a4 4 0 0 1 8 0ZM13 13a4 4 0 1 1 8 0a4 4 0 0 1-8 0ZM8 17a4 4 0 1 0 8 0',
  mushrooms:'M2 12Q3 3 12 3Q21 3 22 12Q12 15 2 12ZM10 14L8 20Q12 23 16 20L14 14M8 8h1M15 9h1M13 6h.5'
};
const coins=value=>Number(value.toFixed(2))+' ◈';
function gain(value){
  const n=Number(value.toFixed(2));
  return n===0?'<b>Even</b>':`<b class="${n>0?'td-plus':'td-minus'}">${n>0?'+':'−'}${coins(Math.abs(n))}</b>`;
}
function row(q,quantity){
  const {good,stock,owned,buy,sell,average,localProfit,buyer,resale,margin}=q;
  const {name}=GOODS[good];
  const action=(side,total,enabled)=>{
    const label=side==='buy'?'Buy':'Sell';
    const text=total===null?'—':coins(total);
    return `<button data-action="${side}" data-good="${good}" ${enabled?'':'disabled'} aria-label="${label} ${quantity} ${name} ${total===null?'unavailable':'for '+total+' coin'}"><span>${label} ${quantity} · </span>${text}</button>`;
  };
  const result=localProfit===null?'Need '+(quantity-owned)+' more':'<span>Local profit </span>'+gain(localProfit);
  const local=owned?`${result} <small>Avg. cost ${coins(average)}</small>`:'—';
  return `<div class="trade-row">
    <div class="good-name"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${marks[good]}"/></svg>
      <div><strong>${name}</strong><small>${stock===null?'Sell only':stock+' in stock'} · ${owned} owned</small></div>
    </div>
    <div class="td-route"><span aria-hidden="true">→ </span>${buyer}<small>${coins(resale)}${margin===null?'':' · '+gain(margin)}</small></div>
    ${action('buy',buy,q.canBuy)}${action('sell',sell,q.canSell)}
    <div class="td-local" ${owned?'':'data-empty'}>${local}</div>
  </div>`;
}

export function tradeDesk(state,merchant,quantity){
  const options=[1,5,10].map(n=>`<option value="${n}" ${quantity===n?'selected':''}>${n}</option>`).join('');
  const rows=tradeQuotes(state,merchant,quantity);
  return `<section class="trade-desk" aria-label="Trade goods">
    <div class="trade-head">
      <span><b class="trade-balance">◈ ${state.coins.toLocaleString()}</b> coin · ${cargoUsed(state)}/${state.capacity} carried</span>
      <label>Quantity <select id="trade-qty" aria-label="Trade quantity">${options}</select></label>
    </div>
    <div class="trade-row trade-labels"><span>Goods</span><span>Best resale</span><span>Buy ${quantity}</span><span>Sell ${quantity}</span><span>Local profit</span></div>
    ${rows.map(q=>row(q,quantity)).join('')}
    <p class="td-note">Resale shows the best offer elsewhere and your profit if you buy here, before travel costs. ${rows.some(q=>q.owned)?'Local profit and sell-only goods use your average cost.':''}</p>
  </section>`;
}
