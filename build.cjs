require('fs').mkdirSync('public',{recursive:true})
const fs=require('fs'),es=require('esbuild')
const bundle=es.buildSync({entryPoints:['app.jsx'],bundle:true,write:false,jsx:'automatic',minify:true,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text
let font='./fonts/'
let css=fs.readFileSync(font+'mayin-sans.css','utf8').replace(/url\("([^"]+)"\)/g,(_,f)=>'url(data:font/woff2;base64,'+fs.readFileSync(font+f).toString('base64')+')')
let page='<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Mayin Icons</title><style>'+css+fs.readFileSync('style.css','utf8')+fs.readFileSync('frames.css','utf8')+'</style><div id="root"></div><script>'+bundle.replaceAll('</script','<\\/script')+'</script><!--'+fs.readFileSync('Tabler-LICENSE.txt','utf8').replaceAll('--','—')+'--></html>'
fs.writeFileSync('public/index.html',page)
console.log(page.length)

const gallery=es.buildSync({entryPoints:['gallery.jsx'],bundle:true,write:false,jsx:'automatic',minify:true,define:{'process.env.NODE_ENV':'"production"'}}).outputFiles[0].text
const motion=page.slice(0,page.indexOf('<script>')).replace('Mayin Icons','Mayin Motion')+'<script>'+gallery.replaceAll('</script','<\\/script')+'</script></html>'
fs.writeFileSync('public/motion.html',motion)

fs.writeFileSync('public/404.html',require('./motion.json').find(x=>x.id==='404').html.replace('href="./"','href="/"'))
