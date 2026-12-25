import {build} from 'vite'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
const images=Object.fromEntries(readdirSync('public').filter(f=>/^menu-.*\.webp$/.test(f)).map(f=>['./'+f,'data:image/webp;base64,'+readFileSync('public/'+f).toString('base64')]))
const {output}=await build({
 plugins:[{name:'inline-photos',enforce:'pre',transform(code,id){
  if(id.endsWith('main.jsx'))return code.replace(/const photo=(.*)/,'const photos='+JSON.stringify(images)+'\nconst photo=(key,small)=>photos[($1)(key,small)]')
 }}],
 build:{write:false,assetsInlineLimit:Infinity,rollupOptions:{output:{inlineDynamicImports:true}}}
})
const js=output.find(x=>x.type==='chunk').code
const css=output.find(x=>x.fileName.endsWith('.css')).source
const icon='data:image/png;base64,'+readFileSync('public/favicon.png').toString('base64')
const html=readFileSync('index.html','utf8').replace(/\.\/favicon\.png(?:\?v=\d+)?/,icon).replace(/<link rel="preload".*>/,'').replace('</head>',()=>'<style>'+css+'</style></head>').replace(/<script.*<\/script>/,()=>'<script type="module">'+js.replaceAll('</script','<\\/script')+'</script>')
writeFileSync('Mochi Lampion.html',html)
