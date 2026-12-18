import React,{useState as state,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Slider} from './slider'
import {Input} from './input'
import {list,names,license,phosphorLicense,lucideLicense} from './icons.json'
import {zipSync,strToU8} from 'fflate'
const by=Object.fromEntries(list.map(a=>[a.name,a]))
const cats={'Matn':'ballpen','Dasturlash':'code','Nishonlar':'award','Shakllar':'category','Belgilar':'copyright','Xarita':'map','Fotosurat':'camera','Taomlar':'apple','Sport va o‘yin':'trophy','Salomatlik':'medical-cross','Uy va jihozlar':'bed','Hissiyotlar':'mood-wink','Dizayn':'palette','Tahlil':'chart-donut','Interfeys':'grid','Amallar':'plus','Yo‘nalish':'navigation','Media':'play-circle','Fayllar':'folder','Aloqa':'chat','Qurilmalar':'monitor','Savdo':'shopping-bag','Sayohat':'plane','Tabiat':'leaf','Tizim':'settings','Ta’lim va ish':'graduation-cap'}
const studio='Mayin Market',special=list.filter(x=>x.styles.Market).sort((a,b)=>a.marketOrder-b.marketOrder)
const shop='Marketplace',market=list.filter(x=>x.batch==='shop'),shopTopics=[...new Set(market.map(x=>x.subject))]
const crm='CRM va admin panel',business=list.filter(x=>x.batch==='crm'),crmTopics=[...new Set(business.map(x=>x.subject))]
const edu='EDU · Ta’lim',education=list.filter(a=>a.batch==='edu'),subjects=[...new Set(education.map(a=>a.subject))]
const normalize=s=>s.toLowerCase().replace(/[ʻʼ‘’'`]/g,'').replace(/[-_]+/g,' ').trim()
const fresh='Avvalgi 500',all='Barcha ikonkalar',freq='Ko‘p foydalaniladigan',saved='Saqlangan',samples='Uslub namunalari'
const aliases={package:'quti qadoq jo‘natma posilka',installments:'bo‘lib to‘lash muddatli kredit nasiya',ticket:'kupon',basket:'savat',shopping:'xarid savdo',discount:'aksiya chegirma',truck:'yetkazish yetkazib berish',invoice:'hisob faktura schyot',users:'xodim jamoa guruh',database:'baza',cloud:'bulut',filter:'filtr',contract:'shartnoma',progress:'status holat',kanban:'bitim savdo',funnel:'lead leads lid savdo voronka',pipeline:'bitim savdo lead sales deal',shield:'ruxsat himoya',cash:'pul moliya',home:'uy asosiy bosh sahifa',search:'qidiruv izlash',user:'profil foydalanuvchi',heart:'yurak sevimli',calendar:'kalendar taqvim',bell:'xabar bildirishnoma',settings:'sozlamalar',mail:'pochta',camera:'kamera',clock:'soat vaqt',download:'yuklash',star:'yulduz',location:'manzil',people:'guruh odamlar',buildings:'bino',calculator:'kalkulyator','graduation-cap':'talaba ta’lim',book:'kitob',cart:'savat',phone:'telefon',grid:'menyu',document:'hujjat',lock:'qulf',folder:'papka',image:'rasm',chat:'suhbat',eye:'ko‘z',gift:'sovg‘a',wallet:'hamyon',trash:'o‘chirish'}
const palette=['#262626','#7000FF','#2979FF','#0DA77E','#F5A120','#F05269','#FFFFFF']
const isFill=s=>['Filled','Solid'].includes(s)
function svg(a,style,col,size,weight){
let raw=a.styles[style]||a.styles.Outline
let w=weight*24/size,fill=isFill(style)
let pad=Math.max(0,w-(fill?0:2.6))*.65;if(a.source&&style!=='Market')pad=Math.max(0,(w/2-(fill?0:1))/(1-w/24))
let d=24+2*pad
let v=raw.slice(raw.indexOf('>')+1,-6).replaceAll('currentColor',col).replaceAll('#6385ff',col).replace(/stroke-width="[^"]+"/g,fill?m=>m:'stroke-width="'+ (weight*d/size).toFixed(4)+'"')
if(a.source==='Phosphor'&&style==='Outline'){
const sw=weight*d/size/.09375-8
if(sw>=0)v=v.replace(/stroke-width="[^"]+"/,'stroke-width="'+sw.toFixed(4)+'"')
else{
let paths=raw.slice(raw.indexOf('>',raw.indexOf('<g '))+1,raw.lastIndexOf('</g>'))
let id='thin-'+a.name+'-'+size+'-'+String(weight).replace('.','_')
v='<g transform="scale(.09375)"><defs><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="256" height="256" style="mask-type:luminance"><g fill="white" stroke="black" stroke-width="'+(-sw).toFixed(4)+'" stroke-linejoin="round">'+paths+'</g></mask></defs><rect width="256" height="256" fill="'+col+'" mask="url(#'+id+')"/></g>'
}}
if(fill&&weight)v='<g stroke="'+col+'" stroke-width="'+(weight*d/size).toFixed(4)+'" stroke-linejoin="round">'+v+'</g>'
return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="'+[-pad,-pad,d,d].map(x=>+x.toFixed(3)).join(' ')+'" aria-hidden="true">'+v+'</svg>'
}
function exportSvg(a,...args){let v=svg(a,...args);return a.source&&args[0]!=='Market'?v.replace('</svg>','<metadata>'+(a.source==='Phosphor'?phosphorLicense:a.source==='Lucide'?lucideLicense:license).replaceAll('&','&amp;').replaceAll('<','&lt;')+'</metadata></svg>'):v}
function icon(n,s=18){return <i aria-hidden="true" dangerouslySetInnerHTML={{__html:svg(by[n],'Outline','currentColor',s,1.65)}}/>}
function save(b,name){let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const IconTile=React.memo(function IconTile({x,selected,style,col,w,size,labels,liked,choose}){return <button title={x.uz?x.uz+' / '+x.name:x.name} aria-label={x.uz||x.name} className={(x.uz?"tile eduTile ":"tile ")+(selected?'selected':'')} onClick={()=>choose(x)}><i dangerouslySetInnerHTML={{__html:svg(x,style,col,30,w*30/size)}}/>{labels&&<small>{x.uz||x.name}</small>}{liked&&<span className="mark">♥</span>}</button>})
import scenes from './motion.json'
import {Motion,matches,motionZip} from './motion'
const animations='Animatsiyalar'
function App(){

const [tab,T]=state(studio),[subject,subjectSet]=state(''),[q,Q]=state(''),[a,A]=state(special[0]),[style,S]=state('Market'),[size,Z]=state(24),[weight,W]=state(1.5),[edge,E]=state(0),[col,C]=state(()=>read('mayin-dark',false)?'#FFFFFF':palette[0]),[hex,H]=state(col),[favs,F]=state(()=>read('mayin-fav',[])),[dark,D]=state(()=>read('mayin-dark',false)),[menu,M]=state(false),[edit,B]=state(false),[labels,L]=state(true),[notice,N]=state(''),[bg,G]=state(false),[code,K]=state(false)
const [actual,R]=state(false),autoInk=useRef(true)
let ref=useRef(),timer=useRef(),main=useRef(),box=useRef()
const filled=isFill(style),w=filled?edge:weight,update=filled?E:W
function toast(t){clearTimeout(timer.current);N(t);timer.current=setTimeout(()=>N(''),2300)}
function color(v,auto=false){H(v);if(/^#[0-9a-f]{6}$/i.test(v)){autoInk.current=auto;C(v)}}
const choose=React.useCallback((x)=>{A(x);if(!x.styles[style])S(filled?'Filled':'Outline');B(true);K(false)},[style])
function group(t){return t===studio?special:t===shop?market:t===crm?business:t===edu?education:t===fresh?list.filter(x=>x.batch===500):t===all?list:t===freq?names.map(n=>by[n]):t===saved?favs.map(n=>by[n]).filter(Boolean):t===samples?list.filter(x=>x.styles.Classic):list.filter(x=>x.cat===t)}
function go(t){subjectSet('');T(t);Q('');M(false);B(false);main.current.scrollTop=0;if(t===studio)S('Market');else if(t===samples)S('Classic');else if(!['Outline','Filled'].includes(style))S(filled?'Filled':'Outline');if(group(t).length)A(group(t)[0])}
let query=normalize(q),motion=tab===animations,items=motion?matches(q,subject):[]
let shown=React.useMemo(()=>group(tab).filter(x=>(!subject||x.subject===subject)&&(!query||normalize([x.name,x.uz,x.tags||'',x.cat,...Object.entries(aliases).filter(([k])=>x.name.includes(k)).map(p=>p[1])].join(' ')).includes(query))),[tab,query,subject,favs])
useEffect(()=>{if(shown.length&&!shown.includes(a)){A(shown[0]);K(false)}},[shown])
let data=exportSvg(a,style,col,size,w),filename=a.name+'-'+style.toLowerCase()
function star(n){let arr=favs.includes(n)?favs.filter(x=>x!==n):[n,...favs];F(arr);write('mayin-fav',arr);toast(arr.includes(n)?'Saqlanganlarga qo‘shildi':'Saqlanganlardan olib tashlandi')}
async function copy(){try{await navigator.clipboard.writeText(data);toast('SVG kodi nusxalandi')}catch{let t=document.createElement('textarea');t.value=data;document.body.append(t);t.select();let ok=document.execCommand('copy');t.remove();if(!ok)K(true);toast(ok?'SVG kodi nusxalandi':'Kodni belgilang va nusxalang')}}
function png(){let img=new Image;img.onload=()=>{let canvas=document.createElement('canvas');canvas.width=canvas.height=size;canvas.getContext('2d').drawImage(img,0,0);canvas.toBlob(b=>save(b,filename+'.png'))};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(data)}
function zip(){let files={};for(let x of shown){let st=x.styles[style]?style:(filled?'Filled':'Outline');files[x.name+'.svg']=strToU8(exportSvg(x,st,col,size,isFill(st)?edge:weight))}save(new Blob([zipSync(files)],{type:'application/zip'}),'Mayin-'+style+'-'+shown.length+'.zip');toast(shown.length+' ta SVG tayyor')}
useEffect(()=>{let key=e=>{if(e.key==='Escape'){M(false);B(false);K(false)}if(e.key==='/'&&e.target.tagName!=='INPUT'){e.preventDefault();ref.current.focus()}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
function nav(t,n){return <button key={t} className={'nav '+(tab===t?'active':'')} onClick={()=>go(t)}>{icon(n)}<span>{t}</span><small>{group(t).length}</small></button>}
function control(title,v,set,min,max,step){return <section><div className="line"><b>{title}</b><label className="num"><input aria-label={title} type="number" min={min} step={step} max={max} key={v} defaultValue={v} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={e=>{let z=Math.min(max,Math.max(min,Math.round(+e.target.value/step)*step));set(z);e.target.value=z}}/>px</label></div><Slider min={min} max={max} step={step} value={v} onValueChange={set} getAriaLabel={()=>title}/></section>}
let lowContrast=parseInt(col.slice(1,3),16)*.3+parseInt(col.slice(3,5),16)*.59+parseInt(col.slice(5),16)*.11<90
let neutral=/^#(..)\1\1$/i.test(col)
let pale=parseInt(col.slice(1,3),16)*.3+parseInt(col.slice(3,5),16)*.59+parseInt(col.slice(5),16)*.11>190
return <div className={'app '+(motion?'motionMode ':'')+(tab===studio?'studio ':'')+(dark?'dark ':'')+(menu?'menu ':'')+(edit?'editing':'')}>
<header><button className="hamb" aria-label="Menyu" onClick={()=>M(true)}>{icon('menu',22)}</button><button className="brand" onClick={()=>go(all)}><svg width="34" height="34" viewBox="0 0 34 34">{[0,90,180,270].map(d=><rect key={d} x="3" y="3" width="13" height="13" rx="5" transform={'rotate('+d+' 17 17)'} fill={d===90?'#a3a3a3':'currentColor'}/>)}</svg>Mayin<span>Icons</span></button>
<div className="search">{icon('search',20)}<Input unstyled ref={ref} value={q} onChange={e=>{Q(e.target.value);main.current.scrollTop=0}} placeholder={motion?"Animatsiya qidirish…":tab===shop?"Mahsulot, kupon, nasiya…":tab===crm?"Mijoz, buyurtma, to‘lov…":tab===edu?"Talaba, imtihon, kitob…":"Ikonka qidirish…"} aria-label={motion?"Animatsiya qidirish":"Ikonka qidirish"}/>{q?<button onClick={()=>Q('')}>{icon('close')}</button>:<kbd>/</kbd>}</div>
<button className="theme" aria-label="Mavzu" onClick={()=>{if(autoInk.current)color(dark?palette[0]:'#FFFFFF',true);D(!dark);G(false);write('mayin-dark',!dark)}}>{icon(dark?'sun':'moon',20)}</button>
<button className="btn primary zip" disabled={motion?!items.length:!shown.length} onClick={motion?()=>motionZip(items):zip} title="To‘plamni yuklash">{icon('download')}<span>ZIP yuklash</span> <em>{motion?items.length:shown.length}</em></button></header>
<div className="shade" onClick={()=>{M(false);B(false)}}/>
<aside><h5>Kutubxona</h5><button className={motion?"nav active":"nav"} onClick={()=>go(animations)}>{icon('play-circle')}<span>Animatsiyalar</span><small>{scenes.length}</small></button>{nav(all,'grid')}{nav(studio,'store')}{nav(shop,'shopping-bag')}{nav(crm,'briefcase')}{nav(edu,'graduation-cap')}{nav(fresh,'sparkles')}{nav(freq,'bolt')}{nav(saved,'heart')}{nav(samples,'layers')}<hr/><h5>Bo‘limlar</h5>{Object.keys(cats).map(t=>nav(t,cats[t]))}</aside>
<main ref={main}>{motion?<Motion items={items} category={subject} setCategory={subjectSet} reset={()=>go(animations)}/>:<><div className="line heading"><h1>{q?'Qidiruv natijalari':tab} <em>{shown.length}</em></h1><button className={'btn label '+(labels?'chosen':'')} onClick={()=>L(!labels)}>{icon('tag',16)} Nomlar</button></div>
<div className={(tab===edu||tab===crm||tab===shop)?"toolbar eduBar":"toolbar"}><div className="switch">{(tab===studio?['Market','Outline','Filled']:tab===samples?Object.keys(list[0].styles):['Outline','Filled']).map(s=><button className={s===style?'on':''} key={s} onClick={()=>S(s)}><span className={isFill(s)?'solid':''}/>{s}</button>)}</div>{(tab===edu||tab===crm||tab===shop)&&<select value={subject} aria-label="Bo‘lim yoki mavzu" onChange={e=>{subjectSet(e.target.value);Q('');main.current.scrollTop=0}}><option value="">Barcha mavzular</option>{(tab===shop?shopTopics:tab===crm?crmTopics:subjects).map(s=><option key={s} value={s}>{s}</option>)}</select>}</div>
<div className={'grid '+(lowContrast?(neutral?'lowContrast ':'boost '):'')+(pale?'ink':'')}>{shown.map(x=><IconTile key={x.name} x={x} selected={a===x} style={x.styles[style]?style:(filled?"Filled":"Outline")} col={col} w={w} size={size} labels={labels} liked={favs.includes(x.name)} choose={choose}/>)}</div>
{!shown.length&&<center>{icon('search',32)}<p>{q?'Hech narsa topilmadi':'Hali ikonka saqlanmagan'}</p><button className="btn" onClick={()=>go(all)}>Barcha ikonkalar</button></center>}
</>}</main>
{!motion&&<article><div className="line"><h2>{a.uz||a.name}</h2><button title="Saqlash" aria-label="Saqlash" onClick={()=>star(a.name)}>{favs.includes(a.name)?<strong>♥</strong>:icon('heart',21)}</button><button className="exit" onClick={()=>B(false)}>{icon('close')}</button></div>
{a.uz&&<div className="eduMeta">{a.subject||a.cat} · {a.name}</div>}
<div className={'preview '+(bg!==pale?'ink':'')}><i style={actual?{width:size,height:size}:undefined} className={actual?"actual":""} dangerouslySetInnerHTML={{__html:data}}/><button title="Fon" onClick={()=>G(!bg)}>{icon('layers',17)}</button><button className="scale" onClick={()=>R(!actual)} title="Haqiqiy o‘lcham">{size} × {size} · {actual?"Kattalashtirish":"1:1"}</button></div>
{tab===studio&&<div className="compare">{['Market','Outline','Filled'].map(st=><button key={st} aria-pressed={style===st} onClick={()=>S(st)}><i dangerouslySetInnerHTML={{__html:svg(a,st,'currentColor',24,isFill(st)?edge:weight*24/size)}}/>{st}</button>)}</div>}
<div className="line"><h3>Tahrirlash</h3><button className="reset" onClick={()=>{Z(24);W(tab===studio?1.5:2);E(0);color(dark?'#FFFFFF':palette[0],true);G(false);R(false);S(tab===studio?'Market':'Outline')}}>{icon('refresh',15)} Tiklash</button></div>
{control('O‘lcham',size,Z,12,256,1)}
{control(filled?'Tashqi chiziq':'Chiziq qalinligi',w,update,filled?0:.5,4,.25)}
<div className="presets">{[.5,1,1.5,2,3].map(v=><button className={v===w?'chosen':''} key={v} onClick={()=>update(v)}>{v}</button>)}</div>
<section><b>Rang</b><div className="paint"><input aria-label="Rang" type="color" value={col} onChange={e=>color(e.target.value)}/><input aria-label="HEX" value={hex} onChange={e=>color(e.target.value)} onBlur={()=>H(col)} maxLength={7}/><small>HEX</small></div>
<div className="swatches">{palette.map(p=><button title={p} key={p} style={{background:p}} onClick={()=>color(p)} className={p===col?'picked':''}/>)}</div></section>
<hr/><button className="btn primary wide" onClick={copy}>{icon('copy')} SVG kodini nusxalash</button>
<div className="actions"><button className="btn" onClick={()=>save(new Blob([data],{type:'image/svg+xml'}),filename+'.svg')}>{icon('download',16)}SVG</button><button className="btn" onClick={png}>PNG</button><button className="btn" onClick={()=>K(!code)}>{icon('code',16)} HTML</button></div>
{code&&<textarea aria-label="HTML" readOnly value={data} onFocus={e=>e.target.select()}/>}</article>}
{notice&&<div role="status">{notice}</div>}
</div>}
createRoot(document.getElementById('root')).render(<App/>)


