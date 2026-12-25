'use strict'
const {randomInt,randomBytes}=require('node:crypto')
const {rooms,makeRoom,enterRoom,need,stateFor,fillAndDeal,tickAI,touch,depart}=require('./rooms.cjs')
const {tableSummary}=require('./public-table.js')
const courses=new Map()
function tables(c){
 return [...rooms.values()].filter(r=>r.course===c).sort((a,b)=>a.num-b.num)
}
function close(c){
 courses.delete(c.id)
 for(const r of tables(c)){
  rooms.delete(r.code);clearTimeout(r.timer);touch(r)
 }
}
function board(c){
 return {id:c.id,n:c.n,paused:c.paused,tables:tables(c).map(tableSummary)}
}
function student(d,c){
 const all=tables(c)
 if(d.op==='class-list')return {id:c.id,n:c.n,paused:c.paused,tables:all.map(r=>({
  num:r.num,friends:r.friends,phase:r.state,size:r.seats.length
 }))}
 need(typeof d.device==='string'&&/^[0-9a-f]{40}$/.test(d.device))
 // A lost reply, refresh or a second scan must not claim another seat.
 for(const r of all){
  const s=r.seats.find(s=>!s.bot&&s.device===d.device)
  if(s){s.seen=Date.now();if(s.away){s.away=false;touch(r);tickAI(r)}return {...stateFor(r,s),key:s.key}}
 }
 need(!c.paused,'课堂讨论中，等老师继续后再入座。')
 need(['auto','friends','pick'].includes(d.choice))
 const free=r=>r.state==='wait'&&r.seats.length<c.n
 let r
 if(d.choice==='pick'){
  r=all.find(t=>t.num===d.num)
  need(r&&free(r),'这桌已满或已开始，换一桌试试。')
 }else if(d.choice==='auto'){
  r=all.filter(t=>free(t)&&!t.friends).sort((a,b)=>b.seats.length-a.seats.length)[0]
 }
 if(r)return enterRoom(r,d.cap,d.device)
 need(all.length<40,'本课堂最多同时开 40 桌。')
 r=makeRoom({n:c.n,mode:0,cap:Number.isInteger(d.cap)?d.cap:0,laws:[]})
 r.course=c;r.friends=d.choice==='friends';r.num=++c.last
 r.seats[0].device=d.device
 return {...stateFor(r,r.seats[0]),key:r.seats[0].key}
}
function handle(d){
 if(d.op==='class-open'){
  need(courses.size<50,'当前课堂太多，请稍后再试。')
  need(Number.isInteger(d.n)&&d.n>=2&&d.n<=6)
  let id
  do{id=String(randomInt(10000,100000))}while(courses.has(id))
  const c={id,owner:randomBytes(24).toString('hex'),n:d.n,paused:false,last:0,seen:Date.now()}
  courses.set(id,c);return {...board(c),owner:c.owner}
 }
 const c=courses.get(d.id)
 need(c,'这堂课已经结束或课堂号不正确。','gone')
 if(d.op==='class-list'||d.op==='class-join')return student(d,c)
 need(d.owner===c.owner,'请用创建课堂的浏览器打开教师大屏。','unauthorized')
 c.seen=Date.now()
 if(d.op==='class-board')return board(c)
 if(d.op==='class-close'){close(c);return {closed:true}}
 if(d.op==='class-deal'){
  need(!c.paused,'请先继续上课。')
  const targets=tables(c).filter(r=>r.state==='wait'&&(!d.num||r.num===d.num))
  need(targets.length>0,'还没有等待发牌的桌。')
  for(const r of targets){
   for(let i=r.seats.length-1;i>=0;i--)if(r.seats[i].away)depart(r,i)
   if(r.seats.length)fillAndDeal(r)
  }
 }else if(d.op==='class-pause'){
  need(typeof d.pause==='boolean')
  if(c.paused!==d.pause){
   c.paused=d.pause
   if(c.paused)c.since=Date.now()
   for(const r of tables(c)){
    if(!c.paused&&r.proposal)r.proposal.until+=Date.now()-c.since
    touch(r);tickAI(r)
   }
  }
 }else need(false)
 return board(c)
}
setInterval(()=>{
 for(const c of courses.values()){
  const recent=Math.max(c.seen,...tables(c).map(r=>r.updated))
  if(Date.now()-recent>3*60*60*1000)close(c)
 }
},60000).unref()
module.exports={handle}
