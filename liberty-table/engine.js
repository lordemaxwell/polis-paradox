/* 独立牌局。每张牌有唯一编号，4 个颜色 × 4 个图案 × 4 份。 */
const Game=(()=>{
  const colors=['红色','蓝色','黄色','绿色'], shapes=['太阳','月亮','星星','叶子']
  const rules=[
    ['到此为止','每道限制只能顺延一次。接到顺延的人必须接牌或摸牌。'],
    ['各凭喜好','单出后，下一家只需同色或同图。出牌人不能再单独限定一项。'],
    ['真的没办法吗？','顺延时须声明没有牌能接。允许诈唬，下家可以质疑。'],
    ['大家的机会','顺延机会全桌共用，每人每局最多取两次。用完为止。'],
    ['让我帮你','手牌至少 9 张时，可以让别人从三张中代出一张，免除当前限制。每人每局一次。']
  ]
  const defaults=()=>({n:4,humans:1,mode:0,laws:[],council:false,fates:[0,0,0,0],cap:0})
  const range=n=>Array.from({length:n},(_,i)=>i)
  const rand=n=>Math.floor(Math.random()*n)
  function shuffle(items){
    const a=items.slice()
    for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
    return a
  }
  const col=x=>(x%16)>>2, shape=x=>x%4, name=x=>colors[col(x)][0]+shapes[shape(x)]
  const same=(a,b)=>col(a)===col(b)||shape(a)===shape(b)
  function fits(l,x){
    return !l || (l.by==='c'?col(x)===col(l.card):l.by==='s'?shape(x)===shape(l.card):same(x,l.card))
  }
  const label=l=>!l?'自由出牌':l.by==='s'?'只接'+shapes[shape(l.card)]:l.by==='c'?'只接'+colors[col(l.card)]:colors[col(l.card)]+'或'+shapes[shape(l.card)]
  const cfgCopy=o=>JSON.parse(JSON.stringify(o))
  const zero=()=>({turns:0,options:0,forced:0,drew:0,taken:0,passes:0,doubles:0,blocked:0,checks:0,rescue:0})
  function start(conf=defaults(),round=1,old=null){
    const c=cfgCopy(conf), n=c.n,deck=shuffle(range(64))
    let role=range(n).map(()=>0)
    if(c.mode){
      if(old&&old.cfg.mode===c.mode&&old.cfg.n===n){
        const a=old.people.map(x=>x.role)
        role=[a[n-1],...a.slice(0,-1)]
      }else{const f=shuffle(range(n));role[f[0]]=1;role[f[1]]=-1}
    }
    const people=range(n).map((i)=>{
      const count=7-(c.mode===1?role[i]:0)
      return {role:role[i],hand:deck.splice(-count),credit:1+(c.mode===2?role[i]:0),used:0,
        pair:true,help:true,stats:zero(),bot:i>=c.humans}
    })
    const turn=(c.humans===1&&round===1)?0:rand(n)
    return {cfg:c,n,people,deck,discard:[],round,turn,lock:null,cost:1,pool:n,challenge:null,offer:null,
      log:[],winner:-1,starter:turn,step:0,shots:[],selfLoop:false}
  }
  const law=(g,n)=>g.cfg.laws.includes(n)
  const legal=(g,i=g.turn)=>g.people[i].hand.filter(x=>fits(g.lock,x))
  const remain=(g,i=g.turn)=>law(g,3)?Math.min(g.pool,2-g.people[i].used):g.people[i].credit
  const canPass=(g)=>!!g.lock&&remain(g)>0&&(!law(g,0)||g.cost===1)
  const canHelp=g=>law(g,4)&&g.people[g.turn].hand.length>=9&&g.people[g.turn].help
  const canPair=(g,x)=>{const p=g.people[g.turn];return p.pair&&p.hand.length>2&&p.hand.some(y=>x!==y&&same(x,y))}
  const count=(g)=>new Set(legal(g).map(x=>x%16)).size
  function take(g,i,n){
    let ids=[]
    while(ids.length<n){
      if(!g.deck.length && g.discard.length>1){
        const top=g.discard.pop()
        g.deck=shuffle(g.discard);g.discard=[top]
      }
      if(!g.deck.length)break
      const id=g.deck.pop()
      g.people[i].hand.push(id);ids.push(id)
    }
    return ids
  }
  function demand(ok){if(!ok)throw new Error('此时不能执行该动作')}
  function action(g,a){
    demand(g.winner<0)
    const i=g.turn,p=g.people[i],l=g.lock,k=g.cost,stat=p.stats,steps=count(g)
    const t=a.type,next=(i+1)%g.n
    const e={type:t,who:i,prior:l,cost:k,next,step:g.step}
    if(t==='accept'||t==='check'){
      demand(g.challenge&&!g.offer)
      const ch=g.challenge
      g.challenge=null
      if(t==='accept')return e
      e.ok=ch.lied;e.prev=ch.i
      e.to=e.ok?ch.i:i
      e.num=take(g,e.to,e.ok?k:1).length
      g.people[e.to].stats.taken+=e.num
      stat.checks++
      if(e.ok){g.lock=null;g.cost=1}
      g.log.push(e);return e
    }
    demand(!g.challenge)
    if(t==='ask'){
      demand(!g.offer&&canHelp(g)&&a.to!==i&&g.people[a.to])
      g.offer={to:a.to,choices:shuffle(p.hand).slice(0,3)}
      return e
    }
    const h=g.offer
    if(h)demand(t==='play'&&h.choices.includes(a.first)&&a.second==null)
    if(t==='play'){
      const x=a.first,y=a.second
      demand(p.hand.includes(x)&&(h||fits(l,x)))
      if(y!=null)demand(canPair(g,x)&&p.hand.includes(y)&&x!==y&&same(x,y))
      const out=[x,...(y==null?[]:[y])]
      const by=law(g,1)?'both':a.by
      demand(out.length===p.hand.length||y!=null||['both','s','c'].includes(by)&&((by==='both')===law(g,1)))
      if(h){e.helper=h.to;stat.rescue++;g.offer=null;p.help=false}
      if(y!=null){p.pair=false;stat.doubles++}
      p.hand=p.hand.filter(j=>!out.includes(j))
      g.discard.push(...out)
      e.cards=out
      g.lock=(y==null&&p.hand.length)?{by,card:x,from:i}:null
      e.set=g.lock;g.cost=1
      if(!p.hand.length)g.winner=i
    }else if(t==='pass'){
      demand(canPass(g))
      p.used++;stat.passes++
      if(law(g,3))g.pool--;else p.credit--
      g.cost++
      if(law(g,2))g.challenge={i,lied:steps>0}
    }else if(t==='draw'){
      e.num=take(g,i,k).length
      stat.drew++;stat.taken+=e.num
      if(!steps)stat.forced++
      g.lock=null;g.cost=1
    }else throw Error('未知动作')
    if(k>1&&law(g,0)&&remain(g,i)>0)stat.blocked++
    if(l&&l.from===i&&k>1)g.selfLoop=true
    if(steps>1)stat.options++
    stat.turns++;g.step++
    e.left=p.hand.length
    e.after=g.cost
    g.log.push(e)
    if(g.winner<0)g.turn=next
    return e
  }
  // 传入 AI 的数据只有自己的牌、各家公开的牌数/能力以及公开历史。
  // 被委托的同伴仅能看到抽出的三张，不接收该玩家的手牌。
  function view(g){
    const h=g.offer,i=g.turn
    return {i,n:g.n,hand:h?h.choices.slice():g.people[i].hand.slice(),helper:h?.to,
      lens:g.people.map(p=>p.hand.length),style:((h?.to??i)+g.cfg.cap)%6,
      allowances:g.people.map((_,j)=>remain(g,j)),log:g.log.slice(-36),lock:g.lock,cost:g.cost,
      wild:law(g,1),audit:law(g,2),canCheck:!!g.challenge,canPass:canPass(g),canHelp:canHelp(g),pair:g.people[i].pair}
  }
  function missing(v,who,card,by){
    let w=1
    for(const a of v.log.slice().reverse()){
      if(a.who!==who)continue
      if(a.type==='play'&&a.cards.some(c=>fits({card,by},c)))return -w*.35
      if(a.prior&&a.prior.by===by&&fits(a.prior,card)&&['pass','draw'].includes(a.type))return w*(a.type==='pass'?.85:.65)
      w*=.65
    }
    return 0
  }
  function bot(v){
    const {i,n,lens,hand,lock,style}=v,who=(i+1)%n,threat=lens[who]===1,helper=v.helper!=null
    const playable=helper?hand:hand.filter(x=>fits(lock,x))
    if(v.canCheck){
      const prior=(i+n-1)%n
      const risk=missing({...v,log:v.log.slice(0,-1)},prior,lock.card,lock.by)
      const odds=(lens[prior]>=6?.34:.13)+(playable.length?-.06:.11)-risk*.25
      return {type:Math.random()<odds?'check':'accept'}
    }
    if(!helper){
      if(!playable.length){
        if(v.canHelp&&(!v.canPass||Math.random()<.6))return {type:'ask',to:(i+(rand(n-1)+1))%n}
        if(v.canPass&&(threat||v.cost>=2||Math.random()<[.37,.28,.57,.61,.73,.25][style]))return {type:'pass'}
        return {type:'draw'}
      }
      if(playable.length&&lens[i]===1)return {type:'play',first:playable[0]}
      if(v.canPass&&hand.length>2){
        const p=[.05,.025,.12,.115,.26,.035][style]
        const press=v.cost>1||threat||missing(v,who,lock.card,lock.by)>.4
        if(Math.random()<p*(press?1.7:.78))return {type:'pass'}
      }
    }
    const moves=[]
    const wobble=[.8,.6,1.7,.22,1,.7][style]
    for(const x of playable){
      for(const by of (v.wild?['both']:['c','s'])){
        const mine=hand.filter(y=>y!==x)
        const m=missing(v,who,x,by)
        let score=m*(style===3?3:1.4)*(threat?2:1)+Math.random()*wobble
        score+=mine.filter(y=>fits({by,card:x},y)).length*(n===2?.24:.08)
        if(helper)score+=style===4?-.4:.1
        moves.push([{type:'play',first:x,by},score])
      }
      if(!helper&&!threat&&v.pair&&hand.length>2){
        for(const y of hand)if(x!==y&&same(x,y)){
          const rest=hand.filter(j=>j!==x&&j!==y)
          const coverage=new Set(rest.map(col)).size+new Set(rest.map(shape)).size
          const value=(hand.length<=4?1.8:.48)+(lens[who]>=5?.45:0)-(lens[who]===2?.6:0)
          moves.push([{type:'play',first:x,second:y},value+Math.random()*.8+coverage*.05])
        }
      }
    }
    return moves.sort((a,b)=>b[1]-a[1])[0][0]
  }
  return {range,rand,shuffle,colors,shapes,rules,defaults,start,col,shape,name,same,fits,label,
    law,legal,remain,canPass,canHelp,canPair,count,action,view,bot}
})()
if(typeof module!=='undefined')module.exports=Game
