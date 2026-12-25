'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const {gzipSync}=require('node:zlib')
const {dispatch,waitFor,Notice}=require('./rooms.cjs')
const classroom=require('./classrooms.cjs')
const QR=require('./vendor/QRCode')
const html=Buffer.from(require('./build.cjs')())
const compressed=gzipSync(html)
function qrSVG(link){
 const qr=new QR(0,0);qr.addData(link);qr.make()
 const n=qr.getModuleCount()
 let d=''
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))d+='M'+(j+4)+' '+(i+4)+'h1v1h-1z'
 return '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640" viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="#151c19" d="'+d+'"/></svg>'
}
function addresses(){
 return Object.values(os.networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&!x.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(x.address)).map(x=>x.address)
}
const rates=new Map()
function allow(id,cost){
 const now=Date.now(),last=rates.get(id)||{t:now,c:800}
 const c=Math.min(800,last.c+(now-last.t)*.1)
 if(c<cost)return false
 if(rates.size>4096)rates.clear()
 rates.set(id,{t:now,c:c-cost});return true
}
function makeServer(){
 const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store, private')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Content-Security-Policy',"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'")
  const text=(status,body,type='text/plain;charset=utf-8')=>{
   if(res.writableEnded||res.destroyed)return
   res.writeHead(status,{'Content-Type':type});res.end(body)
  }
  const json=data=>text(200,JSON.stringify(data),'application/json;charset=utf-8')
  try{
   const u=new URL(req.url,'http://localhost'),h=req.headers.host||''
   if(!/^[a-z0-9.\-]+(?::[0-9]{1,5})?$/i.test(h)||h.length>200)return text(400,'无效地址')
   const ip=req.socket.remoteAddress
   if(req.method==='GET'){
    if(u.pathname==='/collection'){
     // Only serve the complete collection on the teacher's own computer.
     if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(ip)||! /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(h)
        ||req.headers['cf-ray']||req.headers['x-forwarded-for'])return text(404,'找不到页面')
     const page=path.join(__dirname,'../dist/政策悖论合集.html')
     if(!fs.existsSync(page))return text(503,'请先构建合集。')
     res.setHeader('Content-Security-Policy',"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; frame-src 'self'; img-src 'self' data: blob:; media-src 'self' data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src 'self' data:; connect-src 'self' data: blob:")
     return text(200,fs.readFileSync(page),'text/html;charset=utf-8')
    }
    if(u.pathname==='/'||u.pathname==='/index.html'||u.pathname==='/'+encodeURIComponent('全凭自愿.html')){
     res.setHeader('Content-Security-Policy',String(res.getHeader('Content-Security-Policy')).replace("frame-ancestors 'none'","frame-ancestors 'self'"))
     const gz=/\bgzip\b/.test(req.headers['accept-encoding']||'')
     if(gz)res.setHeader('Content-Encoding','gzip')
     return text(200,gz?compressed:html,'text/html;charset=utf-8')
    }
    if(u.pathname==='/health')return json({ok:true,service:'voluntary-table'})
    if(u.pathname==='/qr.svg'){
     const code=u.searchParams.get('room')||''
     const course=u.searchParams.get('class')||''
     if(course&&!/^\d{5}$/.test(course))return text(400,'课堂号不正确')
     if((code&&!/^\d{6}$/.test(code))||!allow(ip,3))return text(400,'无效请求')
     const pub=process.env.PUBLIC_URL
     const local=/^(localhost|127\.0\.0\.1)(:|$)/i.test(h)
     const protocol=(req.headers['x-forwarded-proto']==='https'||h.endsWith('.trycloudflare.com'))?'https://':'http://'
     const host=local&&server.address().address==='0.0.0.0'&&addresses()[0]?addresses()[0]+':'+server.address().port:h
     const base=pub||protocol+host
     return text(200,qrSVG(base.replace(/\/$/,'')+'/'+(course?'?class='+course:code?'?room='+code:'')),'image/svg+xml')
    }
    return text(404,'找不到页面')
   }
   if(req.method!=='POST'||u.pathname!=='/api')return text(404,'找不到页面')
   if(!/^application\/json\b/i.test(req.headers['content-type']||'')||
      (req.headers.origin&&new URL(req.headers.origin).host!==h))return text(403,'请求来源不符')
   let raw=''
   req.setEncoding('utf8')
   for await(const chunk of req){raw+=chunk;if(raw.length>4096)return text(413,'请求过长')}
   const d=JSON.parse(raw)
   if(!d||typeof d.op!=='string')return text(400,'无效操作')
   if(!allow(ip,['make','class-open'].includes(d.op)?16:['enter','class-join'].includes(d.op)?4:1))return json({error:'操作太快，请稍候再试。'})
   const lan=/^(localhost|127\.0\.0\.1)(:|$)/i.test(h)&&server.address().address==='0.0.0.0'&&addresses()[0]
   const origin=process.env.PUBLIC_URL?.replace(/\/$/,'')||(lan?'http://'+lan+':'+server.address().port:null)
   const send=o=>json(origin?{...o,lan:origin}:o)
   if(d.op==='wait')return waitFor(d,res,send)
   if(d.op.startsWith('class-'))return send(classroom.handle(d))
   send(dispatch(d))
  }catch(e){
   if(e instanceof Notice)return json({error:e.message,kind:e.code})
   if(e instanceof SyntaxError||e instanceof TypeError)return text(400,'无效请求')
   console.error('牌桌异常',e.message);text(500,'请稍后重试')
  }
 })
 server.requestTimeout=16000;server.headersTimeout=12000
 return server
}
if(require.main===module){
 const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||37861)
 const s=makeServer()
 s.on('error',e=>{console.error(e.code==='EADDRINUSE'?'端口已被占用，请确认游戏是否已经启动。':e.message);process.exitCode=1})
 s.listen(port,host,()=>{
  console.log('全凭自愿  http://127.0.0.1:'+s.address().port+'/')
  if(host==='0.0.0.0')for(const a of addresses())console.log('同一网络的手机可打开  http://'+a+':'+s.address().port+'/')
 })
}
module.exports={makeServer,qrSVG,addresses}
