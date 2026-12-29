'use client'
import {useContext,useEffect,useMemo,useState,useSyncExternalStore} from 'react'
import {Checkbox,CheckboxGroup,Meter,RadioGroup} from '../ui/Choice'
import {TextField} from '../ui/Field'
import {href,slugOf,type Locale} from '@/content/routes'
import {categoryOfPurpose,pageTitle as title} from '@/content/registry'
import {destinationForService} from '@/content/destinations'
import {text} from '@/messages/site'
import {formText} from '@/messages/forms'
import {Consult,Share,useCarriedDestination,type Intent} from '../ui/Actions'
import {ShareIntent} from '../sections/PageCTA'
import {AnimatedTextLink} from '../ui/AnimatedTextLink'
import {Button} from '../ui/Button'

type Base={l:Locale;id:number}
type Choices=Record<string,string>
type List={scope:string;roles:Record<string,{label:string;groups:{title:string;tasks:string[]}[]}>}
function intentFor(id:number,stage?:string,role?:string,destination?:string):Intent{
 if(id===9&&stage==='local')return {purpose:'14'}
 return {purpose:String(id),destination:destinationForService(id)??(categoryOfPurpose(String(id))?.travels?destination:undefined),stage:id===6?undefined:stage,role:id===6?role:role==='sponsor'||role==='employer'?'helper':undefined}
}
function useSelection(id:number,stage?:string,role?:string,extra=''){
 const share=useContext(ShareIntent)
 const destination=useCarriedDestination(id)
 const intent=useMemo(()=>{
   const current=intentFor(id,stage,role,destination)
   const key=id===16?'tools':id===12?'location':undefined
   if(key&&extra)current[key]=extra
   return current
 },[id,stage,role,extra,destination])
 useEffect(()=>share(intent),[share,intent])
 return intent
}
export function Decision({l,id,options,tips,question,list,initial}:Base&{options:Choices;tips:Choices;question:string;list?:List;initial?:string}){
 const [option,set]=useState(initial&&Object.hasOwn(options,initial)?initial:Object.keys(options)[0])
 const [extra,change]=useState('')
 const local=id===9&&option==='local'
 const intent=useSelection(id,option,option,extra)
 const extraKey=id===16?'tools':id===12?'location':undefined
 const roles=list?Object.keys(list.roles):[]
 return <div className="stack decision">
 <RadioGroup l={l} name="choice" label={question} options={options} value={option} onChange={set}/>
 {extraKey&&<TextField l={l} marker="optional" label={text(l,extraKey)} placeholder={formText(l,`${extraKey}Placeholder`)} hint={formText(l,`${extraKey}Hint`)} autoComplete="off" dir={extra?'auto':undefined} value={extra} onChange={e=>change(e.target.value)} maxLength={100}/>}
 <p aria-live="polite">{tips[option]}</p>
 {list&&<div className="links">{(id===6?[option]:roles).map(role=>{
 const url=href(l,24,slugOf(local?14:id))
 const query=new URLSearchParams(local?{}:{role})
 if(!local&&id!==6)query.set('stage',option)
 return <AnimatedTextLink variant="emphasis" key={role} href={url+(query.size?'?'+query:'')}>{id===6?text(l,'familyList'):local?title(l,14):`${title(l,24)}: ${list.roles[role].label}`}</AnimatedTextLink>
 })}</div>}
 <div className="actions"><Consult l={l} intent={intent} showArrow/><AnimatedTextLink variant="emphasis" href={href(l,27)}>{title(l,27)}</AnimatedTextLink></div>
 </div>
}
function subscribe(update:()=>void){
 window.addEventListener('bidayate-list',update)
 return ()=>window.removeEventListener('bidayate-list',update)
}
export function Tasks({l,id,list,initial,stage}:Base&{list:List;initial?:string;stage?:string}){
 const [role,set]=useState(initial&&Object.hasOwn(list.roles,initial)?initial:Object.keys(list.roles)[0])
 useSelection(id,stage,role)
 const key=`bidayate-list:${id}:${role}`
 const value=useSyncExternalStore(subscribe,()=>sessionStorage.getItem(key)||'',()=>'')
 const groups=list.roles[role].groups
 const total=groups.reduce((count,g)=>count+g.tasks.length,0)
 const checked=new Set(value.split(',').filter(Boolean))
 function save(next:Set<string>){
 sessionStorage.setItem(key,[...next].join(','))
 window.dispatchEvent(new Event('bidayate-list'))
 }
 function change(next:string){
 set(next)
 const url=new URL(location.href)
 url.searchParams.set('role',next)
 history.replaceState(null,'',url)
 }
 const fmt=new Intl.NumberFormat(l)
 return <div className="stack tasks">
 {Object.keys(list.roles).length>1&&<RadioGroup l={l} name="role" label={text(l,'role')} options={Object.fromEntries(Object.entries(list.roles).map(([k,v])=>[k,v.label]))} value={role} onChange={change}/>}
 <div className="row task-progress"><div className="meter-group"><Meter max={total} value={checked.size} label={text(l,'checklistProgress')} valueLabel={`${fmt.format(checked.size)} / ${fmt.format(total)}`}/><bdi aria-live="polite" dir="ltr">{fmt.format(checked.size)} / {fmt.format(total)}</bdi></div>
 <Button variant="text" onClick={()=>save(new Set())}>{text(l,'reset')}</Button></div>
 {groups.map((g,i)=><CheckboxGroup key={g.title} label={g.title}>{g.tasks.map((task,j)=>{
 const k=`${i}:${j}`
 return <Checkbox key={k} checked={checked.has(k)} onChange={on=>{const next=new Set(checked);if(on)next.add(k);else next.delete(k);save(next)}}>{task}</Checkbox>
 })}</CheckboxGroup>)}
 <Share l={l}/><p>{text(l,'review')}</p>
 <AnimatedTextLink href={href(l,id)}>{title(l,id)}</AnimatedTextLink>
 </div>
}
