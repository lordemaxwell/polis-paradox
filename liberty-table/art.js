const G=Game,$=id=>document.getElementById(id),ink='#262626'
const pals=['#EE6C77','#64ADF5','#FFE05B','#68C496']
const dark=['#B83848','#2665AD','#AD740A','#217350']
const softTints=['#FFF4F5','#F1F8FF','#FFFDF0','#F1FBF6']
const cast=[
 ['小蓝','fragile','#3B7FD1','爱留一手，常把顺延用在最后。'],
 ['阿橙','workhorse','#C2740A','能出就出，喜欢连出。'],
 ['小绿','sloth','#4B8E2C','出牌随性，有时喜欢冒险。'],
 ['阿紫','optimizer','#5D4FB8','留意下一家的出牌习惯，专门拦截快赢的人。'],
 ['小红','gambler','#CC3C4E','喜欢诈唬，爱把负担往后传。'],
 ['小灰','plain','#5E5E5E','不太喜欢给后面的人添麻烦。']
]
const suit=[
 '<circle r="12.6"/><path d="M0 -18.5v-5.8M13.2 -13.2l4.2 -4.2M18.5 0h5.8M13.2 13.2l4.2 4.2M0 18.5v5.8M-13.2 13.2l-4.2 4.2M-18.5 0h-5.8M-13.2 -13.2l-4.2 -4.2"/>',
 '<path d="M5 -22C-6 -12 -4 5 8 12C14 15 20 14 24 11C16 26 -11 27 -20 9C-27 -8 -14 -24 5 -22Z"/><path d="M15 -19l1.8 4.8 4.8 1.5 -4.8 1.8 -1.8 4.8 -1.6 -4.8 -4.8 -1.8 4.8 -1.5Z" stroke-width="2.1"/>',
 '<path d="M0 -24L6.8 -8.2L23.8 -6.6L10.8 4.8L14.8 21.6L0 12.6L-14.8 21.6L-10.8 4.8L-23.8 -6.6L-6.8 -8.2Z"/>',
 '<path d="M-14 13C-23 -2 -10 -15 3 -17C12 -19 19 -20 22 -22C24 -4 19 14 4 18C-4 20 -10 18 -14 13Z"/><path d="M-21 21C-10 9 2 -1 14 -10M-5 7L-6 -3M3 0L12 1" fill="none"/>'
]
function svg(box,art,cls=''){
 return '<svg class="'+cls+'" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="'+ink+'" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+art+'</svg>'
}
const paths={
 sound:'<path d="M3 10H7.5L13.5 5V21L7.5 16H3Z" fill="#FFE863"/><path d="M17.5 9.5Q20.5 13 17.5 16.5M20.5 6.5Q25.5 13 20.5 19.5"/>',
 mute:'<path d="M3 10H7.5L13.5 5V21L7.5 16H3Z"/><path d="M17.5 10L23 16M23 10L17.5 16"/>',
 manual:'<circle cx="13" cy="13" r="10"/><path d="M9.8 9.2C10.2 6.6 15.8 6.4 16 9.6C16.1 11.4 13.6 12 13 13.4V15M13 18.6h.1"/>',
 menu:'<path d="M4.5 7H21.5M4.5 13H21.5M4.5 19H21.5"/>',
 history:'<path d="M3.5 6V11.5H9"/><path d="M4.3 11A9.5 9.5 0 1 1 6.2 19.3"/><path d="M13 8.2V13.4L16.8 15.6"/>',
 pair:'<rect x="4" y="4.5" width="11.5" height="16" rx="2.4" transform="rotate(-9 9.7 12.5)" fill="#fff"/><rect x="10.5" y="5.5" width="11.5" height="16" rx="2.4" transform="rotate(9 16.2 13.5)" fill="#fff"/><path d="M13.5 13.5H19M16.25 10.75V16.25"/>',
 pass:'<path d="M3 20.5C3.5 11.5 9.5 9 15.5 9V4.5L23.5 11.5L15.5 18.5V14C10.5 14 6.5 15.8 3 20.5Z" fill="#fff"/>',
 sort:'<path d="M7 4V22L3 18M19 22V4L23 8M11.5 7.5H15.5M11.5 13H15.5M10.5 18.5H14.5"/>',
 back:'<path d="M22 13H4M10.5 6.5L4 13L10.5 19.5"/>',
 mark:'<path d="M5 13.5L10.8 19L21.5 6.5"/>',
 arrow:'<path d="M3 13H22M14.5 6L22 13L14.5 20"/>',
 hat:'<path d="M5 19L4.5 8L10.5 12.5L13 5L15.5 12.5L21.5 8L21 19Z" fill="#FFE863"/>',
 people:'<path d="M11.5 22C11.5 16 7.8 14.5 5.8 14.5C3.2 14.5 1.5 16.4 1.5 21.5M24.5 21.5C24.5 15.5 20.5 14 17.5 14C14.5 14 11.5 15.8 11.5 21.5"/><circle cx="6.2" cy="9" r="3.6" fill="#64ADF5"/><circle cx="17.5" cy="7.5" r="4.4" fill="#FFE863"/>',
}
function icon(key){return svg('0 0 26 26','<g stroke-width="2.2">'+paths[key]+'</g>','ico')}
function token(s,c=0){
 const fill=c>=0&&pals[c]?pals[c]:'#ffffff'
 return svg('-30 -30 60 60','<g fill="'+fill+'" stroke-width="3.2">'+suit[s]+'</g>','token')
}
const cardTexture=[
 '<g stroke-width="1.35" opacity=".17"><path d="M12 36L36 12M12 62L62 12M12 88L78 22M18 108L78 48M44 108L78 74M64 112L78 98"/></g>',
 '<g fill="currentColor" stroke="none" opacity=".2"><circle cx="24" cy="34" r="2"/><circle cx="66" cy="34" r="2"/><circle cx="18" cy="62" r="2"/><circle cx="72" cy="62" r="2"/><circle cx="24" cy="90" r="2"/><circle cx="66" cy="90" r="2"/><circle cx="45" cy="22" r="1.8"/><circle cx="45" cy="102" r="1.8"/></g>',
 '<g stroke-width="1.3" opacity=".16"><path d="M22 14V110M37 14V110M53 14V110M68 14V110"/></g>',
 '<g stroke-width="1.4" opacity=".18"><path d="M12 32Q28 24 45 32T78 32M12 62Q28 54 45 62T78 62M12 92Q28 84 45 92T78 92"/></g>'
]
function face(id){
 const c=G.col(id),s=G.shape(id)
 const sym='<g fill="#FFFEFA" stroke="'+ink+'" stroke-width="3.2">'+suit[s]+'</g>'
 const pip='<g transform="translate(17.5 19.5) scale(.285)">'+sym+'</g>'
 const tex='<g stroke="'+dark[c]+'" color="'+dark[c]+'">'+cardTexture[c]+'</g>'
 return svg('0 0 90 124',
  '<rect x="2.2" y="2.2" width="85.6" height="119.6" rx="10.5" fill="#FFFFFF" stroke="'+ink+'" stroke-width="2.6"/>'+
  '<rect x="6.8" y="6.8" width="76.4" height="110.4" rx="6.6" fill="'+pals[c]+'" stroke="'+dark[c]+'" stroke-width="1.2" stroke-opacity=".35"/>'+
  tex+
  '<rect x="10.2" y="10.2" width="69.6" height="103.6" rx="4.2" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity=".55"/>'+
  pip+
  '<g transform="rotate(180 45 62)">'+pip+'</g>'+
  '<g transform="translate(45 62) rotate(-4) scale(.98)">'+sym+'</g>',
  'face')
}
function back(){
 return svg('0 0 90 124',
  '<rect x="2.2" y="2.2" width="85.6" height="119.6" rx="10.5" fill="#FFFFFF" stroke="'+ink+'" stroke-width="2.6"/>'+
  '<rect x="7" y="7" width="76" height="110" rx="6.5" fill="#2A8C82" stroke="#1E6B63" stroke-width="1.4"/>'+
  '<rect x="12" y="12" width="66" height="100" rx="4" fill="none" stroke="#A6DDD2" stroke-width="1.4" stroke-dasharray="4 4"/>'+
  '<path d="M45 21L71 62L45 103L19 62Z" fill="#237A71" stroke="#9AD5C8" stroke-width="1.4"/>'+
  '<path d="M45 36C46.8 53 50 58 64 62C50 66 46.8 71 45 88C43.2 71 40 66 26 62C40 58 43.2 53 45 36Z" fill="#FFE863" stroke="'+ink+'" stroke-width="2.2"/>'+
  '<g fill="#FFE863" stroke="none">'+[[19,19],[71,19],[19,105],[71,105]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.6"/>').join('')+'</g>',
  'face')
}
const starsvg='<path d="M0 -13C1.4 -2 3.2 -1 13 0C3.2 1 1.4 2 0 13C-1.4 2 -3.2 1 -13 0C-3.2 -1 -1.4 -2 0 -13Z" fill="#FFE863" stroke-width="2.4"/>'
function handRaysSvg(){
 return '<svg class="hand-rays" viewBox="-20 -16 340 90" preserveAspectRatio="none" aria-hidden="true"><g stroke="'+ink+'" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke">'+
  '<line x1="22" y1="-3" x2="14" y2="-11"/><line x1="76" y1="-4" x2="74" y2="-13"/><line x1="150" y1="-4" x2="150" y2="-13"/><line x1="224" y1="-4" x2="226" y2="-13"/><line x1="278" y1="-3" x2="286" y2="-11"/>'+
  '<line x1="22" y1="61" x2="14" y2="69"/><line x1="76" y1="62" x2="74" y2="71"/><line x1="150" y1="62" x2="150" y2="71"/><line x1="224" y1="62" x2="226" y2="71"/><line x1="278" y1="61" x2="286" y2="69"/>'+
  '<line x1="-5" y1="29" x2="-15" y2="29"/><line x1="305" y1="29" x2="315" y2="29"/></g></svg>'
}
function hand(text,action,cls='',extra='',withRays=false){
 const border=svg('0 0 300 58','<path vector-effect="non-scaling-stroke" stroke-width="2.6" d="M28 7 C66 5 108 9 152 6 C194 4 236 8 272 6 C290 6 296 16 295 29 C294 42 287 50 270 51 C232 53 188 49 146 52 C102 54 62 50 27 51 C10 51 4 41 5 29 C6 16 12 8 28 7 Z"/>','border').replace('viewBox','preserveAspectRatio="none" viewBox')
 return '<button class="hand '+(withRays?'hand--rays ':'')+cls+'" data-act="'+action+'" '+extra+'>'+border+(withRays?handRaysSvg():'')+'<span>'+text+'</span></button>'
}
function tableArt(){
 return svg('0 0 700 326',
  '<ellipse cx="350" cy="182" rx="318" ry="132" stroke="none" fill="#ECF1EE"/>'+
  '<path d="M22 152C22 72 170 16 350 16C530 16 678 72 678 152V168C678 248 530 304 350 304C170 304 22 248 22 168Z" fill="#C9E5DC" stroke="'+ink+'" stroke-width="2.8"/>'+
  '<ellipse cx="350" cy="152" rx="328" ry="136" fill="#F1F9F6" stroke="'+ink+'" stroke-width="2.8"/>'+
  '<ellipse cx="350" cy="152" rx="307" ry="120" fill="none" stroke="#A6D1C5" stroke-width="1.8" stroke-dasharray="7 8"/>'+
  '<ellipse cx="350" cy="152" rx="294" ry="110" fill="none" stroke="#D8EDE6" stroke-width="1.2"/>'+
  '<g opacity=".22" stroke="#4D9485" stroke-width="2.2">'+
   [0,1,2,3].map(i=>'<g transform="translate('+(i>1?566:134)+' '+(i%2?184:120)+') scale(.42) rotate('+(i*28-32)+')">'+suit[i]+'</g>').join('')+
  '</g>'
 ).replace('viewBox','preserveAspectRatio="none" viewBox')
}
function chairArt(){
 return svg('18 20 64 88',
  '<ellipse cx="50" cy="103" rx="16" ry="4" fill="#EAF2EE" stroke="none"/>'+
  '<path d="M43 73 C40 83, 38 93, 38 102 L45 102 L45.5 96.5 Q49.5 95, 53.5 96 L54 101.5 L61 101 C60 92, 58 82, 56 73 Z" fill="#FFFDF4" stroke="#70A89A" stroke-width="3.2" stroke-dasharray="5 4"/>'+
  '<path d="M49 27 C66 26, 76 38, 75 53 C74 68, 62 75, 48 75 C33 75, 24 65, 24 51 C24 36, 34 28, 49 27 Z" fill="#FFFDF4" stroke="#70A89A" stroke-width="3.2" stroke-dasharray="5 4"/>'+
  '<ellipse cx="40" cy="53" rx="2.5" ry="3.2" fill="#70A89A" stroke="none"/>'+
  '<ellipse cx="60" cy="52.5" rx="2.5" ry="3.2" fill="#70A89A" stroke="none"/>'
 )
}
function vacantSeatArt(){
 return svg('0 0 84 84',
  '<circle cx="42" cy="42" r="28" fill="#F7FAF8" stroke="#96B8AE" stroke-width="2.2" stroke-dasharray="6 5"/>'+
  '<path d="M42 33V51M33 42H51" stroke="#6B988D" stroke-width="2.6"/>'
 )
}
function rays(){return svg('0 0 60 52','<path d="M10 10L22 22M33 6L36 20M6 34L19 33" stroke-width="2.6"/>')}
function doodle(){
 return svg('0 0 180 110','<path d="M16 17Q47 35 51 16Q55 4 37 7C12 15 60 79 134 57M113 48L136 57L116 69" stroke-width="3"/>')
}
function person(canvas,idx,kind,mood,at='front',look=0,fan=0,props=''){
 const ctx=canvas.getContext('2d')
 canvas.width=360;canvas.height=282
 ctx.scale(3,3)
 ctx.save();ctx.translate(60,82)
 if(props==='nap'){ctx.translate(0,4);ctx.rotate(.14)}
 const shift=at==='left'?-look:look
 drawCanvasPeep(ctx,0,0,kind,mood,at,{look:shift})
 ctx.restore()
 if(fan){
   const size=Math.min(fan,9)
   ctx.save();ctx.translate(60,79)
   for(let j=0;j<size;j++){
     const pos=(j-(size-1)/2),deg=pos*Math.min(.22,1.35/size)
     ctx.save();ctx.rotate(deg);ctx.translate(0,fan===1?-15:-9)
     ctx.beginPath();ctx.roundRect(-5.6,-8.2,11.2,16.4,1.8)
     ctx.fillStyle='#FFFFFF';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1;ctx.stroke()
     ctx.fillStyle='#2A8C82';ctx.fillRect(-4.1,-6.5,8.2,13)
     ctx.translate(0,-0.4)
     ctx.fillStyle='#FFE863';ctx.beginPath()
     ctx.moveTo(0,-3.2);ctx.lineTo(1.1,-1);ctx.lineTo(3.2,0);ctx.lineTo(1.1,1);ctx.lineTo(0,3.2);ctx.lineTo(-1.1,1);ctx.lineTo(-3.2,0);ctx.lineTo(-1.1,-1)
     ctx.closePath();ctx.fill();ctx.restore()
   }
   for(const s of [-1,1]){
     ctx.beginPath();ctx.ellipse(s*(size===1?6.5:13.5),-5.5,3.5,2.6,-s*.5,0,Math.PI*2)
     ctx.fillStyle='white';ctx.fill();ctx.strokeStyle=peepStrokes[kind];ctx.lineWidth=1.5;ctx.stroke()
   }
   ctx.restore()
 }
}
function mug(){
 return svg('0 0 66 78',
  '<ellipse cx="30" cy="64" rx="22" ry="5.5" stroke="none" fill="#D2E6DF"/>'+
  '<path d="M46 31C61 28 61 48 46 49" fill="none" stroke-width="2.6"/>'+
  '<path d="M10 24L14 57C16 64 42 64 45 57L49 24Z" fill="#FFFFFF" stroke-width="2.5"/>'+
  '<ellipse cx="29.5" cy="24" rx="19.5" ry="6.2" fill="#F8E7D2" stroke-width="2.3"/>'+
  '<ellipse cx="29.5" cy="25" rx="14" ry="3.4" fill="#9E6E4E" stroke="none"/>'+
  '<path d="M23 42C26 37 29.5 40 29.5 42C29.5 40 33 37 36 42C36 46 29.5 50 29.5 50C29.5 50 23 46 23 42Z" fill="#EE6C77" stroke="'+ink+'" stroke-width="1.6"/>'+
  '<path d="M23 14C20 10 24 7 23 4M35 13C32 9 36 6 35 3" stroke="#7FB1A4" stroke-width="1.8"/>'
 )
}
