const assert=require('node:assert/strict')
const G=require('./engine.js')
let z=7823;Math.random=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296)
const combos=[[]]
G.rules.forEach((_,i)=>{combos.push([i]);for(let j=0;j<i;j++)combos.push([j,i])})
const ids=G.range(64)
let count=0,peaks={},ec={},failures=[]
function check(g){assert.deepEqual([...g.deck,...g.discard,...g.people.flatMap(p=>p.hand)].sort((a,b)=>a-b),ids)}
for(const n of [2,3,4,5,6]){
 const steps=[]
 for(const laws of combos)for(let mode=0;mode<3;mode++)for(let k=0;k<25;k++){
   const g=G.start({...G.defaults(),n,mode,laws,cap:G.rand(6)})
   let turn=0
   while(g.winner<0&&turn++<300){
     const old=g.turn, proposal=G.bot(G.view(g))
     if(g.offer)assert.ok(g.offer.choices.includes(proposal.first))
     if(proposal.type==='play'&&!g.offer)assert.ok(G.legal(g).includes(proposal.first))
     const ev=G.action(g,proposal)
     if(k===0)check(g)
     ec[ev.type]=(ec[ev.type]||0)+1
     if(ev.type==='check')ec[ev.ok?'correct':'incorrect']=(ec[ev.ok?'correct':'incorrect']||0)+1
     if(proposal.second!=null)assert(g.people[old].hand.length)
     if(g.lock&&G.law(g,0))assert(g.cost<=2)
     assert(g.pool>=0&&g.people.every(p=>p.credit>=0))
   }
   check(g)
   if(g.winner<0)failures.push([n,mode,laws])
   else assert.equal(g.people[g.winner].hand.length,0)
   count++;steps.push(g.step)
 }
 steps.sort((a,b)=>a-b)
 console.log(n+' seats: median',steps[600], '95%',steps[1140],'max',steps.at(-1))
}
console.log(count,'matches',ec,failures);assert(!failures.length)
