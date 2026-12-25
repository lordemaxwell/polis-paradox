'use strict'
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').trim()
function renderPage(){
 const image=fs.readFileSync(path.join(__dirname,'../src/assets/ui/finale_liberty.jpg')).toString('base64')
 const styles=['style.css','room.css','classroom.css'].map(read).join('\n')
 const scripts=['peep.js','engine.js','audio.js','art.js','collection.js','table.js','panels.js','online.js','public-table.js','classroom.js'].map(read)
 scripts.push('const finalImage="data:image/jpeg;base64,'+image+'";boot();Net.init();Classroom.init();connectCollection()')
 return read('shell.tpl').replace('/*STYLES*/',()=>styles).replace('/*SCRIPTS*/',()=>scripts.join('\n;\n'))
}
module.exports=renderPage
if(require.main===module)fs.writeFileSync(path.join(__dirname,'table.html'),renderPage()+'\n')
