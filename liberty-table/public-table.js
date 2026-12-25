/* 大屏只收到公共牌面、人数和统计汇总。与单人演示共用这份白名单。 */
function tableSummary(r){
 const g=r.game,b={num:r.num,phase:r.state,friends:r.friends,n:r.config.n,
  seats:r.seats.map(({cap,away,bot})=>({cap,away,bot})),nextRules:r.config.laws}
 if(!g)return b
 const {round,step,lock,cost,winner,turn}=g
 Object.assign(b,{round,step,lock,cost,winner,turn,actor:g.offer?.to??turn,
  asking:!!g.offer,checking:!!g.challenge,top:g.discard.at(-1),rules:g.cfg.laws,mode:g.cfg.mode,
  peak:0,draws:0,passes:0,choices:0,events:[]})
 for(let j=0;j<g.people.length;j++){
  const p=g.people[j]
  Object.assign(b.seats[j],{count:p.hand.length,pair:p.pair,
   left:b.rules.includes(3)?Math.min(g.pool,2-p.used):p.credit})
  b.choices+=p.stats.options
 }
 for(const a of g.log){
  if(a.type==='pass')b.passes++
  if(a.type==='draw'||a.type==='check'){
   b.draws+=a.num
   if(a.num>b.peak){b.peak=a.num;b.taker=a.to??a.who;b.chain=a.type==='draw'?a.cost-1:0}
  }
 }
 b.events=g.log.slice(-4).map(({type,step,who,cards,set,helper,num,after,to,ok})=>({type,step,who,cards,set,helper,num,after,to,ok}))
 if(r.proposal){
  const p=r.proposal
  b.ballot={desc:p.desc,done:p.votes.filter(v=>v!=null).length,total:r.seats.filter(s=>!s.bot).length}
 }
 const last=r.book.at(-1)
 if(last&&last.round===round)b.result={desc:last.desc,pass:last.pass,yes:last.votes.filter(Boolean).length,no:last.votes.filter(v=>v===false).length}
 return b
}
if(typeof module!=='undefined')module.exports={tableSummary}
