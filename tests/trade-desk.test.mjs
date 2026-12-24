import test from 'node:test';
import assert from 'node:assert/strict';
import {freshState,quote,transact,harvest,EVENTS} from '../web/realm/economy.js';
import {TOWNS} from '../web/realm/towns.js';
import {tradeQuotes,tradeDesk} from '../web/realm/trade-desk.js';

const merchant={town:'eldermere',role:'merchant'};
const line=(s,id,n=1)=>tradeQuotes(s,merchant,n).find(r=>r.good===id);

test('resale compares actual total prices at every other market as demand and guild bonuses change',()=>{
  const s=freshState();
  s.guild.posts.push('ironhold');
  s.stock.frostwatch.grain=0;
  for(let day=1;day<=EVENTS.length;day++){
    s.day=day;
    for(const {id} of TOWNS){
      const before=structuredClone(s);
      for(const row of tradeQuotes(s,{...merchant,town:id},5)){
        const other=TOWNS.filter(t=>t.id!==id);
        const buyer=other.find(t=>t.name===row.buyer);
        assert.ok(buyer);
        assert.equal(row.resale,5*Math.max(...other.map(t=>quote(s,t.id,row.good,'sell'))));
        assert.equal(row.resale,5*quote(s,buyer.id,row.good,'sell'));
        assert.equal(row.margin,row.resale-5*quote(s,id,row.good,'buy'));
        assert.equal(row.localProfit,null);
      }
      assert.deepEqual(s,before);
    }
  }
});

test('partial sales of mixed-cost cargo match the profit the ledger actually records',()=>{
  const s=freshState();
  transact(s,'frostwatch','herbs',5,'buy');
  harvest(s,{kind:'herbs',id:'plant-1'});
  const q=line(s,'herbs',5);
  assert.equal(q.buy,null);
  assert.equal(q.canBuy,false);
  assert.equal(q.canSell,true);
  assert.equal(q.average,s.costBasis.herbs/7);
  assert.equal(q.margin,q.resale-s.costBasis.herbs*5/7);
  const deal=transact(s,merchant.town,'herbs',5,'sell');
  assert.equal(deal.total,q.sell);
  assert.equal(s.profit,q.localProfit);
  assert.equal(line(s,'herbs',5).localProfit,null);
  assert.equal(line(s,'herbs',5).margin,null);
  assert.equal(line(s,'herbs',5).canSell,false);
});

test('free harvests, loss-making trades and unavailable stock stay distinct',()=>{
  const s=freshState();
  harvest(s,{kind:'berries',id:'plant-2'});
  assert.equal(line(s,'berries').localProfit,line(s,'berries').sell);
  transact(s,'eldermere','wool',1,'buy');
  assert.ok(line(s,'wool').localProfit<0);
  assert.ok(line(s,'wool').margin<0);
  assert.ok(line(s,'grain',5).canBuy);
  s.stock.eldermere.grain=4;
  assert.equal(line(s,'grain',5).canBuy,false);
  s.stock.eldermere.grain=10;
  s.capacity=5;
  assert.equal(line(s,'grain',5).canBuy,false);
  s.capacity=30;
  s.coins=0;
  assert.equal(line(s,'grain',5).canBuy,false);
  const html=tradeDesk(s,merchant,5);
  assert.match(html,/option value="5" selected/);
  assert.match(html,/data-action="buy" data-good="grain" disabled/);
  assert.match(html,/data-action="sell" data-good="wool" disabled/);
  assert.doesNotMatch(html,/NaN|undefined|Infinity/);
});
