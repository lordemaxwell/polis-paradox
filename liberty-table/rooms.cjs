'use strict'
const G=require('./engine.js')
const {randomInt,randomBytes}=require('node:crypto')
const rooms=new Map()
const maxAge=3*60*60*1000
const isIndex=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
const validRule=i=>isIndex(i,G.rules.length)
class Notice extends Error {constructor(message,code){super(message);this.code=code||'notice'}}
function need(test,message='这个操作暂时不能用。',code){if(!test)throw new Notice(message,code)}
function member(cap){
 return {cap,key:randomBytes(24).toString('hex'),seen:Date.now(),away:false,bot:false}
}
function makeRoom(d){
 need(rooms.size<150,'牌桌都满了，请稍后再试。')
 need(isIndex(d.n,7)&&d.n>=2&&isIndex(d.mode,3)&&isIndex(d.cap,6))
 need(Array.isArray(d.laws)&&d.laws.length<=2&&d.laws.every(validRule)&&new Set(d.laws).size===d.laws.length)
 let code
 do{code=String(randomInt(100000,1000000))}while(rooms.has(code))
 const config={...G.defaults(),n:d.n,mode:d.mode,laws:d.laws,cap:d.cap}
 const r={config,code,host:0,seats:[member(d.cap)],state:'wait',rev:0,move:0,
  game:null,proposal:null,book:[],changed:false,updated:Date.now(),watch:new Set(),timer:null}
 rooms.set(code,r)
 return r
}
function actorOf(g){return g.offer?.to??g.turn}
function touch(r){
 r.rev++;r.updated=Date.now()
 for(const f of [...r.watch])f()
}
function getRoom(code){
 const r=rooms.get(code)
 need(r,'没找到这桌牌。请检查房间号，或重新扫码。','gone')
 return r
}
function rollHost(r){
 const j=r.seats.findIndex(s=>!s.bot&&!s.away)
 if(j>=0&&(!r.seats[r.host]||r.seats[r.host].bot||r.seats[r.host].away))r.host=j
}
function verify(d){
 const r=getRoom(d.code)
 const i=r.seats.findIndex(s=>!s.bot&&s.key===d.key)
 need(i>=0,'这个座位已经释放，请重新入座。','gone')
 const s=r.seats[i];s.seen=Date.now()
 if(s.away){s.away=false;rollHost(r);touch(r);tickAI(r)}
 return {r,i,s}
}
function stateFor(r,s){
 const i=r.seats.indexOf(s)
 if(i<0||s.bot||!rooms.has(r.code))return {error:'这个座位已释放。',kind:'gone'}
 const g=r.game,proposal=r.proposal
 const b={code:r.code,me:i,host:r.host,rev:r.rev,move:r.move,phase:r.state,config:r.config,
  seats:r.seats.map(({cap,bot,away})=>({cap,bot,away})),changed:r.changed,book:r.book.slice(-40)}
 if(r.course)b.classroom={id:r.course.id,num:r.num,friends:r.friends,paused:r.course.paused}
 if(proposal){
  const {votes,...rest}=proposal
  b.proposal={...rest,voted:votes[i]!=null,done:votes.filter(x=>x!=null).length,total:r.seats.filter(x=>!x.bot).length}
 }
 if(g){
  // 只组装可公开的字段。牌堆、其他人的手牌和质疑真相从不离开服务端。
  const {round,turn,lock,cost,pool,step,starter,winner,challenge,offer}=g
  b.game={round,turn,lock,cost,pool,step,starter,winner,cfg:g.cfg,n:g.n,
   log:g.log,discard:g.discard.slice(-2),challenge:challenge?{i:challenge.i}:null,
   offer:offer?{to:offer.to,...(offer.to===i?{choices:offer.choices}:{})}:null,
   people:g.people.map((p,j)=>({bot:p.bot,role:p.role,credit:p.credit,used:p.used,pair:p.pair,
    count:p.hand.length,...(j===i?{hand:p.hand,help:p.help}:{}),...(winner>=0?{stats:p.stats}:{})}))}
 }
 return b
}
function waitFor(d,res,send){
 const {r,s}=verify(d)
 if(d.rev!==r.rev)return send(stateFor(r,s))
 need(r.watch.size<24,'连接过多，请关闭重复的牌桌。')
 function release(){clearTimeout(timer);r.watch.delete(finish);res.off('close',release)}
 function finish(){release();send(r.rev===d.rev?{same:true}:stateFor(r,s))}
 const timer=setTimeout(finish,11500)
 r.watch.add(finish);res.on('close',release)
}
function tickAI(r){
 clearTimeout(r.timer)
 if(r.course?.paused||r.state!=='game'||!r.seats.some(s=>!s.bot&&!s.away))return
 const g=r.game,a=actorOf(g)
 if(!g.people[a].bot)return
 r.timer=setTimeout(()=>{
  if(!rooms.has(r.code)||r.state!=='game'||!g.people[actorOf(g)].bot)return
  const v=G.view(g);v.style=r.seats[actorOf(g)].cap
  advance(r,G.bot(v))
 },g.challenge?690:1080)
}
function advance(r,a){
 const g=r.game
 try{G.action(g,a)}catch{throw new Notice('这手牌已经变了，请按桌面提示再选一次。')}
 if(g.winner>=0)r.state='end'
 r.move++;touch(r);tickAI(r)
}
function start(r){
 const c=r.config
 c.humans=r.seats.filter(s=>!s.bot).length
 r.game=G.start(c,(r.game?.round||0)+1,r.game)
 r.game.people.forEach((p,j)=>p.bot=r.seats[j].bot)
 r.changed=false;r.move++;r.state='game'
 touch(r);tickAI(r)
}
function finishVotes(r,timeout=false){
 const p=r.proposal
 if(!p)return
 const voters=r.seats.map((s,j)=>s.bot?-1:j).filter(j=>j>=0)
 if(!timeout&&voters.some(j=>p.votes[j]==null))return
 const count=voters.filter(j=>p.votes[j]===true).length
 p.pass=count>voters.length/2
 p.timedOut=timeout
 if(p.pass){
  const c=r.config
  c.laws=c.laws.filter(j=>j!==p.key&&j!==p.drop)
  if(!p.remove)c.laws.push(p.key)
 }
 r.book.push(p);r.changed=true;r.state='end';r.proposal=null
}
function depart(r,j){
 const s=r.seats[j]
 if(r.state==='wait'){
  r.seats.splice(j,1)
  if(j<r.host)r.host--
  else if(r.host===j)r.host=0
 }else{
  s.bot=true;s.away=false;s.key=null;r.game.people[j].bot=true
  r.config.humans=r.seats.filter(x=>!x.bot).length
  if(r.proposal){r.proposal.votes[j]=null;finishVotes(r)}
 }
 if(!r.seats.some(x=>!x.bot)){rooms.delete(r.code);clearTimeout(r.timer)}
 else {rollHost(r);tickAI(r)}
 touch(r)
}
function fillAndDeal(r){
 const hats=G.range(6).filter(j=>!r.seats.some(x=>x.cap===j))
 while(r.seats.length<r.config.n)r.seats.push({cap:hats.shift(),bot:true,away:false})
 start(r)
}
function enterRoom(r,cap,device){
 need(r.state==='wait','这桌已经开局，请换张桌。')
 need(r.seats.length<r.config.n,'这桌已经坐满了。')
 const available=G.range(6).filter(k=>!r.seats.some(s=>s.cap===k))
 const s=member(available.includes(cap)?cap:available[0])
 if(device)s.device=device
 r.seats.push(s);rollHost(r);touch(r)
 return {...stateFor(r,s),key:s.key}
}
function dispatch(d){
 const t=d.op
 if(t==='make'){
  const r=makeRoom(d),s=r.seats[0]
  return {...stateFor(r,s),key:s.key}
 }
 if(t==='enter'){
  const r=getRoom(d.code)
  need(!r.course,'请扫老师大屏上的课堂码入座。')
  return enterRoom(r,d.cap)
 }
 const {r,i,s}=verify(d)
 const host=()=>need(i===r.host,'请让房主操作。')
 const notStarted=()=>need(r.state==='wait','牌桌已经开始。')
 const ended=()=>need(r.state==='end'&&d.round===r.game.round,'本局状态已经更新。')
 if(t==='sync')return stateFor(r,s)
 if(t==='leave'){depart(r,i);return {left:true}}
 if(r.course?.paused&&t!=='hat')throw new Notice('老师暂停了牌局，请稍候。')
 if(t==='hat'){
  notStarted();need(isIndex(d.cap,6)&&!r.seats.some(x=>x!==s&&x.cap===d.cap),'这顶帽子已有人选了。')
  s.cap=d.cap;touch(r)
 }else if(t==='start'){
  need(!r.course,'请等老师统一发牌。')
  host();notStarted()
  need(d.rev===r.rev,'入座情况刚刚有变化，请确认人数。')
  need(!r.seats.some(x=>x.away),'有同学掉线了，请等他回来或释放座位。')
  fillAndDeal(r)
 }else if(t==='replace'){
  host();need(d.rev===r.rev&&isIndex(d.i,r.seats.length)&&r.seats[d.i].away,'这位玩家已重新连接。')
  depart(r,d.i)
 }else if(t==='play'){
  const a=d.action
  need(r.state==='game'&&r.move===d.move&&actorOf(r.game)===i,'还没轮到你，或者已经出过牌了。')
  need(a&&['play','draw','pass','ask','check','accept'].includes(a.type))
  if(a.type==='ask')need(isIndex(a.to,r.game.n))
  if(a.type==='play')need(isIndex(a.first,64)&&(a.second==null||isIndex(a.second,64))&&
    (a.by==null||a.by==='s'||a.by==='c'||a.by==='both'))
  advance(r,{type:a.type,first:a.first,second:a.second,by:a.by,to:a.to})
 }else if(t==='again'){
  host();ended();start(r)
 }else if(t==='mode'){
  host();ended();need(isIndex(d.mode,3));r.config.mode=d.mode;touch(r)
 }else if(t==='propose'){
  ended();need(!r.changed&&validRule(d.law),'这局已改过一次规矩。')
  const laws=r.config.laws,remove=laws.includes(d.law),drop=(!remove&&laws.length===2)?d.drop:-1
  need(remove||laws.length<2||laws.includes(drop))
  const desc=(remove?'废除':'加入')+'「'+G.rules[d.law][0]+'」'+(drop>=0?'并撤下「'+G.rules[drop][0]+'」':'')
  r.proposal={desc,key:d.law,remove,drop,round:r.game.round,sponsor:i,votes:r.seats.map(()=>null),until:Date.now()+60000}
  r.state='vote';touch(r)
 }else if(t==='vote'){
  need(r.state==='vote'&&r.proposal.round===d.round&&r.proposal.votes[i]==null&&typeof d.yes==='boolean','这次投票已经结束。')
  r.proposal.votes[i]=d.yes;finishVotes(r);touch(r)
 }else throw new Notice('没有这项操作。')
 return stateFor(r,s)
}
function clean(){
 const now=Date.now()
 for(const r of rooms.values()){
  if(now-r.updated>maxAge){
   rooms.delete(r.code);clearTimeout(r.timer);touch(r);continue
  }
  let change=false
  for(const s of r.seats)if(!s.bot&&!s.away&&now-s.seen>30000){s.away=true;change=true}
  if(!r.course?.paused&&r.proposal&&r.proposal.until<now){finishVotes(r,true);change=true}
  if(change){rollHost(r);touch(r);tickAI(r)}
 }
}
const cleaner=setInterval(clean,2000);cleaner.unref()
module.exports={dispatch,waitFor,Notice,rooms,clean,makeRoom,enterRoom,need,stateFor,fillAndDeal,tickAI,touch,depart}
