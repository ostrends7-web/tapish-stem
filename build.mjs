import './season-build.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
const text=path=>readFileSync(path,'utf8')
const audio=JSON.parse(text('bundle.json'))
const music=Object.fromEntries(['cosmos','win','drop','bling','woosh'].map(k=>[k,audio[k]]))
const fonts=JSON.parse(text('fonts.json'))
const js=await build({entryPoints:['lab/main.js'],bundle:true,minify:true,legalComments:'inline',write:false,
  plugins:[{name:'music',setup(b){
    b.onResolve({filter:/^lab-music$/},()=>({namespace:'audio',path:'lab-music'}))
    b.onLoad({filter:/.*/,namespace:'audio'},()=>({contents:JSON.stringify(music),loader:'json'}))
  }}]})
let css=text('lab/style.css')
for(const k of ['FONT1','FONT2'])css=css.replace(k,()=>fonts[k])
const html=text('lab/index.tpl').replace('REPLACE_CSS',()=>css)
.replace('REPLACE_JS',()=>js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
.replace('<html lang="kk">',()=>'<!--\n'+text('CREDITS.txt').replaceAll('--','- -')+'\n--><html lang="kk">')
writeFileSync('index.html',html)
console.log('Built Tapish Gravity Lab',Buffer.byteLength(html),'bytes.')

