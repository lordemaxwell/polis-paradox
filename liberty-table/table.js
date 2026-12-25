let conf=G.defaults(),game=null,phase='lobby',origin='lobby',version=0,delay=null
let personAt=0,selected=null,second=null,pairMode=false,look=0,drag=null
let pace=1,mute=false,phone=false,zoom=1,popupTimer,blink,publicNote='',pendingEnd=false
let votesLog=[],lawChanged=false,ruleFocus=0,sorting=0,manualPause=false,visits=0,enterTimer=0
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const actor=()=>game?.offer?.to??game?.turn
const avatar=i=>Net.room?.seats[i]?.cap??((i+conf.cap)%6)
const titleOf=i=>i===(Net.room?.me??0)?'你':cast[avatar(i)][0]
const who=i=>titleOf(i)
const mine=()=>phase==='game'&&!Net.room?.classroom?.paused&&actor()===personAt&&!game.people[actor()].bot&&!pendingEnd
const free=()=>mine()&&!game.offer&&!game.challenge
const roles=['平等起点','不同负担','不同权利']
const doze=ms=>new Promise(r=>setTimeout(r,ms))
function rect(elem){
 const a=elem.getBoundingClientRect(),b=$('stage').getBoundingClientRect()
 return {x:(a.x+a.width/2-b.x)/zoom,y:(a.y+a.height/2-b.y)/zoom}
}
function initAudio(){SFX.unlock()}
function tone(hz,d=.08,v=.04,wait=0,type='sine'){SFX.tone(hz,d,v,wait,type)}
function rustle(v=.055){SFX.rustle(v)}
function playEnterChoreography(){
 if(reduced||phase!=='lobby')return
 const stage=$('stage')
 clearTimeout(enterTimer)
 stage.classList.remove('entering')
 void stage.offsetWidth
 stage.classList.add('entering')
 enterTimer=setTimeout(()=>stage.classList.remove('entering'),620)
}
function tip(t,m=1800){clearTimeout(popupTimer);$('tip').textContent=t;if(t)popupTimer=setTimeout(()=>$('tip').textContent='',m)}
function resize(){
 const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight
 const next=vw/vh<.92,w=next?430:1000,h=next?760:600
 zoom=Math.min(vw/w,vh/h,1.75)
 $('wrap').style.cssText='width:'+w*zoom+'px;height:'+h*zoom+'px'
 $('stage').style.transform='scale('+zoom+')'
 $('stage').classList.toggle('phone',next)
 if(phone!==next){
  phone=next
  if(phase==='lobby')seating(true)
  else if(game){seating(false);renderHand()}
 }
}
function header(){
 $('config').innerHTML=phase==='lobby'?icon('people')+conf.n+' 人桌 <small>⌄</small>':'<b>全凭自愿</b> <small>第 '+game.round+' 局</small>'
 $('speed').textContent=pace+'×';$('speed').setAttribute('aria-label','出牌速度 '+pace+' 倍')
 $('sound').innerHTML=icon(mute?'mute':'sound');$('sound').setAttribute('aria-pressed',String(!mute))
 if(Net.room&&game)$('config').innerHTML='<b>'+(Net.room.classroom?'第 '+Net.room.classroom.num+' 桌':Net.room.code)+'</b> <small>第 '+game.round+' 局</small>'
 $('speed').hidden=!!Net.room
}
function lobby(){
 version++;clearTimeout(delay);phase='lobby';game=null;look=0;pendingEnd=false;publicNote='';resetPick()
 $('fx').replaceChildren();$('stage').classList.remove('dealing');$('stage').classList.add('intro')
 for(const id of ['caption','rack','abilities','center','picker','me','notes','introLine'])$(id).replaceChildren()
 $('props').innerHTML='<div class="dealer">'+stack()+'</div><div class="pc" style="transform:translate(10%,-38%) rotate(11deg)">'+face(2)+'</div><div class="pc" style="transform:translate(58%,-28%) rotate(22deg)">'+face(9)+'</div><div class="coffee">'+mug()+'</div>'
 const chairBorder=svg('0 0 300 58','<path vector-effect="non-scaling-stroke" stroke-width="2.6" d="M28 7 C66 5 108 9 152 6 C194 4 236 8 272 6 C290 6 296 16 295 29 C294 42 287 50 270 51 C232 53 188 49 146 52 C102 54 62 50 27 51 C10 51 4 41 5 29 C6 16 12 8 28 7 Z"/>','border').replace('viewBox','preserveAspectRatio="none" viewBox')
 $('chair').innerHTML='<span class="seat-cue">'+chairArt()+'</span><span class="chair-cta">'+chairBorder+handRaysSvg()+'<span>自己玩 →</span></span>'
 $('onlineNav').innerHTML=hand('组一桌','net-create','mint','',true)+hand('去赴约','net-join','','',true)
 header();seating(true)
}
function stack(){return [6,3,0].map(d=>back().replace('class="face"','class="face" style="--off:'+d+'px"')).join('')}
function locations(isIntro){
 const desks=[
 [],[],[[500,66]],[[246,112],[754,112]],[[134,200],[500,64],[866,200]],
 [[132,208],[330,76],[670,76],[868,208]],
 [[120,222],[275,84],[500,62],[725,84],[880,222]]]
 const mob=[[],[],[[215,124]],[[112,126],[318,126]],[[76,154],[215,112],[354,154]],
 [[54,158],[161,112],[269,112],[376,158]],[[54,218],[108,112],[215,110],[322,112],[376,218]]]
 const a=G.range(conf.n-1).map(j=>{
   const angle=conf.n===2?0:((j/(conf.n-2))*2-1)*(conf.n===3?.86:conf.n===4?1.44:1.66)
   return phone?[215+Math.sin(angle)*166,268-Math.cos(angle)*84]:[500+Math.sin(angle)*312,248-Math.cos(angle)*108]
 })
 return isIntro?a:(phone?mob:desks)[conf.n]
}
function humanIndex(){return phase==='lobby'?0:personAt}
function seating(intro){
 const spots=locations(intro),seats=[]
 for(let j=1;j<conf.n;j++){
   const i=(humanIndex()+j)%conf.n,[x,y]=spots[j-1],side=avatar(i)
   const p=game?.people[i]
   const btn=document.createElement('button')
   const active=game&&game.winner<0&&actor()===i
   btn.className='seat'+(active?' turn':'')+(intro&&j===Math.ceil((conf.n-1)/2)?' shuffle':'')+(p?.hand.length===1?' one':'')
   btn.style.cssText='left:'+x+'px;top:'+y+'px;'
   const can=document.createElement('canvas')
   btn.append(can)
   const nap=intro&&j===1&&conf.n>=3
   const a=phone?215:500
   const faceDir=x>a+35?'left':x<a-35?'right':'front'
   if(intro){
     btn.tabIndex=-1
     if(nap&&conf.n<=4)btn.insertAdjacentHTML('beforeend','<span class="doze">z <sup>z</sup></span>')
     else if(x>a+35&&j===conf.n-1&&conf.n<=4)btn.insertAdjacentHTML('beforeend','<span class="plink">'+rays()+'</span>')
   }else{
     btn.dataset.act='seat-'+i
     btn.title='查看'+who(i)+'的公开记录'
     const r=Net.room?.seats[i]?.away?'离线':p.role?(game.cfg.mode===1?'起手'+(7-p.role):'顺延'+(1+p.role)):Net.room&&p.bot?'AI':''
     btn.insertAdjacentHTML('beforeend','<div class="sign"><span style="color:'+cast[side][2]+'">'+who(i)+'</span><b class="count">'+p.hand.length+' 张</b></div>'+
      '<div class="traits"><span class="'+(G.remain(game,i)?'':'spent')+'">'+icon('pass')+(G.remain(game,i)>1?G.remain(game,i):'')+'</span><span class="'+(p.pair?'':'spent')+'">'+icon('pair')+'</span>'+(r?'<span class="role">'+r+'</span>':'')+'</div>')
   }
   const recent=game?.log.at(-1),sad=p&&recent?.type==='draw'&&recent.who===i
   const mood=intro?(nap?'sleep':j===conf.n-1?'happy':'neutral'):p.hand.length===0?'happy':p.hand.length===1?'smug':sad?'sad':active?'neutral':side===3?'smug':'neutral'
   const info=[i,cast[side][1],mood,faceDir,0,intro?(btn.classList.contains('shuffle')?5:0):p.hand.length,nap?'nap':'']
   can._params=info;can._x=x
   person(can,...info);seats.push(btn)
 }
 $('crowd').replaceChildren(...seats)
}
function gaze(x){
 if(reduced)return
 for(const el of $('crowd').querySelectorAll('canvas')){
   const a=el._params,d=Math.max(-3.4,Math.min(3.4,(x-el._x)/(phone?36:72)))
   if(Math.abs(a[4]-d)<.2)continue
   a[4]=d;person(el,...a)
 }
}
function fly(html,a,b,duration=270,scale=.6,delayMs=0){
 if(reduced)return
 const d=document.createElement('div');d.className='fly';d.innerHTML=html;$('fx').append(d)
 const move=(x,y,r,s)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+r+'deg) scale('+s+')'
 const anim=d.animate([{transform:move(a.x,a.y,-11,scale),opacity:.95},
  {transform:move((a.x+b.x)/2,(a.y+b.y)/2-38,8,Math.max(.78,scale)),opacity:1,offset:.52},
  {transform:move(b.x,b.y,3,scale),opacity:.38}],{duration,delay:delayMs,easing:'cubic-bezier(0.22,1,0.36,1)',fill:'both'})
 anim.onfinish=()=>d.remove()
}
function pos(i){const el=$('crowd').querySelector('[data-act="seat-'+i+'"]');return el?rect(el):{x:phone?215:500,y:phone?545:492}}
function board(){return {x:phone?215:500,y:phone?292:232}}
function deckPoint(){return {x:phone?112:364,y:phone?290:230}}
function resetPick(){selected=null;second=null;pairMode=false;tip('')}
function newRound(first=false,showIntro=false){
 version++;clearTimeout(delay);$('fx').replaceChildren()
 resetPick()
 if(first){votesLog=[];game=null;visits=0}
 const num=game?game.round+1:1
 game=G.start(conf,num,game)
 phase=showIntro?'dealing':'game';pendingEnd=false;lawChanged=false;publicNote=''
 personAt=0;sorting=0
 $('stage').classList.remove('intro','entering')
 $('stage').classList.toggle('dealing',showIntro);header();render()
 if(showIntro)opening(version)
 else{
   SFX.sort()
   route()
 }
}
async function opening(v){
 const line=$('introLine')
 const tell=t=>{
  line.textContent=t
  if(!reduced)line.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:240,easing:'cubic-bezier(0.16,1,0.3,1)'})
 }
 tell('规则很简单。')
 const cards=[...$('rack').children]
 if(!reduced)cards.forEach((el,j)=>{
   const a=deckPoint(),b=rect(el)
   el.animate([{opacity:0,translate:(a.x-b.x)+'px '+(a.y-b.y)+'px',scale:.36,rotate:'-20deg'},{opacity:1,translate:'0 0',scale:1,rotate:'0deg'}],{duration:340,delay:j*92,fill:'backwards',easing:'cubic-bezier(0.16,1,0.3,1)'})
   setTimeout(()=>{if(phase==='dealing'&&v===version)SFX.deal(j)},j*92)
 })
 else SFX.sort()
 await doze(820);if(v!==version)return
 tell('谁先出完手里的牌，谁就赢。')
 await doze(1220);if(v!==version)return
 tell('至于出哪一张……')
 await doze(940);if(v!==version)return
 line.textContent=''
 $('dealTitle').animate([{opacity:0,scale:.96},{opacity:1,scale:1,offset:.22},{opacity:1,scale:1,offset:.78},{opacity:0}],{duration:1520,easing:'ease-out'})
 SFX.title()
 await doze(1540);if(v===version)endOpening()
}
function endOpening(){
 version++;phase='game';$('stage').classList.remove('dealing');$('introLine').textContent=''
 $('dealTitle').getAnimations().forEach(a=>a.cancel())
 route()
}
function route(){
 clearTimeout(delay)
 if(pendingEnd||phase!=='game')return
 render()
 schedule()
}
function schedule(){
 clearTimeout(delay)
 if(Net.room||phase!=='game'||manualPause||$('sheet').open||pendingEnd||document.hidden)return
 if(!game.people[actor()].bot)return
 delay=setTimeout(()=>{
   if(phase!=='game'||$('sheet').open||document.hidden)return
   play(G.bot(G.view(game)))
 },(game.challenge?650:920+Math.random()*430)/pace)
}
function activeHint(){
 if(game.offer&&selected==null)return '替'+who(game.turn)+'选一张牌'
 if(game.challenge)return '要质疑'+who(game.challenge.i)+'的顺延吗？'
 if(second!=null)return '确认连出这两张？'
 if(pairMode)return selected==null?'先点第一张牌':'再选一张同色或同图的牌'
 if(selected!=null)return game.people[game.turn].hand.length===1?'打出最后一张牌？':G.law(game,1)?'确认打出这张牌？':'给下一位留下什么条件？'
 return ''
}
function rackCards(){
 if(!game||pendingEnd)return []
 if(game.offer&&mine())return game.offer.choices
 return game.people[personAt].hand
}
function renderHand(){
 const cards=rackCards(),n=cards.length,handEl=$('rack'),crowded=n>(phone?10:12)
 handEl.classList.toggle('crowded',crowded)
 const max=(phone?404:676)-(crowded?68:90),dx=Math.min(phone?56:80,max/Math.max(1,n-1)),mid=(n-1)/2
 const isMine=mine()&&!game.challenge,help=!!game.offer
 handEl.innerHTML=cards.map((x,j)=>{
   const f=(j-mid)/Math.max(mid,2),mark=selected===x||second===x
   let ok=help||G.fits(game.lock,x)
   if(pairMode&&selected!=null)ok=mark||G.same(x,selected)
   if(pairMode&&selected==null)ok=ok&&G.canPair(game,x)
   return '<button class="card '+(isMine?(mark?'marked':ok?'ready':'dim'):'')+'" data-card="'+x+'" aria-pressed="'+mark+'" aria-label="'+G.name(x)+(isMine&&!ok?'，不符合条件':'')+'" style="--x:calc(50% + '+(j-mid)*dx+'px);--r:'+f*(phone?7:9)+'deg;--y:'+(f*f*(phone?10:14))+'px" '+(!isMine?'disabled':'')+'>'+face(x)+'</button>'
 }).join('')
}
function drawBoard(){
 const l=game.lock,t=game.discard.at(-1),k=game.cost
 const img=l?(l.by==='c'?'<i class="dot" style="--c:'+pals[G.col(l.card)]+'"></i>':token(G.shape(l.card),l.by==='s'?-1:G.col(l.card))):svg('-18 -18 36 36',starsvg,'token')
 const can=free()&&selected==null&&!pairMode
 $('center').innerHTML='<button class="pile" data-act="draw" aria-label="摸 '+k+' 张" '+(!can?'disabled':'')+'>'+stack()+'<div>摸 '+k+' 张</div></button>'+
 '<div class="tablecard '+(t==null?'empty':'')+'">'+(t==null?svg('0 0 54 50','<path d="M27 8L27 42M10 25L44 25" stroke="#6aa697" stroke-width="3.4"/>'):(game.discard.length>1?'<div class="under">'+face(game.discard.at(-2))+'</div>':'')+face(t))+'</div>'+
 '<div class="badge">'+img+'<strong>'+G.label(l)+'</strong>'+(k>1?'<span class="debt hot">待摸 '+k+' 张</span>':l?'<span class="debt">'+who(l.from)+' 留下的</span>':'')+'</div>'
}
function pickMenu(){
 let html=''
 const g=game,p=g.people[g.turn]
 if(mine()&&g.challenge){
   html='<h3>'+activeHint()+'</h3><div class="row">'+hand('相信','accept','mint')+hand('质疑','check','gold')+'</div><div class="hint">查对了，对方摸 '+g.cost+' 张。查错了，你额外摸 1 张。</div>'
 }else if(mine()&&(selected!=null||pairMode)){
   let controls='',note=''
   const x=selected
   if(pairMode){
     if(second!=null){controls=hand('确认连出','finishpair','gold','',true);note='下一位 '+who((g.turn+1)%g.n)+' 可以随便出牌'}
     else{note=x==null?G.label(g.lock)+' · 结束时须至少留一张牌':'选第二张后，再确认连出'}
   }else if(p.hand.length===1||G.law(g,1)){
     controls=hand(p.hand.length===1?'出完了！':'出牌','limit-c','gold','',true)
     note=p.hand.length>1?'下一位可接同色或同图':''
   }else{
     controls=hand('<i class="dot" style="--c:'+pals[G.col(x)]+'"></i>'+G.colors[G.col(x)],'limit-c','')+hand(token(G.shape(x),-1)+G.shapes[G.shape(x)],'limit-s','')
     note='下一位只能接你选的这一项'
   }
   const pics=[selected,second].filter(y=>y!=null).map(y=>'<div class="showcase">'+face(y)+'</div>').join('')
   html='<h3>'+activeHint()+'</h3><div class="row">'+pics+controls+'</div><div class="hint">'+note+'　<button class="link" data-act="cancel">撤回</button></div>'
 }
 $('center').hidden=!!html
 $('picker').innerHTML=html?'<div class="choice">'+html+'</div>':''
}
function render(){
 if(!game)return
 seating(false);drawBoard();renderHand();pickMenu()
 const g=game,p=g.people[personAt],en=free(),rem=G.remain(g,personAt),able=en&&G.canPass(g)&&selected==null&&!pairMode
 const pairOk=p.pair&&p.hand.length>2&&p.hand.some(x=>G.fits(g.lock,x)&&G.canPair(g,x))
 const canDouble=en&&(pairMode||pairOk)
 const passText=G.law(g,3)?'池里剩 '+g.pool+' 次':rem?'剩 '+rem+' 次':'已用完'
 const desc=able?(G.law(g,2)?'声称无牌 · +1':'下家待摸 '+(g.cost+1)+' 张'):!g.lock?'等有限定时用':G.law(g,0)&&g.cost>1?'只能顺延一次':passText
 $('abilities').innerHTML='<button class="skill pass '+(rem?'':'spent')+'" data-act="pass" title="将限制和摸牌负担转给下家，多一张" '+(able?'':'disabled')+'>'+icon('pass')+'顺延'+(rem>1?' ×'+rem:'')+'<small>'+(!rem?'暂无机会':desc)+'</small></button>'+
 '<button class="skill pair '+(!p.pair?'spent':pairMode?'active':'')+'" data-act="pair" title="连出两张，同色或同图，给下家自由" '+(canDouble?'':'disabled')+'>'+icon('pair')+(pairMode?'取消连出':'连出')+'<small>'+(!p.pair?'已用完':p.hand.length<=2?'至少留一张':pairMode?'返回单出':pairOk?'让下家自由':'暂无组合')+'</small></button>'
 $('notes').innerHTML=g.cfg.laws.map(j=>'<button class="note" data-act="note-'+j+'">'+G.rules[j][0]+'</button>').join('')
 const own=mine()
 let top=''
 if(own){
   const choices=G.count(g)
   if(g.challenge)top=G.label(g.lock)+' · 待摸 '+g.cost+' 张'
   else if(g.offer)top=selected==null?'从这三张里，替'+who(g.turn)+'选一张':'这张牌将从'+who(g.turn)+'手中打出'
   else if(pairMode)top=second!=null?'连出后，下一位自由出牌':'连出 · '+(selected==null?'第一张须满足当前条件':'第二张要同色或同图')
   else if(selected!=null)top='可以换牌，点已选的牌撤回'
   else if(g.step===0)top=who(g.turn)+'先吧，随便出一张。'
   else if(!choices)top='手里没有能接的牌。'+(G.canPass(g)?'摸 '+g.cost+' 张，还是顺延？':'请摸 '+g.cost+' 张。')
   else if(g.lock&&g.lock.from===g.turn)top='兜了一圈，又轮到你了。'
   else if(g.cost>1)top='接上这张，'+g.cost+' 张负担就清了。'
   else if(publicNote)top=publicNote
   else top=(conf.humans>1?'轮到'+who(g.turn)+'了。':'又到你了。')
 }else if(!pendingEnd){
   top=Net.room?.seats[actor()]?.away?who(actor())+'掉线了，等他重新连接…':g.offer?'等'+who(actor())+'帮'+who(g.turn)+'选牌…':publicNote||'等'+who(actor())+'想一想…'
 }
 $('caption').innerHTML='<span>'+top+'</span>'+(en&&selected==null&&!pairMode&&g.step>0&&G.count(g)&&!publicNote&&g.cost===1?'<span class="soft">'+(g.lock?'点选上浮的牌':'任选一张牌')+'</span>':'')
 $('me').innerHTML='<span style="color:'+cast[avatar(personAt)][2]+'">'+(own?'轮到':'')+(Net.room?cast[avatar(personAt)][0]:who(personAt))+' · '+p.hand.length+' 张</span>'+
 (en&&!g.offer?'<button class="link" data-act="sort">'+icon('sort')+' 理牌</button>':'')+
 (en&&G.canHelp(g)?'<button class="link red" data-act="ask">请人代出</button>':'')+
 (G.law(g,3)?'<span>共用余 '+g.pool+'</span>':'')
 if(g.step===0&&conf.mode&&own)$('me').innerHTML+='<span>'+roles[conf.mode]+' · 可顺延 '+rem+' 次</span>'
}
function selectCard(x){
 if(!mine()||game.challenge)return
 const g=game
 if(!rackCards().includes(x))return
 if(x===selected){selected=null;second=null;SFX.cancel();render();return}
 else if(pairMode&&selected!=null){
   if(!G.same(x,selected)){SFX.softClick();tip('第二张要跟第一张同色或同图。');return}
   if(second===x){second=null;SFX.cancel();render();return}
   second=x
 }else{
   if(!g.offer&&!G.fits(g.lock,x)){SFX.softClick();tip('这次'+G.label(g.lock)+'，也可以点牌堆摸牌。');return}
   if(pairMode&&!G.canPair(g,x)){SFX.softClick();tip('这张牌暂时找不到搭档。');return}
   selected=x;second=null
 }
 SFX.select();render()
}
function switchPair(){
 if(!free())return
 if(pairMode){resetPick();SFX.cancel();render();return}
 if(selected!=null&&!G.canPair(game,selected)){resetPick();tip('换一张有搭档的牌吧。')}
 pairMode=true;SFX.softClick();render()
}
function reorder(x,to){
 const p=game.people[game.turn],from=p.hand.indexOf(x)
 if(from<0||from===to)return
 p.hand.splice(from,1);p.hand.splice(to,0,x);SFX.select();renderHand()
}
function sortHand(){
 if(!free())return
 const methods=[x=>G.col(x)*4+G.shape(x),x=>G.shape(x)*4+G.col(x)]
 const value=methods[sorting]
 game.people[game.turn].hand.sort((x,y)=>value(x)-value(y))
 tip(sorting?'按图案排好了':'按颜色排好了',850);sorting=1-sorting;SFX.sort();renderHand()
}
function logWord(a){
 const n=who(a.who)
 if(a.type==='pass')return n+'顺延，下一家待摸 '+a.after+' 张'
 if(a.type==='draw')return n+'摸了 '+a.num+' 张，限制解除'
 if(a.type==='check')return n+'质疑'+(a.ok?'成功':'失败')+'，'+who(a.to)+'摸了 '+a.num+' 张'
 if(a.helper!=null)return who(a.helper)+'替'+n+'出了一张'+G.name(a.cards[0])
 return n+(a.cards.length>1?'连出 ':'出了 ')+a.cards.map(G.name).join('、')+(a.left===0?'，手牌清空':a.set?'，'+G.label(a.set):'，下家自由出牌')
}
function play(a){
 if(phase!=='game'||pendingEnd)return
 if(Net.room)return Net.send('play',{action:a})
 clearTimeout(delay)
 const g=game,whoAct=actor(),fromHuman=!g.people[whoAct].bot,iv=version
 const source=fromHuman?$('rack').querySelector('[data-card="'+a.first+'"]'):null
 const loc=source?rect(source):pos(g.turn)
 const e=G.action(g,a)
 resetPick()
 if(a.type==='ask'||a.type==='accept'){SFX.softClick();route();return}
 if(a.type==='play'){
   SFX.play(false);fly(face(a.first),loc,board(),290/pace,fromHuman?1:.75)
   if(a.second!=null){
    fly(face(a.second),loc,board(),300/pace,.85,105/pace)
    setTimeout(()=>{if(version===iv)SFX.play(true)},105/pace)
   }
   if(e.left===1)setTimeout(()=>{if(version===iv)SFX.lastCard()},190/pace)
 }else if(a.type==='draw'||a.type==='check'){
   if(a.type==='check')SFX.challenge(e.ok)
   const count=Math.min(6,e.num)
   for(let j=0;j<count;j++){
    const wait=j*68/pace
    fly(back(),deckPoint(),pos(e.to??e.who),260/pace,.73,wait)
    setTimeout(()=>{if(version===iv)SFX.draw(j,e.num)},wait)
   }
 }else{
   SFX.pass(e.after)
 }
 publicNote=logWord(e)
 if(a.type==='check'){tip(publicNote,1500)}
 if(g.winner>=0){
   pendingEnd=true;render();$('caption').textContent=who(g.winner)+'出完了！'
   SFX.win(g.winner===personAt)
   setTimeout(()=>{if(version===iv){phase='end';pendingEnd=false;results()}},reduced?100:840);return
 }
 route()
}
function boot(){
 $('wood').innerHTML=tableArt()
 for(const id of ['manual','menu','history'])$(id).innerHTML=icon(id)
 $('chair').onclick=()=>{SFX.click();newRound(true,true)}
 $('skip').onclick=()=>{SFX.softClick();endOpening()}
 $('manual').onclick=()=>{SFX.click();helpSheet()}
 $('history').onclick=()=>{SFX.click();historySheet()}
 $('config').onclick=()=>{SFX.click();phase==='lobby'?setup():mainMenu()}
 $('menu').onclick=()=>{SFX.click();mainMenu()}
 $('speed').onclick=()=>{pace=pace===1?2:pace===2?3:1;SFX.softClick();header();schedule()}
 $('sound').onclick=()=>{mute=!mute;SFX.setMuted(mute);if(!mute)SFX.click();header()}
 $('close').onclick=()=>{SFX.softClick();closeSheet()}
 $('sheet').addEventListener('cancel',e=>{e.preventDefault();closeSheet()})
 if(typeof attachSheetLightDismiss==='function')attachSheetLightDismiss()
 document.addEventListener('visibilitychange',schedule)
 document.addEventListener('pointerdown',()=>SFX.unlock(),{passive:true})
 document.addEventListener('keydown',()=>SFX.unlock(),{passive:true})
 $('rack').addEventListener('pointerover',e=>{
  const c=e.target.closest('.card.ready:not(:disabled)')
  if(c&&e.pointerType!=='touch')SFX.hover()
 })
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-act]')
   if(!b||b.disabled)return
   const act=b.dataset.act
   if(act.startsWith('class-')){SFX.softClick();Classroom.click(act.slice(6));return}
   if(act.startsWith('net-')){SFX.softClick();Net.click(act.slice(4));return}
   if(b.closest('#sheet')){panelAct(act);return}
   if(phase!=='game')return
   if(act.startsWith('seat-')){SFX.click();seatSheet(+act.split('-')[1]);return}
   if(act.startsWith('note-')){SFX.click();ruleSheet(+act.split('-')[1]);return}
   if(!mine())return
   if(act==='sort')sortHand()
   if(act==='ask'){SFX.click();askSheet()}
   if(act==='pair')switchPair()
   if(act==='cancel'){resetPick();SFX.cancel();render()}
   if(act==='finishpair'&&second!=null)play({type:'play',first:selected,second})
   if(act.startsWith('limit-')&&selected!=null)play({type:'play',first:selected,by:act.slice(-1)})
   if(['draw','pass','accept','check'].includes(act))play({type:act})
 })
 $('rack').addEventListener('click',e=>{
   const b=e.target.closest('[data-card]')
   if(b&&!b.disabled&&e.detail===0)selectCard(+b.dataset.card)
 })
 $('rack').addEventListener('pointerdown',e=>{
   const b=e.target.closest('[data-card]')
   if(!b||b.disabled||e.button!==0||drag)return
   b.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,el:b,x:e.clientX,y:e.clientY,c:+b.dataset.card}
 })
 document.addEventListener('pointermove',e=>{
   const b=$('stage').getBoundingClientRect()
   if(phase==='lobby'||mine())gaze((e.clientX-b.x)/zoom)
   if(!drag||drag.id!==e.pointerId)return
   if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){
     drag.ghost=document.createElement('div');drag.ghost.className='fly';drag.ghost.innerHTML=face(drag.c)
     $('fx').append(drag.ghost);drag.el.classList.add('dragging')
   }
   if(drag.ghost)drag.ghost.style.transform='translate('+(e.clientX-b.x)/zoom+'px,'+(e.clientY-b.y)/zoom+'px) translate(-50%,-50%) rotate(-4deg)'
 })
 document.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return
   const d=drag;drag=null;d.el.classList.remove('dragging')
   if(!d.ghost){selectCard(d.c);return}
   d.ghost.remove()
   if(!mine())return
   const r=$('rack').getBoundingClientRect()
   if(e.clientY<r.top-12*zoom){if(d.c!==selected&&d.c!==second)selectCard(d.c)}
   else if(!game.offer&&Math.abs(e.clientX-d.x)>12){
     const h=game.people[game.turn].hand
     const target=[...$('rack').children].sort((a,b)=>{
       const dist=el=>Math.abs(el.getBoundingClientRect().x+el.getBoundingClientRect().width/2-e.clientX)
       return dist(a)-dist(b)
     })[0]
     reorder(d.c,h.indexOf(+target.dataset.card))
   }
 })
 document.addEventListener('pointercancel',()=>{if(drag){drag.el.classList.remove('dragging');drag.ghost?.remove();drag=null}})
 document.addEventListener('keydown',e=>{
   if($('sheet').open)return
   if(e.key==='Escape'&&mine()){resetPick();SFX.cancel();render()}
   if(phase==='dealing'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();SFX.softClick();endOpening()}
 })
 window.addEventListener('resize',resize);resize();lobby()
}
