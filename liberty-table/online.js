/* 每台设备只持有自己的座位凭证。客户端请求动作，出牌、发牌、AI、投票统一由房间判定。 */
const Net=(()=>{
 const api={room:null,creating:false,init,click,send,menu,results,confirmRule,request,message,connect}
 let leaving=false
 const local=localTable,prefix='voluntary-seat-'
 let auth=null,cycle=0,busy=false,waiter=null,failures=0,pickHat=0,lastCode=''
 const isHost=()=>api.room.host===api.room.me
 const waiting=()=>api.room?.phase==='wait'
 const remember=(k,v)=>{try{if(v)localStorage.setItem(prefix+k,v);else localStorage.removeItem(prefix+k)}catch{}}
 function known(k){try{return localStorage.getItem(prefix+k)}catch{return null}}
 function message(t){
  const el=$('sheet').open?$('roomMessage'):$('connection')
  el.hidden=!t;el.textContent=t
 }
 function resetMessage(){$('roomMessage').hidden=true;$('connection').hidden=true}
 function connected(){if(failures){resetMessage();failures=0}}
 function failure(){failures++;message('连接暂时中断，正在重连…')}
 function urlCode(code){history.replaceState(null,'',location.pathname+(code?'?room='+code:''));shareRoute()}
 async function request(data,timeout=11000,ctl=new AbortController()){
  const timer=setTimeout(()=>ctl.abort(),timeout)
  try{
   const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:ctl.signal,cache:'no-store'})
   if(!res.ok)throw Error('连接失败')
   return await res.json()
  }finally{clearTimeout(timer)}
 }
 function stop(){
  leaving=false;$('classPause').hidden=true
  cycle++;waiter?.abort();auth=null;api.room=null;busy=false;failures=0;votesLog=[]
  resetMessage();dismiss();urlCode('');conf=G.defaults();lobby()
 }
 function notice(data){
  if(leaving)return
  if(data.kind==='gone'){
   const code=auth?.code
   const cls=api.room?.classroom
   if(code)remember(code,null)
   stop()
   if(cls){sheet('已离开这张牌桌','<p>课堂已经结束，或座位已交给 AI。</p>',hand('回到首页','close','gold'));return}
   joinSheet(code||'')
  }
  message(data.error)
 }
 async function listen(id){
  while(auth&&cycle===id){
   const c=waiter=new AbortController()
   try{
    const d=await request({...auth,op:'wait',rev:api.room?.rev??-1},19000,c)
    if(id!==cycle)return
    if(d.error){notice(d);await doze(1200);continue}
    connected()
    if(!d.same)update(d)
   }catch(e){
    if(id!==cycle)return
    if(!c.signal.aborted||!navigator.onLine)failure()
    await doze(Math.min(4200,650*(failures+1)))
   }
  }
 }
 async function connect(op,args){
  if(busy||auth)return
  const id=++cycle
  resetMessage();busy=true
  try{
   const d=await request({op,...args})
   if(id!==cycle)return
   if(d.error){
    if(op==='class-join'){Classroom.joinError(d.error);return}
    if(d.kind==='gone'&&args.key){remember(args.code,null);joinSheet(args.code)}
    message(d.error);return
   }
   auth={code:d.code,key:d.key||args.key}
   if(op==='class-join')Classroom.joined()
   remember(d.code,auth.key);urlCode(d.code)
   update(d);listen(id)
  }catch(e){if(op==='class-join')Classroom.joinError('连接中断，重试可以找回原来的座位。');else message('没连上牌桌。请检查网络后重试。')}
  finally{busy=false}
 }
 async function send(op,args={}){
  if(busy||!auth)return
  const id=cycle,r=api.room
  if(op==='leave')leaving=true
  busy=true;resetMessage()
  try{
   const data=await request({...auth,op,move:r.move,rev:r.rev,round:game?.round,...args})
   if(id!==cycle)return
   if(data.error){leaving=false;notice(data);return}
   if(op==='leave'){remember(auth.code,null);stop();if(args.change&&r.classroom)Classroom.join(r.classroom.id);return}
   connected();update(data)
  }catch(e){
   if(id===cycle){leaving=false;failure();waiter?.abort();sync()}
  }finally{busy=false}
 }
 async function sync(){
  if(!auth)return
  const id=cycle
  try{
   const d=await request({...auth,op:'sync'})
   if(id!==cycle)return
   if(d.error)return notice(d)
   connected();update(d)
  }catch{if(id===cycle)failure()}
 }
 function update(d){
  const old=api.room
  if(old&&d.rev<=old.rev)return
  const first=!old||old.game?.round!==d.game?.round
  const different=first||d.move!==old?.move
  const hadTurn=mine()
  api.room=d;conf=d.config;personAt=d.me;votesLog=d.book;lawChanged=d.changed
  $('classPause').hidden=!d.classroom?.paused||d.phase!=='game'
  if(d.phase==='wait'){roomSheet();return}
  const before=game
  game=d.game
  // 其他人的牌数只用于画牌背，填充项没有牌面。
  game.people.forEach(p=>{if(!p.hand)p.hand=Array(p.count).fill(null)})
  if(before&&!first&&before.people[personAt]){
   const prev=before.people[personAt].hand,h=game.people[personAt].hand
   game.people[personAt].hand=[...prev.filter(c=>h.includes(c)),...h.filter(c=>!prev.includes(c))]
  }
  if(first){
   version++;pendingEnd=false;clearTimeout(delay);dismiss();resetPick()
   $('stage').classList.remove('intro','dealing','entering');$('fx').replaceChildren()
   sorting=0;publicNote='';SFX.sort()
  }
  if(different){
   if(drag){drag.ghost?.remove();drag=null}
   resetPick()
  }
  phase=d.phase==='game'?'game':'end'
  const ev=game.log.at(-1),newEvent=!first&&ev&&before&&game.log.length>before.log.length
  if(newEvent)publicNote=logWord(ev)
  header();render()
  if(d.classroom?.paused&&d.phase!=='game'){
   sheet('先聊一聊','<p class="quote">老师暂停了牌局</p><p class="sceneText">恢复后可以继续。</p>','',()=>{},true);return
  }
  if(newEvent){
   if(ev.type==='play'){
    ev.cards.forEach((x,k)=>{
     fly(face(x),pos(ev.who),board(),307,.81,92*k)
     setTimeout(()=>SFX.play(k>0),92*k)
    })
    if(ev.left===1)setTimeout(()=>SFX.lastCard(),210)
   }else if(ev.type==='draw'||ev.type==='check'){
    if(ev.type==='check')SFX.challenge(ev.ok)
    const count=Math.min(ev.num,5)
    for(let j=0;j<count;j++){
     fly(back(),deckPoint(),pos(ev.to??ev.who),265,.72,j*65)
     setTimeout(()=>SFX.draw(j,ev.num),j*65)
    }
   }else SFX.pass(ev.after)
  }
  if(phase==='game'){
   if(mine()&&(first||!hadTurn)){
    SFX.turn()
    try{if(navigator.userActivation?.hasBeenActive)navigator.vibrate?.(50)}catch{}
   }
   if($('sheet').open&&$('content').querySelector('.netMenu'))menu()
   return
  }
  if(d.phase==='vote'){voteSheet();return}
  if(old?.phase==='game')SFX.win(game.winner===personAt)
  results()
 }
 function init(){
  if(local)return
  const c=new URLSearchParams(location.search).get('room')
  if(c&&/^\d{6}$/.test(c)){
   const key=known(c)
   if(key){joinSheet(c);message('正在回到牌桌…');connect('sync',{code:c,key})}
   else joinSheet(c)
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&auth)sync()})
  window.addEventListener('online',sync)
  window.addEventListener('pageshow',e=>{if(e.persisted&&auth)sync()})
  window.addEventListener('offline',()=>{if(auth)failure()})
 }
 function hats(cap,occupied=[]){
  return '<div class="hats">'+cast.map(([name,_,color],j)=>'<button data-act="net-cap-'+j+'" aria-pressed="'+(j===cap)+'" '+(occupied.includes(j)?'disabled':'')+' style="color:'+color+'"><canvas data-hat="'+j+'"></canvas>'+name+'</button>').join('')+'</div>'
 }
 function paint(){
  for(const el of document.querySelectorAll('[data-hat]')){
   const i=Number(el.dataset.hat);person(el,i,cast[i][1],'happy','front')
  }
 }
 function joinSheet(code=''){
  lastCode=code
  sheet('去赴约','<p class="sceneText">输入同学分享的六位房间号</p>'+
   '<input id="roomNumber" inputmode="numeric" autocomplete="off" aria-label="房间号" placeholder="------" maxlength="6" value="'+code+'">'+
   '<h3>挑顶帽子</h3>'+hats(pickHat)+'<p class="sub">若帽子已被选走，入座后还可以换。</p>',hand('入座','net-enter','gold'),()=>{dismiss();urlCode('')})
  paint()
  const el=$('roomNumber')
  el.oninput=()=>{el.value=el.value.replace(/\D/g,'');lastCode=el.value}
  el.onkeydown=e=>{if(e.key==='Enter')click('enter')}
 }
 function invitation(){
  const r=api.room
  return '<div class="invite"><img alt="扫码加入房间" src="/qr.svg?room='+r.code+'"><div><div class="tableId">房间号 <b>'+r.code+'</b></div><p>扫一扫，坐下来。</p>'+opt('复制邀请链接','net-copy')+'</div></div>'
 }
 function seatsLine(){
  const r=api.room
  return '<div class="places">'+G.range(conf.n).map(i=>{
   const s=r.seats[i]
   if(!s)return '<div class="vacant"><i>＋</i>空位</div>'
   const cap=s.cap,txt=s.away?'离线':s.bot?'AI':(i===r.host?'房主':'')+(i===r.me?' · 我':'')
   return '<div style="color:'+cast[cap][2]+'"><canvas data-hat="'+cap+'"></canvas><b>'+cast[cap][0]+'</b><small>'+txt.replace(/^ · /,'')+'</small></div>'
  }).join('')+'</div>'
 }
 function away(){
  if(!isHost())return ''
  return api.room.seats.map((s,i)=>s.away?opt((waiting()?'释放':'AI 接替')+cast[s.cap][0]+'的座位','net-replace-'+i):'').join('')
 }
 function roomSheet(){
  const r=api.room,n=conf.n-r.seats.length
  if(r.classroom){
   const c=r.classroom
   sheet('第 '+c.num+' 桌 · '+(c.friends?'同伴桌':'自动分桌'),'<p class="sceneText">课堂 '+c.id+'　·　已入座 '+r.seats.length+' / '+conf.n+'</p>'+
    seatsLine()+'<h3>我的帽子</h3>'+hats(r.seats[r.me].cap,r.seats.filter((s,i)=>i!==r.me).map(s=>s.cap))+
    '<p class="sceneText">'+(c.paused?'老师暂停了牌局。':c.friends&&n?'让同学扫大屏，选「第 '+c.num+' 桌」。':'已入座，等老师发牌。')+'</p>'+
    '<p class="sub sceneText">老师统一发牌，空位由 AI 补齐。</p>',
    hand('离开','net-leave')+hand('换一桌','net-change','mint',''+(c.paused?'disabled':'')),()=>{},true)
   paint();return
  }
  sheet('等大家入座',invitation()+
   '<div class="netRow"><b>'+r.seats.length+' / '+conf.n+' 已入座</b><span>'+roles[conf.mode]+' · '+(conf.laws.map(i=>G.rules[i][0]).join('、')||'基础桌规')+'</span></div>'+
   seatsLine()+away()+'<h3>我的帽子</h3>'+hats(r.seats[r.me].cap,r.seats.filter((s,i)=>i!==r.me).map(s=>s.cap))+
   '<p class="sub sceneText">'+(isHost()?(n?'现在开始，余下 '+n+' 席由 AI 补上。':'人齐了，随时可以发牌。'):'等房主发牌，大家会同时进入牌桌。')+'</p>',
   hand('离开','net-leave')+(isHost()?hand('开始发牌','net-start','gold'):''),()=>{},true)
  paint()
 }
 function menu(){
  const r=api.room
  sheet('房间 '+r.code,'<div class="netMenu">'+seatsLine()+away()+'</div><p class="sub">每台设备只显示自己的手牌。查看记录时对局会继续，刷新本页可以回到自己的座位。</p>'+
   '<div class="opts">'+opt('怎么玩','help')+opt('牌局记录','records')+opt('桌规簿','book')+'</div>',
   hand('回到牌桌','close','gold')+hand('离开牌桌','net-exit'))
  paint()
 }
 function results(){
  const r=api.room,i=game.winner,v=r.book.at(-1)
  const verdict=v?.round===game.round?'<div class="netVerdict"><b>'+v.desc+' · '+(v.pass?'通过':'未通过')+'</b><div class="votes">'+voteText(v)+'</div>'+(v.timedOut?'未投票者弃权。':'')+'</div>':''
  const next=roles[conf.mode]+(conf.mode?'，身份轮换':'')
  sheet('第 '+game.round+' 局 · 收牌','<div class="medal"><canvas id="winner"></canvas><h3 class="highlight">'+who(i)+'赢了！</h3></div>'+verdict+
   highlights().map(t=>'<blockquote>'+t+'</blockquote>').join('')+
   '<div class="field"><h3>下一局</h3>'+(isHost()?opt(next+' ›','mode'):next)+'<span class="sub">'+(conf.laws.map(j=>G.rules[j][0]).join(' · ')||'基础桌规')+'</span></div>'+
   '<div class="opts">'+opt('本局记录','records')+opt('桌规簿','book')+opt('聊聊自由','ending-0')+opt('离开','net-exit')+'</div>'+away()+
   (isHost()?'':'<p class="sub sceneText">等房主开下一局，也可以先提议改规矩。</p>'),
   (isHost()?hand('再来一局','net-again','gold'):'')+(!r.changed?hand('改改规矩','council','mint'):''),()=>{},true)
  person($('winner'),i,cast[avatar(i)][1],'happy','front')
 }
 function confirmRule(p){
  sheet(p.desc,'<p>'+G.rules[p.key][1]+'</p><p class="sub">全桌真人各投一票，赞成票超过半数才生效。每局只表决一次。</p>',hand('再看看','council')+hand('发起投票','net-propose','gold'),council)
 }
 function voteSheet(){
  const p=api.room.proposal
  sheet(who(p.sponsor)+'提议改规矩','<p class="quote">'+p.desc+'</p><p>'+G.rules[p.key][1]+'</p><p class="sceneText">'+(p.voted?'已投票，等其他人。':'在自己的手机上投票。')+' 已投 '+p.done+' / '+p.total+'</p><p class="sub">全部投完后一起揭晓。60 秒后未投票视作弃权，超过全体真人半数赞成才通过。</p>',
   p.voted?'':hand('赞成','net-yes','mint')+hand('反对','net-no','pink'),()=>{},true)
 }
 async function copy(){
  const link=(api.room.lan||location.origin)+'/?room='+api.room.code
  try{await navigator.clipboard.writeText(link);message('已复制邀请链接。')}catch{
   const el=document.createElement('input');el.value=link;el.readOnly=true;el.className='copyLink'
   $('content').querySelector('.invite').after(el);el.select()
   try{if(document.execCommand('copy')){el.remove();message('已复制邀请链接。')}}catch{}
  }
 }
 function click(a){
  if(a==='create'||a==='join'){
   if(local){
    sheet('和同学一起玩','<p>收到同学的邀请链接，直接用手机打开即可。</p><p>要在这台电脑上组桌，请先在合集项目文件夹中双击「启动合集联机.cmd」。看到公网连接已建立后，点下方按钮。</p>',hand('打开联机版','net-open-'+a,'gold'));return
   }
   return a==='create'?setup(true,true):joinSheet()
  }
  if(a.startsWith('open-'))return openService(a.slice(5))
  if(a==='make')return connect('make',{n:draft.n,mode:draft.mode,cap:draft.cap,laws:draft.laws})
  if(a==='enter'){
   const code=$('roomNumber').value.trim()
   if(!/^\d{6}$/.test(code))return message('请填写六位数字房间号。')
   const key=known(code)
   return key?connect('sync',{code,key}):connect('enter',{code,cap:pickHat})
  }
  if(a.startsWith('cap-')){
   const cap=+a.slice(4)
   if(api.room)return send('hat',{cap})
   pickHat=cap;joinSheet(lastCode);return
  }
  if(a==='copy')return copy()
  if(a==='change')return send('leave',{change:true})
  if(a==='propose')return send('propose',{law:proposal.key,drop:proposal.drop})
  if(a==='yes'||a==='no')return send('vote',{yes:a==='yes'})
  if(a==='exit')return sheet('离开这桌牌？','<p>离开后座位将交给 AI，其他人可以继续玩。临时断网时直接刷新原页面就能回到牌桌。</p>',hand('留下','net-back','gold')+hand('确认离开','net-leave'),()=>click('back'))
  if(a==='back')return phase==='end'?results():dismiss()
  if(a.startsWith('replace-'))return send('replace',{i:+a.slice(8)})
  if(['start','again','leave'].includes(a))return send(a)
 }
 return api
})()
