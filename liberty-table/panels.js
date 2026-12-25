let onExit=null,draft=null,proposal=null,panelKind='',sheetClosing=0,supportsDisplayTransition
function canTransitionDisplay(){
 if(supportsDisplayTransition!==undefined)return supportsDisplayTransition
 if(!window.CSS?.supports?.('transition-behavior','allow-discrete')||!document.body)return false
 const probe=document.createElement('div')
 probe.style.cssText='transition:display 1s allow-discrete!important;display:block;'
 document.body.appendChild(probe)
 getComputedStyle(probe).display
 probe.style.display='none'
 supportsDisplayTransition=getComputedStyle(probe).display==='block'
 probe.remove()
 return supportsDisplayTransition
}
function supportsTopLayerExit(){
 return window.CSS?.supports?.('overlay','auto')&&canTransitionDisplay()
}
function attachSheetLightDismiss(){
 const el=$('sheet')
 if(!el||'closedBy' in HTMLDialogElement.prototype)return
 el.addEventListener('click',e=>{
  if(e.target!==el||el.getAttribute('closedby')==='none')return
  const r=el.getBoundingClientRect()
  const inside=r.top<=e.clientY&&e.clientY<=r.top+r.height&&r.left<=e.clientX&&e.clientX<=r.left+r.width
  if(!inside)closeSheet()
 })
}
function closeDialogEl(el){
 if(!el.open)return
 if(supportsTopLayerExit()||reduced){
  el.removeAttribute('data-closing')
  el.close()
  return
 }
 const token=++sheetClosing
 el.setAttribute('data-closing','')
 const anims=el.getAnimations({subtree:true})
 if(!anims.length){el.removeAttribute('data-closing');el.close();return}
 Promise.race([
  Promise.allSettled(anims.map(a=>a.finished)),
  new Promise(r=>setTimeout(r,320))
 ]).then(()=>{
  if(token!==sheetClosing||!el.hasAttribute('data-closing'))return
  el.removeAttribute('data-closing')
  if(el.open)el.close()
 })
}
function dismiss(){
 const el=$('sheet'),wasOpen=el.open&&!el.hasAttribute('data-closing')
 onExit=null;manualPause=false;panelKind='';$('roomMessage').hidden=true
 if(wasOpen){SFX.sheetClose();closeDialogEl(el)}
 schedule()
}
function closeSheet(){
 if(onExit){const exit=onExit;onExit=null;exit();return}
 dismiss()
}
function sheet(title,html,buttons='',exit=null,force=false){
 if(phase==='dealing'||pendingEnd)return
 const el=$('sheet')
 sheetClosing++
 el.removeAttribute('data-closing')
 const openingNow=!el.open
 $('roomMessage').hidden=true
 clearTimeout(delay);manualPause=true;onExit=exit
 $('sheetTitle').textContent=title;$('content').innerHTML=html;$('foot').innerHTML=buttons
 $('close').hidden=force
 el.setAttribute('closedby',force?'none':'any')
 if(openingNow){el.showModal();SFX.sheetOpen()}
 $('content').scrollTop=0
}
const opt=(text,key,active=false,disabled=false)=>'<button class="opt'+(active?' sel':'')+'" data-act="'+key+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
function ruleRow(j,config,key,label){
 return '<button class="rule '+(config.laws.includes(j)?'on':'')+'" data-act="'+key+'"><span><b>'+G.rules[j][0]+'</b><small>'+G.rules[j][1]+'</small></span><em>'+label+'</em></button>'
}
function setup(refresh=true,online=false){
 if(refresh){draft=JSON.parse(JSON.stringify(conf));draft.humans=1;Net.creating=online}
 const multi=Net.creating
 const d=draft
 function options(title,array,prop,base=0){
   return '<div class="field"><h3>'+title+'</h3><div class="opts">'+array.map((t,j)=>opt(t,'set-'+prop+'-'+(base+j),Number(d[prop])===j+base)).join('')+'</div></div>'
 }
 const label=multi?'每人一台手机，扫码入座。开局时空位由 AI 补上。':'你和 '+(d.n-1)+' 位 AI 牌友。想和同学一起玩，请在首页点「组一桌」。'
 const lawText=d.laws.map(j=>G.rules[j][0]).join('、')||'基础桌规'
 const last=d.mode===0?'每人 7 张牌，各有一次顺延和连出。':d.mode===1?'两人分别拿 6 张和 8 张牌，其他人各 7 张。':'每人 7 张牌。两人分别能顺延 2 次和 0 次，其他人各 1 次。'
 sheet(multi?'组一桌':'自己玩',
 options('共几人',[2,3,4,5,6],'n',2)+
 '<p class="sub">'+label+'</p>'+
 options('起点',roles,'mode')+'<p class="sub">'+last+'</p>'+
 (!multi?options('改规矩',['由我决定','与 AI 投票'],'council'):'<p class="sub">每人一票，超过半数赞成才改规矩。AI 不投票。</p>')+
 '<div class="field"><h3>你的帽子</h3><div class="opts">'+cast.map(([name,_,c],j)=>opt('<i class="cap-dot" style="background:'+c+'"></i><span style="color:'+c+'">'+name+'</span>','set-cap-'+j,d.cap===j)).join('')+'</div></div>'+
 '<button class="rule" data-act="initial-laws"><span><b>开局桌规</b><small>'+lawText+'</small></span><em>挑选 ›</em></button>',
 multi?hand('创建房间','net-make','gold','',true):hand('就这样坐','save','gold','',true)+hand('直接开局','quick','mint'))
}
function initialLaws(){
 sheet('挑选开局桌规','<p>最多选两条。不选就按基础玩法开局。</p>'+G.rules.map((r,i)=>ruleRow(i,draft,'initlaw-'+i,draft.laws.includes(i)?'✓ 已选':draft.laws.length<2?'加入':'已选两条')).join(''),hand('选好了','toset','gold'),()=>setup(false))
}
function mainMenu(){
 if(phase==='end'){results();return}
 if(Net.room)return Net.menu()
 sheet('歇一会儿','<p>第 '+game.round+' 局　'+conf.n+' 人桌　'+roles[conf.mode]+'</p><p class="sub">在这里看规则、翻记录时，AI 会等你。</p>'+
 '<div class="opts">'+opt('怎么玩','help')+opt('牌局记录','records')+opt('桌规簿','book')+'</div>',
 hand('继续这局','close','gold')+hand('重新组桌','restart'))
}
function helpSheet(){
 sheet('怎么玩','<p><b>先把手里的图案牌出完，就赢了。</b> 每张牌都有一种颜色和一个图案。顺延和连出不计入手牌。</p>'+
 '<div class="field"><div style="width:54px">'+face(5)+'</div><div style="flex:1"><b>先点牌，再给下家留条件</b><p>比如你出了蓝色月亮，可以让下一位只接蓝色，或只接月亮。</p></div></div>'+
 '<h3>轮到你时</h3><p>点一张上浮的牌，选色或选图。再点这张可撤回。也可以点牌堆摸牌，结束回合，下家自由出牌。</p>'+
 '<h3>'+icon('pass')+' 顺延</h3><p>把限定留给下家，待摸数量加 1。谁接上了牌，累积负担就清零。即使有牌能出，也可以顺延。</p>'+
 '<h3>'+icon('pair')+' 连出</h3><p>点「连出」，选一张能接的牌，再选一张与它同色或同图的牌。下家可以自由出牌。连出后至少留一张。</p>'+
 '<h3>看牌与改规矩</h3><p>拖动手牌可以理牌，往桌心拖可以选牌。点对方的小人看最近动作。打完一局后，可以改一条桌规再玩。</p>'+
 '<p class="sub">四种颜色，各有四种图案，每种组合 4 张。牌堆用尽会洗回已打出的牌。附加桌规优先于基础规则。</p>'+
 (phase==='game'?activeDetails():''),
 hand('明白了','close','gold'),phase==='end'?results:null)
}
function activeDetails(){
 return '<h3>这桌的规矩</h3><p>'+roles[conf.mode]+' · '+(conf.laws.length?conf.laws.map(j=>G.rules[j][0]).join('、'):'基础玩法')+'</p>'+
 conf.laws.map(j=>'<p><b>'+G.rules[j][0]+'　</b>'+G.rules[j][1]+'</p>').join('')
}
function askSheet(){
 sheet('想请谁帮忙？','<p>对方将从你手中随机抽出的三张牌里选一张打出，免除当前限制。对方决定留下什么条件。每人每局一次。</p><div class="opts">'+
 G.range(game.n).filter(i=>i!==game.turn).map(i=>opt(who(i),'askto-'+i)).join('')+'</div>',hand('我再想想','close'))
}
function seatSheet(i){
 const p=game.people[i]
 const hist=game.log.filter(e=>e.who===i).slice(-6).reverse()
 sheet(who(i)+'的牌桌记录','<div class="medal"><canvas id="guest"></canvas><div><b>手牌 '+p.hand.length+' 张</b><p>可顺延 '+G.remain(game,i)+' 次　连出 '+Number(p.pair)+' 次</p></div></div>'+
 (p.bot?'<p>'+cast[avatar(i)][3]+'</p>':'')+'<h3>最近动作</h3>'+
 (hist.map(e=>'<p>第 '+(e.step+1)+' 手　'+(e.prior?G.label(e.prior)+'，':'')+logWord(e)+'</p>').join('')||'<p>还没有出过牌。</p>')+
 '<p class="sub">有牌也能主动摸牌。别太快认定对方缺哪种牌。</p>',hand('回到牌桌','close','gold'))
 person($('guest'),i,cast[avatar(i)][1],'neutral','front',0,p.hand.length)
}
function historySheet(){
 const g=game,over=g.winner!==-1
 const tbl=over?'<table><tr><th>席位</th><th>余牌</th><th>多选</th><th>无牌摸</th><th>顺延</th><th>连出</th></tr>'+
 g.people.map((p,i)=>'<tr><td>'+who(i)+'</td><td>'+p.hand.length+'</td><td>'+p.stats.options+'</td><td>'+p.stats.forced+'</td><td>'+p.stats.passes+'</td><td>'+p.stats.doubles+'</td></tr>').join('')+'</table><p class="sub">「多选」统计能出至少两种不同图案牌的回合。「无牌摸」统计没有合法图案牌而摸牌的回合。同款牌只算一种选择。</p>':''
 sheet('第 '+g.round+' 局 · '+g.step+' 手',tbl+
 '<div class="field"><h3>从最近一手看起</h3>'+opt('翻桌规簿','book')+'</div>'+
 (g.log.slice().reverse().map(e=>'<div class="line"><span>'+logWord(e)+'</span><small>#'+(e.step+1)+'</small></div>').join('')||'<p>还没出第一张牌。</p>'),hand('看完了','close','gold'),over?results:null)
}
function voteText(r){
 return r.votes.map((v,i)=>v==null?'':'<span style="color:'+cast[avatar(i)][2]+'">'+who(i)+(v?' ✓':' ×')+'</span>').join('')
}
function bookHtml(filter=-1){
 const old=votesLog.filter(v=>filter<0||v.key===filter||v.drop===filter).slice().reverse()
 return (old.length?old.map(r=>'<blockquote>第 '+r.round+' 局后　'+who(r.sponsor)+'提议'+r.desc+'，'+(r.pass?'通过':'未通过')+'<br><div class="votes">'+voteText(r)+'</div></blockquote>').join(''):'<p class="sub">这桌还没有相关的改动记录。</p>')
}
function ruleSheet(j){
 const more=['同一项限定最多传一次。有人出牌并重新限定后，再从零计数。','打出两张牌后，下一位仍然可以随便出。','要在接牌前决定是否质疑。查对了，顺延者摸累计张数，你自由出牌。查错了，你额外摸一张，再处理原限制。','每人最多从公共池取两次。即使是「不同权利」，起手机会也会全部投入池中。','回合开始手牌达到 9 张时可用。由对方从随机三张中选一张，不能同时连出。']
 sheet(G.rules[j][0],'<p>'+G.rules[j][1]+'</p><p>'+more[j]+'</p>'+bookHtml(j),hand('明白了','close','gold'))
}
function book(){
 sheet('这桌的规矩',activeDetails()+'<h3>历次表决</h3>'+bookHtml(),hand('合上','close','gold'),phase==='end'?results:null)
}
function highlights(){
 const g=game,all=g.log,ev=[],flag=new Set()
 function add(key,txt){if(!flag.has(key)){ev.push(txt);flag.add(key)}}
 const loops=all.filter(e=>e.cost>1&&e.prior?.from===e.who&&e.type!=='check')
 if(loops.length){
   const e=loops[0]
   add('loop','第 '+(e.step+1)+' 手，'+who(e.who)+'自己定下的「'+G.label(e.prior)+'」绕回了面前。'+(e.type==='draw'?'最后自己摸了 '+e.num+' 张。':e.type==='pass'?'又顺延了一次。':'这次自己接住了。'))
 }
 const v=votesLog.slice().reverse().find(r=>r.key===0&&r.pass&&!r.remove)
 const z=g.people.findIndex((p,i)=>p.stats.blocked>0&&v?.votes[i])
 if(z>=0)add('vote',who(z)+'投票支持「到此为止」。这局有 '+g.people[z].stats.blocked+' 次手里还留着顺延机会，却不能再往下传。')
 const hit=all.find(e=>e.type==='check')
 if(hit)add('check',logWord(hit)+'。'+(hit.ok?'原来当时有牌能接。':'原来那一手真的没法接。'))
 const peak=all.filter(x=>x.type==='draw'&&x.num>1).sort((a,b)=>b.num-a.num)[0]
 if(peak&&!loops.includes(peak))add('peak','第 '+(peak.step+1)+' 手，'+(peak.cost-1)+' 次顺延落在'+who(peak.who)+'面前，'+who(peak.who)+'摸了 '+peak.num+' 张。')
 const helper=all.find(e=>e.helper!=null)
 if(helper)add('help',logWord(helper)+'，那一手原本待摸 '+helper.cost+' 张。')
 const save=all.filter(e=>e.type==='play'&&e.cost>1).sort((a,b)=>b.cost-a.cost)[0]
 if(save&&!loops.includes(save))add('save','轮到'+who(save.who)+'时已经要摸 '+save.cost+' 张。'+G.name(save.cards[0])+'一落桌，负担就清零了。')
 const prev=all.at(-2)
 if(prev?.cards?.length===2)add('pair',who(prev.who)+'刚连出两张，就把最后一次自由出牌的机会留给了'+who(g.winner)+'。')
 const max=g.people.slice().sort((a,b)=>b.stats.options-a.stats.options)[0],w=g.people[g.winner]
 if(max.stats.options>w.stats.options)add('choice',who(g.people.indexOf(max))+'有 '+max.stats.options+' 次能在多种牌里挑选。赢下这局的'+who(g.winner)+'有 '+w.stats.options+' 次。')
 const me=g.people[personAt].stats
 add('self','你一共行动了 '+me.turns+' 次，其中 '+me.options+' 次有多种牌可选。'+(me.forced?'有 '+me.forced+' 次因接不上而摸牌。':'没有一次因接不上而摸牌。'))
 const players=new Set(all.filter(a=>a.type==='pass').map(a=>a.who))
 add('all','这桌有 '+players.size+' 个人选择过顺延，合计把负担往后传了 '+all.filter(e=>e.type==='pass').length+' 次。')
 return ev.slice(0,2)
}
function results(){
 if(Net.room)return Net.results()
 const g=game,i=g.winner
 if(i<0)return
 const nextMode=roles[conf.mode]+(conf.mode?'，身份轮换':'')
 sheet('第 '+g.round+' 局 · 收牌','<div class="medal"><canvas id="winner"></canvas><h3 class="highlight">'+(titleOf(i)==='你'?'你赢了！':titleOf(i)+'赢了！')+'</h3></div>'+
 highlights().map(t=>'<blockquote>'+t+'</blockquote>').join('')+
 '<div class="field"><h3>下一局</h3>'+opt(nextMode+' ›','mode')+'<span class="sub">'+(conf.laws.map(j=>G.rules[j][0]).join(' · ')||'基础桌规')+'</span></div>'+
 '<div class="opts">'+opt('本局记录','records')+opt('桌规簿','book')+opt('重新组桌','reset')+'</div>',
 hand('再来一局','again','gold','',true)+hand('改改规矩','council','mint',lawChanged?'disabled':'')+hand('聊聊自由','ending-0'),()=>{},true)
 person($('winner'),i,cast[avatar(i)][1],'happy','front')
}
function chooseMode(){
 sheet('下局从哪里开始？','<p>先选起点，再分身份。沿用上一局的不对称起点时，每个身份顺时针轮换一位。</p>'+
 roles.map((name,j)=>'<button class="rule" data-act="mode-'+j+'"><span><b>'+name+'</b><small>'+['每人 7 张，顺延和连出各一次。','一人 6 张，一人 8 张，其他人 7 张。','一人可顺延两次，一人不能顺延，其他人各一次。'][j]+'</small></span><em>'+(conf.mode===j?'✓':'选择')+'</em></button>').join('')+
 (conf.laws.includes(3)?'<p class="sub">这桌的顺延已共用，选不同权利也会汇入公共池。</p>':''),hand('回去','result'),results)
}
function council(){
 proposal=null
 const max=Math.max(...game.log.map(e=>e.cost)),no=game.people.reduce((n,p)=>n+p.stats.forced,0)
 const intro=max>=3?'这局最高累积到待摸 '+max+' 张。还要让顺延一直传下去吗？':no?'这局有 '+no+' 次因为接不上而摸牌。要放宽限定吗？':'想试试另一种玩法吗？'
 sheet('下一局，改一条规矩', '<p>'+intro+'</p><p class="sub">每局之间可以修改一次，桌面最多保留两条。先决定规则，再分身份。</p>'+
 G.rules.map((a,j)=>ruleRow(j,conf,'law-'+j,conf.laws.includes(j)?'提议废除':conf.laws.length>=2?'替换…':'提议加入')).join(''),hand('沿用原规矩','result'),results)
}
function propose(key,drop=-1){
 const remove=conf.laws.includes(key)
 if(!remove&&conf.laws.length===2&&drop<0){
   sheet('替换哪一条？','<p>把一条现有规矩换成「'+G.rules[key][0]+'」。</p>'+conf.laws.map(i=>ruleRow(i,conf,'instead-'+key+'-'+i,'换掉')).join(''),hand('返回','council'),council);return
 }
 const desc=(remove?'废除':'加入')+'「'+G.rules[key][0]+'」'+(drop>=0?'并撤下「'+G.rules[drop][0]+'」':'')
 proposal={key,remove,drop,desc,sponsor:0,votes:[],round:game.round}
 if(Net.room)return Net.confirmRule(proposal)
 const v=conf.humans===1&&conf.council?conf.n:conf.humans
 sheet(desc,'<p>'+G.rules[key][1]+'</p><p class="sub">'+(v===1?'由你决定。下局开始生效。':'超过半数赞成才通过，需要 '+(Math.floor(v/2)+1)+' 票。平票沿用原规矩。')+'</p>',
 hand('再看看','council')+hand(v===1?'确定修改':'开始投票','ballot','gold'),council)
}
function ballot(){
 const p=proposal,i=p.votes.length
 if(conf.humans===1&&!conf.council){p.votes=[true];finishVote();return}
 if(i===conf.humans){finishVote();return}
 sheet(who(i)+'的选票','<p class="quote">'+p.desc+'</p><p>'+G.rules[p.key][1]+'</p>',hand('赞成','vote-1','mint')+hand('反对','vote-0','pink'),()=>{},true)
}
function finishVote(){
 const p=proposal
 if(conf.humans===1&&conf.council){
   for(let i=1;i<conf.n;i++){
     const s=game.people[i].stats
     const likely=[s.taken>=3?.8:.43,s.forced>=2?.73:.4,s.passes===0?.72:.35,s.passes>=1?.63:.47,s.taken>2?.8:.44][p.key]
     p.votes.push((Math.random()<likely)!==p.remove)
   }
 }
 p.pass=p.votes.filter(Boolean).length>p.votes.length/2
 if(p.pass){
   conf.laws=conf.laws.filter(j=>j!==p.key&&j!==p.drop)
   if(!p.remove)conf.laws.push(p.key)
 }
 votesLog.push(p);lawChanged=true
 SFX.vote(p.pass)
 sheet(p.pass?'下局生效':'沿用原规矩','<p class="quote">'+p.desc+'</p><div class="votes">'+voteText(p)+'</div><p class="sceneText">提议人 · '+who(p.sponsor)+'</p>',
 hand('回到结算','result')+hand('再来一局','again','gold','',true),results)
}
function ending(i){
 const data=[
 ['出牌以后','<p class="quote">你选了一张牌，<br>也替下一个人划了一道线。</p><blockquote>'+highlights()[0]+'</blockquote><p class="sceneText">有时，你给自己留的退路，恰好落到了别人肩上。</p>'],
 ['还记得开局时的那句话吗？','<div class="sceneText">至于出哪一张……</div><p class="quote" style="font-size:40px;letter-spacing:.04em">全凭自愿。</p><p class="sceneText">你有几次能选自己想出的牌？<br>又有几次，只想赶紧把这一手接过去？</p>'],
 ['从牌桌到门外','<img src="'+finalImage+'" alt="图书馆门前的台阶和无障碍坡道"><p class="sceneText">一扇向所有人敞开的门，<br>如果门前只有一段高高的台阶，<br>每个人都能自由地走进去吗？</p><p class="sub">《全凭自愿》　Liberty · 自由篇</p>']
 ]
 sheet(data[i][0],data[i][1],(i?hand('上一页','ending-'+(i-1)):'')+(i===2?hand('回到牌桌','result','gold'):hand('继续','ending-'+(i+1),'gold')),results)
}
function panelAct(a){
 const [t,b,c]=a.split('-'),j=+b
 if(t==='close'){SFX.softClick();return closeSheet()}
 if(t==='set'){
   SFX.softClick()
   draft[b]=+c;draft.humans=Math.min(draft.humans,draft.n);setup(false);return
 }
 if(a==='initial-laws'){SFX.click();initialLaws();return}
 if(t==='initlaw'){
   SFX.softClick()
   if(draft.laws.includes(j))draft.laws=draft.laws.filter(i=>i!==j)
   else if(draft.laws.length<2)draft.laws.push(j)
   initialLaws();return
 }
 if(a==='toset'){SFX.click();setup(false);return}
 if(a==='save'||a==='quick'){
   SFX.click();conf=draft;dismiss();lobby();if(a==='quick')newRound(true);return
 }
 if(a==='help'){SFX.click();helpSheet();return}
 if(a==='records'){SFX.click();historySheet();return}
 if(a==='book'){SFX.click();book();return}
 if(t==='askto'){SFX.click();dismiss();play({type:'ask',to:j});return}
 if(a==='restart'){SFX.click();sheet('重新组桌？','<p>本局还没结束。重新组桌会清除本桌的手牌和表决记录。</p>',hand('继续玩','close')+hand('重新组桌','reset','gold'));return}
 if(a==='reset'){SFX.click();dismiss();votesLog=[];lobby();setup();return}
 if(a==='result'){SFX.softClick();results();return}
 if(a==='mode'){SFX.click();chooseMode();return}
 if(t==='mode'){SFX.softClick();if(Net.room)return Net.send('mode',{mode:j});conf.mode=j;results();return}
 if(a==='again'){SFX.click();dismiss();newRound();return}
 if(a==='council'){SFX.click();council();return}
 if(t==='law'){SFX.click();propose(j);return}
 if(t==='instead'){SFX.click();propose(j,+c);return}
 if(a==='ballot'){SFX.click();ballot();return}
 if(t==='vote'){SFX.softClick();proposal.votes.push(!!j);ballot();return}
 if(t==='ending'){SFX.softClick();ending(j)}
}
