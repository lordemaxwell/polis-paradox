/* 合集与牌桌交换音量、入场触发、音频唤醒和可恢复的页码。座位凭证仍由牌桌保存。 */
const localTable=location.protocol==='file:'||location.protocol==='about:'
const embedded=window.parent!==window
const openService=mode=>window.open('http://127.0.0.1:37869/collection?open='+mode+'#liberty','_blank','noopener')
function shareRoute(){
 if(embedded&&!localTable)parent.postMessage({type:'table-route',query:location.search},location.origin)
}
function wakeParentAudio(){
 if(!embedded)return
 try{parent.postMessage({type:'table-audio-wake'},'*')}catch{}
}
function connectCollection(){
 if(!embedded)return
 $('sound').hidden=true
 addEventListener('message',e=>{
  if(e.source!==window.parent||!e.data)return
  if(e.data.type==='collection-mute'){
   mute=!!e.data.value
   SFX.setMuted(mute)
  }else if(e.data.type==='collection-enter'){
   if(typeof playEnterChoreography==='function')playEnterChoreography()
  }
 })
 document.addEventListener('pointerdown',wakeParentAudio,{once:true})
 document.addEventListener('keydown',wakeParentAudio,{once:true})
 const open=new URLSearchParams(location.search).get('open')
 if(open==='create'||open==='join')Net.click(open)
 if(open==='teacher')Classroom.click('setup')
}
