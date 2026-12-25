'use strict'
const {makeServer,qrSVG,addresses}=require('./server.cjs')
const fs=require('node:fs'),path=require('node:path')
const {spawn}=require('node:child_process')
process.chdir(__dirname)
const runtime=path.join(__dirname,'session')
fs.mkdirSync(runtime,{recursive:true})
const file=name=>path.join(runtime,name)
const mode=process.argv[2],port=37869
if(mode==='stop'){
 fs.writeFileSync(file('stop.txt'),String(Date.now()))
 console.log('已通知本机房间服务关闭。');process.exit()
}
const internet=mode==='public'
const server=makeServer()
let tunnel,stopped=false,link='',connected=false
const log=t=>{fs.appendFileSync(file('run.log'),new Date().toISOString()+' '+t+'\n');console.log(t)}
const writeLink=url=>{
 link=url
 if(internet)process.env.PUBLIC_URL=url.replace(/\/$/,'')
 fs.writeFileSync(file('地址.txt'),url+'\n')
 fs.writeFileSync(file('手机扫码.svg'),qrSVG(url))
 require('./invite.cjs')(runtime,url)
 log('学生端  '+url)
}
function stop(){
 if(stopped)return
 stopped=true
 if(tunnel)tunnel.kill()
 server.close();server.closeAllConnections()
 log('本次联机已结束。')
 setTimeout(()=>process.exit(0),300)
}
process.on('SIGINT',stop);process.on('SIGTERM',stop)
server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'联机服务已启动。请打开 http://127.0.0.1:37869/collection 或双击「停止合集联机.cmd」。':e.message);process.exitCode=1})
server.listen(port,internet?'127.0.0.1':'0.0.0.0',()=>{
 const start=Date.now()
 fs.writeFileSync(file('run.log'),'')
 fs.writeFileSync(file('地址.txt'),'正在启动…')
 const local='http://127.0.0.1:'+port
 log('本机合集  '+local+'/collection')
 log('停止联机请双击「停止合集联机.cmd」。')
 fs.writeFileSync(file('打开合集.url'),'[InternetShortcut]\r\nURL='+local+'/collection\r\n')
 setInterval(()=>{
  if(fs.existsSync(file('stop.txt'))&&Number(fs.readFileSync(file('stop.txt'),'utf8'))>=start)stop()
 },900).unref()
 function showCollection(){
  if(process.argv.includes('--open'))spawn('explorer.exe',[file('打开合集.url')],{windowsHide:true,stdio:'ignore'}).unref()
 }
 if(!internet){
  writeLink('http://'+(addresses()[0]||'127.0.0.1')+':'+port+'/')
  showCollection()
  return
 }
 log('正在申请临时 HTTPS 网址…')
 tunnel=spawn(path.resolve('tools/cloudflared.exe'),['tunnel','--no-autoupdate','--protocol','http2','--url',local],{windowsHide:true,stdio:['ignore','pipe','pipe']})
 const read=data=>{
  for(const line of data.toString().split(/\r?\n/)){
   if(!line)continue
   const found=line.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/i)
   if(found&&!link)writeLink(found[0]+'/')
   if(line.includes('Registered tunnel connection')&&!connected){
    connected=true;log('公网连接已建立，手机可以扫码。');showCollection()
   }
   if(!line.includes('context canceled')&&/ERR|WARN|failed|error|Registered tunnel connection/i.test(line))log(line.slice(0,500))
  }
 }
 tunnel.stdout.on('data',read);tunnel.stderr.on('data',read)
 tunnel.once('error',err=>{log(err.message);stop()})
 tunnel.once('exit',()=>{if(!stopped){log('公网隧道未保持连接，请检查网络或启动局域网版。');stop()}})
 // 临时试玩链接最多开放四小时。可手动结束或重新启动。
 setTimeout(stop,4*60*60*1000).unref()
})
