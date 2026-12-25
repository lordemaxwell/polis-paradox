/* 手绘纸本与实体纸牌 Foley 音效引擎（纯 Web Audio 合成，零外部依赖） */
const SFX=(()=>{
 let ac=null,master=null,noiseBuf=null,muted=false,lastHover=0
 const pent=[261.63,293.66,329.63,392.0,440.0,523.25,587.33,659.25,783.99,1046.5]
 function ensure(){
  if(muted)return null
  const Ctor=window.AudioContext||window.webkitAudioContext
  if(!Ctor)return null
  try{
   if(!ac||ac.state==='closed'){
    ac=new Ctor()
    const comp=ac.createDynamicsCompressor()
    comp.threshold.value=-18;comp.knee.value=18;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.12
    master=ac.createGain();master.gain.value=.88
    master.connect(comp).connect(ac.destination)
    noiseBuf=null
   }
   if(ac.state==='suspended')ac.resume().catch(()=>{})
   return ac
  }catch{return null}
 }
 function getNoise(c){
  if(noiseBuf&&noiseBuf.sampleRate===c.sampleRate)return noiseBuf
  const len=Math.floor(c.sampleRate*.6)
  const buf=c.createBuffer(1,len,c.sampleRate),ch=buf.getChannelData(0)
  for(let i=0;i<len;i++)ch[i]=Math.random()*2-1
  noiseBuf=buf
  return buf
 }
 function run(fn){
  const c=ensure()
  if(!c||muted)return
  const go=()=>{if(!muted&&c.state==='running')fn(c)}
  if(c.state==='running')go()
  else c.resume().then(go).catch(()=>{})
 }
 function osc(c,f0,f1,dur,vol,wait=0,type='triangle'){
  const t=c.currentTime+wait+.003
  const o=c.createOscillator(),g=c.createGain()
  o.type=type
  o.frequency.setValueAtTime(f0,t)
  if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(24,f1),t+dur)
  g.gain.setValueAtTime(.0006,t)
  g.gain.linearRampToValueAtTime(vol,t+Math.min(.008,dur*.25))
  g.gain.exponentialRampToValueAtTime(.0006,t+dur)
  o.connect(g).connect(master)
  o.start(t);o.stop(t+dur+.015)
 }
 function paper(c,f0,f1,dur,vol,wait=0,q=1.8){
  const t=c.currentTime+wait+.003
  const src=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain()
  src.buffer=getNoise(c)
  bp.type='bandpass';bp.Q.value=q
  bp.frequency.setValueAtTime(f0,t)
  if(f1!==f0)bp.frequency.exponentialRampToValueAtTime(Math.max(120,f1),t+dur)
  g.gain.setValueAtTime(.0008,t)
  g.gain.linearRampToValueAtTime(vol,t+Math.min(.012,dur*.3))
  g.gain.exponentialRampToValueAtTime(.0008,t+dur)
  src.connect(bp).connect(g).connect(master)
  const offset=Math.random()*.28
  src.start(t,offset,dur+.015)
 }
 function note(c,freq,dur,vol,wait=0,bright=.2){
  osc(c,freq,freq,dur,vol,wait,'sine')
  if(bright>0)osc(c,freq*2,freq*2,dur*.46,vol*bright,wait,'triangle')
 }
 return {
  isMuted:()=>muted,
  setMuted(v){muted=!!v;if(!muted)ensure()},
  unlock(){ensure()},
  click(){
   run(c=>{
    const j=(Math.random()-.5)*28
    osc(c,540+j,310,0.038,0.075,0,'triangle')
    paper(c,2200,1500,0.022,0.032,0,2.2)
   })
  },
  softClick(){
   run(c=>{
    osc(c,390,530,0.036,0.058,0,'triangle')
    osc(c,1120,860,0.022,0.022,0.01,'sine')
   })
  },
  hover(){
   const now=performance.now()
   if(now-lastHover<48)return
   lastHover=now
   run(c=>{
    paper(c,2600,3200,0.024,0.022,0,2.8)
    osc(c,660,520,0.02,0.018,0,'sine')
   })
  },
  select(){
   run(c=>{
    const j=(Math.random()-.5)*24
    paper(c,1750,3100,0.055,0.072,0,1.9)
    osc(c,470+j,680+j,0.055,0.058,0.008,'triangle')
   })
  },
  cancel(){
   run(c=>{
    paper(c,2400,1250,0.052,0.055,0,1.7)
    osc(c,510,335,0.058,0.05,0.006,'triangle')
   })
  },
  deal(idx=0){
   run(c=>{
    const lift=Math.min(idx,8)*95
    paper(c,1450+lift,2950+lift,0.072,0.088,0,1.5)
    osc(c,210+idx*16,138,0.042,0.044,0.028,'sine')
   })
  },
  play(isPairSecond=false){
   run(c=>{
    const j=(Math.random()-.5)*30
    paper(c,1900,2850,0.058,0.085,0,1.6)
    osc(c,188,72,0.078,0.115,0.012,'sine')
    paper(c,1250,650,0.036,0.068,0.012,1.15)
    if(isPairSecond){
     [523.25,659.25,783.99].forEach((f,i)=>note(c,f,0.34,0.05,0.03+i*0.042,0.22))
    }else{
     osc(c,440+j,585+j,0.05,0.046,0.016,'triangle')
    }
   })
  },
  draw(stepIdx=0,total=1){
   run(c=>{
    const drop=Math.min(stepIdx,5)*45
    const heavy=total>=3?0.9:1
    paper(c,2200-drop,1200-drop*.5,0.075,0.082,0,1.6)
    osc(c,(340-stepIdx*22)*heavy,(220-stepIdx*14)*heavy,0.065,0.05,0.015,'triangle')
   })
  },
  sort(){
   run(c=>{
    for(let i=0;i<4;i++){
     paper(c,1700+i*320,2700+i*240,0.042,0.052+i*0.006,i*0.036,2.1)
    }
    osc(c,523.25,659.25,0.07,0.038,0.11,'sine')
   })
  },
  pass(costAfter=2){
   run(c=>{
    const lvl=Math.min(Math.max(0,costAfter-2),4)
    const base=pent[2+lvl]
    paper(c,1500,2600,0.07,0.055,0,1.7)
    osc(c,base,base*1.26,0.11,0.068,0,'triangle')
    osc(c,base*1.26,base*1.5,0.13,0.056,0.075,'sine')
   })
  },
  challenge(ok){
   run(c=>{
    if(ok){
     osc(c,185,66,0.085,0.12,0,'sine')
     paper(c,1400,720,0.045,0.07,0,1.2)
     ;[523.25,659.25,783.99].forEach((f,i)=>note(c,f,0.38,0.058,0.04+i*0.05,0.22))
    }else{
     osc(c,265,155,0.075,0.09,0,'triangle')
     osc(c,205,118,0.095,0.095,0.08,'triangle')
    }
   })
  },
  lastCard(){
   run(c=>{
    note(c,659.25,0.26,0.052,0,0.18)
    note(c,987.77,0.34,0.052,0.085,0.22)
   })
  },
  title(){
   run(c=>{
    ;[392.0,493.88,587.33,783.99].forEach((f,i)=>note(c,f,0.72,0.046,i*0.075,0.24))
   })
  },
  win(isMe=true){
   run(c=>{
    const seq=isMe?[523.25,659.25,783.99,1046.5]:[392.0,493.88,587.33,523.25]
    seq.forEach((f,i)=>note(c,f,isMe?0.58:0.46,isMe?0.056:0.044,i*(isMe?0.085:0.095),0.22))
   })
  },
  sheetOpen(){
   run(c=>{
    paper(c,1400,2350,0.055,0.042,0,1.8)
    osc(c,360,480,0.055,0.036,0.008,'sine')
   })
  },
  sheetClose(){
   run(c=>{
    paper(c,2050,1250,0.048,0.036,0,1.8)
    osc(c,430,310,0.05,0.032,0.004,'sine')
   })
  },
  vote(passed){
   run(c=>{
    if(passed){
     osc(c,180,68,0.09,0.125,0,'sine')
     paper(c,1350,680,0.045,0.075,0,1.1)
     ;[392.0,523.25,659.25].forEach((f,i)=>note(c,f,0.44,0.048,0.05+i*0.055,0.2))
    }else{
     osc(c,329.63,293.66,0.14,0.055,0,'triangle')
     osc(c,261.63,220.0,0.2,0.05,0.11,'sine')
    }
   })
  },
  turn(){
   run(c=>{
    note(c,659.25,0.22,0.044,0,0.16)
    note(c,783.99,0.26,0.038,0.065,0.16)
   })
  },
  tone(hz,d=.08,v=.04,wait=0,type='sine'){
   run(c=>osc(c,hz,hz,d,v,wait,type))
  },
  rustle(v=.055){
   run(c=>{paper(c,1800,2600,0.068,Math.min(.11,v*1.15),0,1.7);osc(c,180,105,0.05,v*.55,0.015,'sine')})
  }
 }
})()
