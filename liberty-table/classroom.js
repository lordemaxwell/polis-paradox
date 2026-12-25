const Classroom=(()=>{
 const standalone=localTable
 const valid=x=>/^\d{5}$/.test(x||'')
 const board=$('projector')
 let count=4,teacher=null,session=null,preview=null,selected=0,view='join',joinId='',joinBusy=false
 let timer=0,epoch=0,sending=false,revision=0,signature='',lastEvent='',seenList='',memory={}
 const path=q=>{if(!standalone){history.replaceState(null,'',location.pathname+(q?'?'+q:''));shareRoute()}}
 function remember(k,value){memory[k]=value;try{localStorage.setItem('class-'+k,value)}catch{}}
 function recall(k){try{return localStorage.getItem('class-'+k)||memory[k]}catch{return memory[k]}}
 function device(){
  let v=recall('seat')
  if(!v){v=Array.from(crypto.getRandomValues(new Uint8Array(20)),n=>n.toString(16).padStart(2,'0')).join('');remember('seat',v)}
  return v
 }
 const action=(label,op,cls='',extra='')=>hand(label,'class-'+op,cls,extra)
 const btn=(label,op,cls='',disabled=false)=>'<button class="cb '+cls+'" data-act="class-'+op+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const bigScreen=svg('0 0 36 32','<g stroke-width="2.2"><rect x="4" y="4" width="28" height="19" rx="3" fill="#e5f5ef"/><path d="M18 23V29M11 29H25M10 16L15 11L20 14L26 9"/></g>','ico')
 const head=n=>'<span class="underInk">'+n+'</span>'
 const actorName=(t,i)=>cast[t.seats[i]?.cap??0][0]
 const latest=t=>t.events?.at(-1)
 const status=t=>({wait:'等发牌',game:'进行中',vote:'投票中',end:'已收牌'})[t.phase]
 const students=t=>t.seats.filter(x=>!x.bot).length
 const publicScreen=()=>!!teacher||!!preview
 const tableTitle=t=>'第 '+t.num+' 桌'
 function init(showDemo=false){
  $('classEntry').innerHTML=bigScreen+'课堂模式'
  $('classEntry').dataset.act='class-setup'
  const q=new URLSearchParams(location.search)
  if(q.has('room'))return
  if(q.has('demo')||showDemo)return demo()
  if(standalone)return
  if(valid(q.get('class')))return join(q.get('class'))
  const screen=q.get('screen')
  if(valid(screen)){
   const owner=recall('teacher-'+screen)
   if(owner){teacher={id:screen,owner};view='join';startBoard();return}
   return join(screen)
  }
  if(q.has('teacher'))setup()
 }
 function setup(){
  sheet('课堂模式','<div class="startClass">'+bigScreen+'<div><strong>把这个页面投到大屏</strong><p class="sub">同学们扫同一个码，各用自己的手机看牌。</p></div></div>'+
   '<div class="field"><h3>每桌人数</h3><div class="opts">'+[2,3,4,5,6].map(n=>opt(n,'class-size-'+n,count===n)).join('')+'</div></div>'+
   '<p>自动找座会优先坐满已有的散桌。同伴桌留给想一起玩的同学，发牌时空位由 AI 补齐。</p>'+
   '<div class="classCodeLine"><button class="link" data-act="class-code">我是学生，输入课堂号 ›</button></div>'+
   (standalone?'<p class="sub">演示可以离线观看。让学生扫码前，请先在合集项目文件夹中双击「启动合集联机.cmd」，等公网连接建立后再打开联机版。</p>':''),
   action('看大屏演示','demo','mint')+action(standalone?'打开联机版':'创建课堂',standalone?'online':'open','gold'),()=>{dismiss();path('')})
 }
 function enterCode(){
  sheet('加入课堂','<p class="sceneText">输入老师大屏上的五位课堂号</p><input id="roomNumber" inputmode="numeric" placeholder="-----" maxlength="5" aria-label="课堂号">',action('进入课堂','submit','gold'),setup)
  $('roomNumber').onkeydown=e=>{if(e.key==='Enter')click('submit')}
 }
 function joined(){epoch++;clearTimeout(timer);joinId='';joinBusy=false;seenList=''}
 function joinError(t){joinBusy=false;Net.message(t)}
 function join(id){
  joined();joinId=id;path('class='+id)
  sheet('课堂 '+id,'<div class="classStudent"><p>想和谁坐一桌？</p>'+
   '<button class="seatChoice auto" data-act="class-auto">'+icon('arrow')+'<span><b>自动找座</b><small>有空位就坐下，满桌后自动开新桌</small></span></button>'+
   '<button class="seatChoice" data-act="class-friends">'+icon('people')+'<span><b>我来开同伴桌</b><small>把桌号告诉同学，系统不会往这里分人</small></span></button>'+
   '<h3>和同学坐一起</h3><div id="joinRooms">正在看空位…</div></div>','',()=>{joined();dismiss();path('')})
  const id0=epoch
  async function list(){
   if(id0!==epoch)return
   try{
    const d=await Net.request({op:'class-list',id})
    if(id0!==epoch)return
    if(d.error){Net.message(d.error);if(d.kind==='gone')return}
    else if(!joinBusy&&seenList!==JSON.stringify(d)){
     seenList=JSON.stringify(d)
     document.querySelectorAll('.seatChoice').forEach(b=>b.disabled=d.paused)
     const top=$('content').scrollTop
     $('joinRooms').innerHTML=d.paused?'<p class="sub">老师暂停了课堂，稍后再试。</p>':d.tables.length?
      d.tables.map(t=>btn('<span>'+tableTitle(t)+' <em>'+(t.friends?'同伴桌':'散桌')+'</em></span><b>'+(t.phase!=='wait'?'已发牌':t.size>=d.n?'已满':t.size+' / '+d.n+'　入座 ›')+'</b>','pick-'+t.num,'pickTable',t.phase!=='wait'||t.size>=d.n)).join(''):
      '<p class="sub">还没有人入座。可以先开桌，等同学来。</p>'
     $('content').scrollTop=top
    }
   }catch{if(id0===epoch)Net.message('正在重新连接课堂…')}
   if(id0===epoch)timer=setTimeout(list,2600)
  }
  list()
 }
 async function create(){
  if(sending)return
  sending=true
  try{
   const d=await Net.request({op:'class-open',n:count})
   if(d.error)return Net.message(d.error)
   teacher={id:d.id,owner:d.owner};remember('teacher-'+d.id,d.owner)
   path('screen='+d.id);view='join';startBoard(d)
  }catch{Net.message('没有连上课堂服务，请检查网络后再试。')}
  finally{sending=false}
 }
 function startBoard(d){
  dismiss();joined();revision=0;selected=0;lastEvent='';signature=''
  $('wrap').hidden=true;board.hidden=false;board.innerHTML='<div class="screenLoading">正在打开课堂大屏…</div>'
  if(d)apply(d)
  if(teacher)poll(epoch)
 }
 function exit(){
  epoch++;clearTimeout(timer);teacher=null;preview=null;session=null;selected=0;signature='';board.hidden=true;board.replaceChildren()
  $('wrap').hidden=false;dismiss();path('');resize();lobby()
  if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})
 }
 function problem(t){
  if(!session){board.innerHTML='<div class="screenLoading"><p>正在重新连接…</p>'+btn('回到首页','home')+'</div>';return}
  const e=$('classStatus')
  if(e)e.textContent=t
 }
 async function poll(id){
  if(!teacher||id!==epoch)return
  const seq=revision
  if(!sending&&!document.hidden)try{
   const d=await Net.request({op:'class-board',...teacher},6500)
   if(id!==epoch)return
   if(seq===revision){
    if(d.kind==='gone'||d.kind==='unauthorized'){exit();Net.message(d.error);return}
    if(d.error)problem(d.error);else apply(d)
   }
  }catch{if(id===epoch)problem('正在重新连接…')}
  if(id===epoch)timer=setTimeout(()=>poll(id),850)
 }
 async function command(op,data={}){
  if(sending||!teacher)return
  sending=true;revision++
  try{
   const d=await Net.request({op:'class-'+op,...teacher,...data})
   if(d.error)return problem(d.error)
   if(d.closed)return exit()
   if(op==='deal'){
    selected=data.num||session.tables.find(t=>t.phase==='wait')?.num||0
    view='watch'
   }
   apply(d,true)
  }catch{problem('连接中断，请稍后重试。')}
  finally{sending=false}
 }
 function apply(d,force=false){
  const sig=JSON.stringify(d.tables)+d.paused
  if(!force&&sig===signature){problem('');return}
  const first=!session
  signature=sig;session=d
  const list=d.tables
  if(!list.some(t=>t.num===selected))selected=list[0]?.num||0
  if(first&&view==='join'&&list.some(t=>t.phase==='game')){view='watch';selected=list.find(t=>t.phase==='game').num}
  if(!list.length)view='join'
  draw()
 }
 function badge(cap,qty=0,mood='neutral',dir='front'){
  return '<canvas data-figure="'+cap+'" data-count="'+qty+'" data-mood="'+mood+'" data-dir="'+dir+'"></canvas>'
 }
 function paint(parent){
  for(const el of parent.querySelectorAll('[data-figure]')){
   const {figure,mood,dir,count}=el.dataset
   person(el,+figure,cast[figure][1],mood,dir,0,+count)
  }
 }
 function about(t){
  if(t.phase==='wait')return t.seats.length+' / '+t.n+' 入座'
  if(t.phase==='vote')return '已投 '+t.ballot.done+' / '+t.ballot.total
  if(t.phase==='end')return actorName(t,t.winner)+'赢了'
  return actorName(t,t.actor)+(t.seats[t.actor].away?'离线':'出牌')+(t.cost>1?' · 待摸 '+t.cost:'')
 }
 function strip(t){
  return '<button class="tableRow '+(view==='watch'&&selected===t.num?'chosen':'')+'" data-act="class-watch-'+t.num+'"><div><b>'+tableTitle(t)+'</b><span>'+about(t)+'</span></div><div class="miniSeats">'+G.range(t.n).map(j=>{
   const s=t.seats[j]
   return !s?'<i>+</i>':'<i class="'+(j===t.actor&&t.phase==='game'?'now':'')+'" style="--hat:'+cast[s.cap][2]+'">'+(s.away?'离':s.count??'✓')+'</i>'
  }).join('')+'<small>'+(t.phase==='wait'?(t.friends?'同伴桌':'散桌'):'第 '+t.round+' 局')+'</small></div></button>'
 }
 function cardName(t,e){
  const n=actorName(t,e.who)
  if(e.type==='pass')return n+'顺延，待摸 '+e.after+' 张'
  if(e.type==='draw')return n+'摸了 '+e.num+' 张，限制解除'
  if(e.type==='check')return n+'质疑'+(e.ok?'成功':'失败')+'，'+actorName(t,e.to)+'摸 '+e.num+' 张'
  const played=e.helper!=null?actorName(t,e.helper)+'替'+n+'出牌':n+(e.cards.length>1?'连出':'打出')
  return played+' '+e.cards.map(G.name).join('、')
 }
 function qrContents(){
  return '<div class="joinScene"><div class="scanBox"><div class="qrPaper"><img alt="全班扫码入座" src="/qr.svg?class='+session.id+'"></div>'+
   '<h2>课堂号 <strong>'+session.id+'</strong></h2>'+btn('复制学生链接','copy','quiet')+'</div>'+
   '<div class="classIntro"><div class="greeting">'+[1,2,3].map((c,i)=>badge(c,i===1?3:0,'happy',['right','front','left'][i])).join('')+'</div>'+
   '<h1>'+head('扫个码，坐下来。')+'</h1><p>一个人来，点「自动找座」。</p><p>想跟朋友一起，先开同伴桌，<br>再告诉大家桌号。</p>'+
   '<span>每桌 '+session.n+' 人　·　发牌时空位由 AI 补齐</span></div></div>'
 }
 function story(t){
  if(t.phase==='wait')return '还剩 '+(t.n-t.seats.length)+' 个空位，等老师发牌。'
  if(t.phase==='vote')return '每位同学在手机上投票，投完一起揭晓。'
  if(t.phase==='end'){
   if(t.result)return t.result.desc+' · '+t.result.yes+' 票赞成，'+t.result.no+' 票反对'
   if(t.chain)return '经过 '+t.chain+' 次顺延，'+actorName(t,t.taker)+'一次摸了 '+t.peak+' 张牌。'
   return '这一局顺延了 '+t.passes+' 次，共摸了 '+t.draws+' 张牌。'
  }
  if(t.checking)return actorName(t,t.actor)+'正在决定是否质疑顺延。'
  if(t.asking)return actorName(t,t.actor)+'正在帮'+actorName(t,t.turn)+'选一张牌。'
  const e=latest(t)
  return e?cardName(t,e):actorName(t,t.actor)+'先出，第一张牌可以自由选择。'
 }
 const positions=[[],[],[[50,12],[50,85]],[[50,12],[85,69],[15,69]],[[50,12],[88,47],[50,85],[12,47]],[[50,12],[89,42],[73,81],[27,81],[11,42]],[[30,13],[70,13],[90,48],[70,83],[30,83],[10,48]]]
 function watch(t){
  if(!t)return qrContents()
  const isTurn=t.phase==='game',ev=latest(t)
  const who=actorName(t,t.actor)
  const middle=t.phase==='wait'?'<b>已到 '+t.seats.length+' / '+t.n+' 人</b>':
   t.phase==='end'?'<strong>'+actorName(t,t.winner)+'赢了！</strong><b>'+(t.result?(t.result.pass?'新桌规通过':'保留原桌规'):'第 '+t.round+' 局结束')+'</b>':
   t.phase==='vote'?'<strong>'+t.ballot.desc+'</strong><b>已投 '+t.ballot.done+' / '+t.ballot.total+' 票</b>':
   '<div class="centralCards"><div class="drawBack">'+back()+'</div>'+(t.top!=null?'<div class="exposed">'+face(t.top)+'</div>':'<div class="noCard">＋</div>')+
   '<div><strong>'+G.label(t.lock)+'</strong><b class="'+(t.cost>1?'extraDraw':'')+'">'+(t.cost>1?'待摸 '+t.cost+' 张':who+(t.seats[t.actor].away?'离线':'的回合'))+'</b></div></div>'
  return '<div class="watchView"><div class="watchHeader">'+btn('‹','prev','stepper')+'<h2>'+head(tableTitle(t))+'</h2>'+btn('›','next','stepper')+
   '<span>'+(t.round?'第 '+t.round+' 局　'+t.step+' 手':t.friends?'同伴桌':'自动分桌')+'</span>'+
   '<div class="rulesLine">'+(t.rules?.length?t.rules.map(i=>'<em>'+G.rules[i][0]+'</em>').join(''):'基础桌规')+'</div></div>'+
   '<div class="projectField"><div class="felt">'+tableArt()+'</div>'+
   positions[t.n].map(([x,y],i)=>{
    const s=t.seats[i],pos='style="left:'+x+'%;top:'+y+'%;--hat:'+cast[s?.cap||0][2]+'"'
    if(!s)return '<div class="spectator vacantSeat" '+pos+'>'+vacantSeatArt()+'</div>'
    const turn=isTurn&&t.actor===i
    const mood=t.winner===i?'happy':s.count===1?'smug':ev?.type==='draw'&&ev.who===i?'sad':'neutral'
    return '<div class="spectator '+(turn?'turnNow':'')+'" '+pos+'>'+badge(s.cap,s.count,mood,x>60?'left':x<40?'right':'front')+
     '<div class="idTag">'+actorName(t,i)+(s.bot?'<small>AI</small>':'')+(s.away?' · 离线':s.count!=null?'<b>'+s.count+' 张</b>':'')+'</div>'+
     (s.count!=null?'<div class="tokens"><span class="'+(!s.left?'faded':'')+'">'+icon('pass')+(s.left>1?s.left:'')+'</span><span class="'+(!s.pair?'faded':'')+'">'+icon('pair')+'</span></div>':'')+'</div>'
   }).join('')+'<div class="centralInfo">'+middle+'</div></div>'+
   '<div class="screenStory">'+story(t)+'</div></div>'
 }
 function overview(){
  return '<div class="classOverview"><h2>'+head('各桌都发生了什么？')+'</h2><table><thead><tr><th>牌桌</th><th>进度</th><th>本局桌规</th><th>顺延</th><th>单次最多摸牌</th><th>有多种牌可选</th></tr></thead><tbody>'+
   session.tables.map(t=>'<tr data-act="class-watch-'+t.num+'"><td>'+btn(tableTitle(t),'watch-'+t.num,'quiet')+'</td><td>'+status(t)+'</td><td>'+(t.rules?.map(j=>G.rules[j][0]).join('、')||'基础桌规')+'</td><td>'+(t.passes??'—')+'</td><td>'+(t.peak==null?'—':t.peak+' 张')+'</td><td>'+(t.step?Math.round(100*t.choices/t.step)+'%':'—')+'</td></tr>').join('')+
   '</tbody></table><p>按每桌当前这一局统计。「有多种牌可选」是能打出两种及以上不同牌面的回合占比。点桌号即可观战。</p></div>'
 }
 function draw(){
  const d=session,all=d.tables,t=all.find(t=>t.num===selected),isDemo=!!preview
  const waiting=all.filter(t=>t.phase==='wait')
  const joinMode=view==='join',compare=view==='summary'
  const prev=board.querySelector('.roomList')?.scrollTop||0
  const prevMain=board.querySelector('.classOverview')?.scrollTop||0
  const left=all.reduce((n,t)=>n+students(t),0)
  const header='<div class="topBoard"><div class="wordmark">全凭自愿</div><div class="boardLabel">'+(isDemo?'大屏演示 · AI 对局':'课堂大屏')+'</div>'+
    '<span class="attendance">'+(isDemo?'3 桌演示':left+' 人入座　'+all.length+' 桌')+'</span><span class="spacer"></span>'+
    (isDemo?btn('创建真实课堂','real','goldBtn'):btn('课堂码 '+d.id,'invite',joinMode?'mintBtn':''))+
    btn(d.paused?'继续牌局':'暂停讨论','pause',d.paused?'goldBtn':'',!all.length)+
    btn(document.fullscreenElement?'退出全屏':'全屏','full','wideOnly')+btn(isDemo?'退出演示':'下课','end','quiet')+'</div>'
  const rail='<aside class="classRail"><div class="railHead"><h3>选桌观战</h3>'+btn(compare?'返回观战':'全班对照',compare?'return':'summary','quiet',!all.length)+'</div>'+
    '<div class="roomList">'+(all.length?all.map(strip).join(''):'<div class="noneYet">'+badge(0,0,'happy')+'<p>等第一位同学入座</p></div>')+'</div>'+
    (!isDemo&&waiting.length?action((waiting.length===all.length?'全部发牌':'给新桌发牌')+' · '+waiting.length+' 桌','deal','gold',d.paused?'disabled':''):'')+
    (isDemo?'<div class="demoNote">演示只使用 AI。<br>点「创建真实课堂」让学生扫码。</div>':'')+'</aside>'
  board.innerHTML='<div class="boardShell">'+header+'<div class="boardWorkspace '+(compare?'compare':'')+'"><div class="boardMain">'+
    (joinMode?qrContents():compare?overview():watch(t))+'</div>'+rail+'</div><div class="classBottom"><span class="stateLight '+(d.paused?'stopped':'')+'">'+(d.paused?'已暂停 · 可以讨论':'实时同步')+'</span>'+
    '<span id="classStatus" role="status"></span><span class="spacer"></span>'+
    (!isDemo&&!joinMode?btn('放大入座码','invite','quiet'):'')+
    (view==='watch'&&t?btn('本桌记录','log','quiet'):'')+
    '<span class="wideOnly">'+(joinMode?'在首页点「课堂模式」也能输入课堂号':'←　→　切换牌桌')+'</span></div></div>'
  paint(board)
  board.querySelector('.roomList').scrollTop=prev
  if(compare)board.querySelector('.classOverview').scrollTop=prevMain
  const e=t&&latest(t),k=t?[t.num,t.round,t.step].join('-'):''
  if(view==='watch'&&e?.type==='play'&&k!==lastEvent&&!reduced){
   const el=board.querySelector('.exposed'),seat=board.querySelectorAll('.spectator')[e.who]
   if(el&&seat){
    const a=el.getBoundingClientRect(),b=seat.getBoundingClientRect()
    el.animate([{translate:(b.x-a.x)+'px '+(b.y-a.y)+'px',scale:.5,opacity:.3},{translate:'0 0',scale:1,opacity:1}],{duration:318,easing:'ease-out'})
   }
  }
  lastEvent=k
 }
 function demo(){
  if(teacher)return
  view='watch';path('demo=1')
  preview=[[4,[]],[5,[0,2]],[3,[1]]].map(([n,laws],j)=>{
   const config={...G.defaults(),n,laws,humans:0,cap:j}
   const r={num:j+1,state:'game',config,book:[],seats:G.range(n).map(i=>({cap:(i+j)%6,bot:true,away:false})),game:G.start(config)}
   for(let i=0;i<4+j;i++)step(r)
   return r
  })
  startBoard({n:4,tables:preview.map(tableSummary),paused:false})
  const id=epoch
  function next(){
   if(id!==epoch||!preview)return
   if(!session.paused){preview.forEach(step);apply({...session,tables:preview.map(tableSummary)})}
   timer=setTimeout(next,2250)
  }
  timer=setTimeout(next,2250)
 }
 function step(r){
  if(r.state==='end'){
   if(--r.delay>0)return
   r.state='game';r.game=G.start(r.config,r.game.round+1,r.game);return
  }
  G.action(r.game,G.bot(G.view(r.game)))
  if(r.game.winner>=0){r.state='end';r.delay=3}
 }
 function focus(num){
  view='watch';selected=num;draw()
  board.querySelector('.chosen')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function click(a){
  const [act,x]=a.split('-')
  if(act==='setup')return setup()
  if(act==='online')return openService('teacher')
  if(act==='size'){count=+x;return setup()}
  if(act==='open')return create()
  if(act==='demo')return demo()
  if(act==='code')return standalone?click('online'):enterCode()
  if(act==='submit'){const c=$('roomNumber').value.trim();return valid(c)?join(c):Net.message('请填写五位数字。')}
  if(['auto','friends','pick'].includes(act)){
   if(!joinId||joinBusy)return
   joinBusy=true;Net.connect('class-join',{id:joinId,device:device(),choice:act,num:+x||0,cap:0});return
  }
  if(act==='home')return exit()
  if(act==='real'){exit();return setup()}
  if(act==='end'){
   if(preview)return exit()
   return sheet('结束这堂课？','<p>所有桌的对局都会结束，课堂码也会失效。</p>',action('继续上课','cancel')+action('确认下课','close','pink'))
  }
  if(act==='cancel')return dismiss()
  if(act==='close'){dismiss();return command('close')}
  if(act==='deal')return command('deal')
  if(act==='pause'){
   if(preview){session.paused=!session.paused;draw();return}
   return command('pause',{pause:!session.paused})
  }
  if(act==='full'){
   const op=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
   op?.catch(()=>problem('可按 F11 进入全屏'));return
  }
  if(act==='summary'||act==='invite'){
   view=act==='summary'?'summary':'join';draw();return
  }
  if(act==='copy'){
   const url=(session.lan||location.origin)+'/?class='+session.id
   if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>problem('已复制学生链接')).catch(()=>problem(url))
   else problem(url)
   return
  }
  const all=session.tables,i=all.findIndex(t=>t.num===selected)
  if(act==='watch')return focus(+x)
  if(act==='return')return focus(selected)
  if((act==='next'||act==='prev')&&all.length)return focus(all[(i+(act==='next'?1:-1)+all.length)%all.length].num)
  if(act==='log'&&all[i]){
   const t=all[i]
   sheet(tableTitle(t)+' · 最近四手',(t.events||[]).slice().reverse().map(e=>'<blockquote>第 '+(e.step+1)+' 手　'+cardName(t,e)+'</blockquote>').join('')||'<p>还没出牌。</p>',action('回到观战','cancel','gold'))
  }
 }
 document.addEventListener('keydown',e=>{
  if(!publicScreen()||$('sheet').open||!session?.tables.length)return
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();click(e.key==='ArrowLeft'?'prev':'next')}
 })
 document.addEventListener('fullscreenchange',()=>{if(publicScreen()&&session)draw()})
 return {click,init,join,joined,joinError}
})()
