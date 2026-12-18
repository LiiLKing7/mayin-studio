import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Motion,matches,motionZip} from './motion'
function Gallery(){
const [category,filter]=useState(''),[q,Q]=useState(''),[dark,D]=useState(()=>matchMedia('(prefers-color-scheme: dark)').matches)
let items=matches(q,category)
return <div className={'app standalone '+(dark?'dark':'')}><header><h2>Mayin Motion</h2><div className="search"><input aria-label="Qidiruv" value={q} onChange={e=>Q(e.target.value)} placeholder="Animatsiya qidirish…"/></div><button className="btn" aria-label="Mavzu" onClick={()=>D(!dark)}>{dark?'☀':'☾'}</button><button className="btn primary" disabled={!items.length} onClick={()=>motionZip(items)}>ZIP ↓</button></header><main><Motion items={items} category={category} setCategory={filter} reset={()=>{Q('');filter('')}}/></main></div>
}
createRoot(document.getElementById('root')).render(<Gallery/>)

