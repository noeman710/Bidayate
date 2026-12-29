import {groups,slugOf,translate,type Locale} from '@/content/routes'
import {categoryByRoute,intentOf,pageTitle as title} from '@/content/registry'
import {service,stages} from '@/content/services'
import {checklist,listIds} from '@/content/lists'
import {related,covers} from '@/content/site'
import {text} from '@/messages/site'
import type {Post} from '@/lib/demo-types'
import {Directory,Jump,Links} from '../sections/Blocks'
import {Offers} from '../sections/Offers'
import {PageHero} from '../sections/PageHero'
import {Consult} from '../ui/Actions'
import {FaqSection} from '../sections/FaqSection'
import {SectionWrapper} from '../layout/Grid'
import {Decision} from './Decisions'
export function Service({l,id,posts,stage}:{l:Locale;id:number;posts:Post[];stage?:string}){
 const category=categoryByRoute(id)
 const heading=category?translate(l,category.heading):title(l,id)
 const intro=category&&translate(l,category.description)
 const entry=category&&<div className="actions"><Consult l={l} intent={intentOf(category)} showArrow/><Jump l={l} id={category.travels?23:27} emphasis/></div>
 if(groups[id])return <>
 <PageHero l={l} id={id} variant="split" heading={heading} media={covers[id]}
   lead={intro??text(l,id===4?'adminIntro':'businessIntro')}>
   {entry??<Jump l={l} id={23} emphasis/>}
 </PageHero>
 {category?<Offers l={l} id={category.id}/>:<Directory ids={groups[id]} l={l}/>}
 <Links l={l} ids={related[id].filter(n=>n!==23)}><Jump l={l} id={27}/></Links></>
 const info=service(l,id)
 const guide=posts.find(p=>p.service===id)
 const list=listIds.includes(id)?checklist(l,id):undefined
 const replaced=category?.help
 const prep=category?.prepare?category.prepare.map(item=>translate(l,item))
   :list?Object.values(list.roles).map(role=>role.groups[0].tasks[0]):Object.values(info.tips)
 return <>
 <PageHero l={l} id={id} variant="split" heading={heading} lead={intro??info.lead} media={covers[id]}>
 {replaced?entry:<Decision l={l} id={id} options={stages(l,id)} tips={info.tips} question={info.question} list={list} initial={stage}/>}
 </PageHero>
 {category&&<Offers l={l} id={category.id}/>}
 <SectionWrapper layout="grid" className="editorial">
 <div className="stack"><h2>{text(l,'helpWith')}</h2><p>{replaced?translate(l,replaced):info.help}</p>
 {id<10&&<p>{text(l,'authority')}</p>}
 <Links ids={related[id]} l={l}>{guide&&<Jump id={22} l={l} slug={guide.slug}>{guide.title}</Jump>}</Links></div>
 <div className="stack preparation"><h2>{text(l,'prepare')}</h2>
 <ol>{prep.map(item=><li key={item}>{item}</li>)}</ol>
 {!list&&!replaced&&<Jump l={l} id={id>=14?24:23} slug={id>=14?slugOf(14):undefined}/>}</div>
 </SectionWrapper>
 <FaqSection l={l} keys={id===12||id===7?['appointment','next']:id>=14?['prepare','next','digital']:['prepare','approval','next']}/>
 </>
}
