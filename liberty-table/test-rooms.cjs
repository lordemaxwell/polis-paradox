'use strict'
const assert=require('node:assert/strict')
const G=require('./engine.js')
const {dispatch,rooms,clean}=require('./rooms.cjs')
const priv=x=>({key:x.key,code:x.code})
const send=(s,op,data={})=>JSON.parse(JSON.stringify(dispatch({...priv(s),op,...data})))
const open=(n,laws=[])=>{
 const h=dispatch({op:'make',n,laws,cap:0,mode:0})
 const seats=[h,...G.range(n-1).map(j=>dispatch({op:'enter',code:h.code,cap:j+1}))]
 const rev=send(h,'sync').rev
 assert.throws(()=>send(seats[1],'start',{rev}))
 send(h,'start',{rev})
 return seats
}
const a=open(6,[2,4]),b=open(2,[0]),r=rooms.get(a[0].code)
const turn=(action)=>{
 const g=r.game
 return send(a[g.offer?.to??g.turn],'play',{move:r.move,action})
}
function privacy(){
 for(const s of a){
  const d=send(s,'sync')
  assert(!d.game.deck&&!d.key)
  d.game.people.forEach((p,i)=>{assert.equal(i===d.me,Boolean(p.hand));assert(!('key' in d.seats[i]))})
  if(d.game.challenge)assert(!('lied' in d.game.challenge))
  if(d.game.offer)assert.equal(!!d.game.offer.choices,d.me===d.game.offer.to)
 }
}
privacy()
assert.throws(()=>dispatch({op:'sync',code:b[0].code,key:a[0].key}))
assert.throws(()=>dispatch({op:'enter',code:r.code,cap:1}))
const first=r.game.turn
const badActor=a[(first+1)%6],firstAction={move:r.move,action:{type:'play',first:r.game.people[first].hand[0],by:'c'}}
assert.throws(()=>send(badActor,'play',firstAction))
send(a[first],'play',firstAction)
assert.throws(()=>send(a[first],'play',firstAction))
turn({type:'pass'});privacy()
turn({type:'check'})
const g=r.game,h=g.people[g.turn].hand
h.push(...g.deck.splice(-(9-h.length)))
turn({type:'ask',to:(g.turn+1)%6})
privacy();turn({type:'play',first:g.offer.choices[0],by:'s'})
assert.equal(send(b[0],'sync').game.step,0)
for(let n=0;g.winner===-1&&n<250;n++)turn(G.bot(G.view(g)))
assert.equal(r.state,'end')
send(a[4],'propose',{round:1,law:0,drop:2})
for(const s of a.slice(0,3))send(s,'vote',{round:1,yes:true})
assert(!send(a[3],'sync').proposal.votes)
assert.throws(()=>send(a[1],'vote',{round:1,yes:false}))
for(const s of a.slice(3))send(s,'vote',{round:1,yes:false})
assert.equal(r.book[0].pass,false)
send(a[0],'again',{round:1})
assert.throws(()=>send(a[0],'again',{round:1}))
r.seats[0].seen-=31000;clean()
assert.equal(r.host,1)
send(a[0],'sync');assert(!r.seats[0].away)
assert.throws(()=>send(a[1],'replace',{i:0,rev:r.rev}))
r.seats[0].seen-=31000;clean()
send(a[1],'replace',{i:0,rev:r.rev})
assert.throws(()=>send(a[0],'sync'))
for(const s of a.slice(1))send(s,'leave')
for(const s of b)send(s,'leave')
assert.equal(rooms.size,0)
console.log('Two independent rooms, six seats, private hand, challenge and delegation, stale turns, vote tie, reconnect, seat release and teardown passed.')
