'use strict'
// 给课堂投屏和手机分享生成整数像素的二维码，不向第三方发链接。
const QR=require('./vendor/QRCode')
const {crc32,deflateSync}=require('node:zlib')
const fs=require('node:fs'),path=require('node:path')
function integer(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(name,buf){
 const block=Buffer.concat([Buffer.from(name),buf])
 return Buffer.concat([integer(buf.length),block,integer(crc32(block))])
}
function writeInvite(folder,url){
 const q=new QR(0,0);q.addData(url);q.make()
 const n=q.getModuleCount(),m=n+8,k=Math.max(5,Math.floor(250/m)),width=m*k
 const buf=Buffer.alloc((width+1)*width,255)
 for(let y=0;y<width;y++){
  const row=Math.floor(y/k)-4,off=(width+1)*y
  buf[off]=0
  if(row>=0&&row<n)for(let c=0;c<n;c++)if(q.isDark(row,c))buf.fill(18,off+1+(c+4)*k,off+1+(c+5)*k)
 }
 const dst=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
   chunk('IHDR',Buffer.concat([integer(width),integer(width),Buffer.from([8,0,0,0,0])])),
   chunk('IDAT',deflateSync(buf)),chunk('IEND',Buffer.alloc(0))])
 fs.writeFileSync(path.join(folder,'扫码试玩.png'),dst)
 fs.writeFileSync(path.join(folder,'打开游戏.url'),'[InternetShortcut]\r\nURL='+url+'\r\n')
}
module.exports=writeInvite
if(require.main===module){
 const dir=path.resolve(__dirname,'session')
 writeInvite(dir,fs.readFileSync(path.join(dir,'地址.txt'),'utf8').trim())
}
