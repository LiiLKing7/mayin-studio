import React,{useRef,useState,useEffect} from 'react'
import {Frame,FramePanel,FrameFooter,FrameTitle,FrameDescription} from './frame'
import {zipSync,strToU8} from 'fflate'
import scenes from './motion.json'
const norm=v=>v.toLowerCase().replace(/[ʻʼ‘’']/g,'').trim()
export function matches(q,category){
return scenes.filter(a=>(!category||category===a.cat)&&norm([a.id,a.title,a.cat].join(' ')).includes(norm(q)))
}
function save(data,type,name){
const link=document.createElement('a')
link.href=URL.createObjectURL(new Blob([data],{type}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),6000)
}
export function motionZip(items){
const files={}
for(const a of items)for(const k of ['svg','html'])files[a.id+'.'+k]=strToU8(a[k])
save(zipSync(files),'application/zip','Mayin-Motion-'+items.length+'.zip')
}
function Downloads({a}){return <div className="downloads">{['svg','html'].map(k=><button key={k} title={a.title+' · '+k.toUpperCase()} onClick={()=>save(a[k],k==='svg'?'image/svg+xml':'text/html;charset=utf-8',a.id+'.'+k)}>{k.toUpperCase()} <span>↓</span></button>)}</div>}
const Art=React.memo(function Art({a,paused}){
const ref=useRef(),art=React.useMemo(()=>({__html:a.svg}),[a])
useEffect(()=>{
const el=ref.current.firstElementChild
el.setCurrentTime(matchMedia('(prefers-reduced-motion: reduce)').matches?2.55:(scenes.indexOf(a)*.731)%4.8)
},[a])
useEffect(()=>{let el=ref.current.firstElementChild;if(paused)el.pauseAnimations();else el.unpauseAnimations()},[paused,a])
return <div className="inkArt" ref={ref} dangerouslySetInnerHTML={art}/>
})
export function Motion({items,category,setCategory,reset}){
const [paused,pause]=useState(()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches)
const [active,open]=useState(null),dlg=useRef()
useEffect(()=>{if(active)dlg.current.showModal()},[active])
return <div className="motionView">
<div className="line heading"><h1>Animatsiyalar <em>{items.length}</em></h1><button className="btn" onClick={()=>pause(!paused)}>{paused?'▷ Davom etish':'Ⅱ Pauza'}</button></div>
<div className="motionFilter">{['',...new Set(scenes.map(a=>a.cat))].map(c=><button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c||'Barchasi'}</button>)}</div>
<div className="motionGrid">{items.map(a=><Frame key={a.id}>
<FramePanel><button className="zoomArt" aria-label={a.title} onClick={()=>open(a)}><Art a={a} paused={paused||!!active}/></button></FramePanel>
<FrameFooter><div><FrameTitle>{a.title}</FrameTitle><FrameDescription>{a.cat}</FrameDescription></div><Downloads a={a}/></FrameFooter>
</Frame>)}</div>
{!items.length&&<center><p>Hech narsa topilmadi</p><button className="btn" onClick={reset}>Barchasini ko‘rish</button></center>}
<dialog ref={dlg} onClose={()=>open(null)} aria-label={active?.title}>{active&&<><div className="line"><h2>{active.title}</h2><button className="btn" aria-label="Yopish" onClick={()=>dlg.current.close()}>×</button></div><Art a={active} paused={paused}/><p>{active.desc}</p><div className="line"><button className="btn" onClick={()=>pause(!paused)}>{paused?'Davom etish':'Pauza'}</button><Downloads a={active}/></div></>}</dialog>
</div>}

