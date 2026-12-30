import {groups,href,slugOf,translate,type Locale} from '@/content/routes'
import {categoryByRoute,intentOf,isHidden,pageTitle as title} from '@/content/registry'
import {destinationForService} from '@/content/destinations'
import {service,stages} from '@/content/services'
import {checklist,listIds} from '@/content/lists'
import {related} from '@/content/site'
import {text} from '@/messages/site'
import type {Post} from '@/lib/demo-types'
import {Offers} from '../sections/Offers'
import {PageHero} from '../sections/PageHero'
import {SharedConsult} from '../sections/PageCTA'
import {FaqSection} from '../sections/FaqSection'
import {HowItWorksSection} from '../sections/process/HowItWorksSection'
import {DestinationsSection} from '../sections/destinations/DestinationsSection'
import {BlogPreviewSection} from '../sections/blog/BlogPreviewSection'
import {HelpSection,IndexSection,Related} from '../sections/inner/Sections'
import {AnimatedTextLink} from '../ui/AnimatedTextLink'
import {Decision} from './Decisions'

export function Service({l,id,posts,stage}:{l:Locale;id:number;posts:Post[];stage?:string}){
 if(isHidden(id))return <>
 <PageHero l={l} id={id} heading={text(l,'unavailableTitle')} lead={text(l,'unavailableLead')}><div className="actions"><SharedConsult l={l} showArrow/><AnimatedTextLink className="jump" variant="emphasis" href={href(l,2)}>{title(l,2)}</AnimatedTextLink></div></PageHero>
 </>
 const category=categoryByRoute(id)
 const heading=category?translate(l,category.heading):title(l,id)
 const intro=category&&translate(l,category.description)
 const intent=category?intentOf(category):groups[id]?{}:{purpose:String(id),destination:destinationForService(id)}
 const other=category?category.travels?23:27:groups[id]?23:27
 const entry=<div className="actions"><SharedConsult l={l} intent={intent} showArrow/><AnimatedTextLink className="jump" variant="emphasis" href={href(l,other)}>{title(l,other)}</AnimatedTextLink></div>
 if(groups[id])return <>
 <PageHero l={l} id={id} heading={heading} lead={intro??text(l,id===4?'adminIntro':'businessIntro')}>{entry}</PageHero>
 {category?<Offers l={l} id={category.id}/>:<IndexSection l={l} heading={text(l,id===4?'start':'popular')} ids={groups[id]}/>}
 {category?.travels&&<DestinationsSection l={l}/>}
 <HowItWorksSection l={l} intent={intent}/>
 {category?<BlogPreviewSection l={l} posts={posts.filter(p=>groups[id].includes(p.service))} chosen="blogTitle"/>:<Related l={l} ids={[...related[id],27]}/>}
 <FaqSection l={l} keys={category?['countries','prepare','approval','unsure']:['prepare','appointment','next','unsure']}/>
 </>
 const info=service(l,id)
 const guides=posts.filter(p=>p.service===id)
 const list=listIds.includes(id)?checklist(l,id):undefined
 const replaced=category?.help
 const prep=category?.prepare?category.prepare.map(item=>translate(l,item))
   :list?Object.values(list.roles).map(role=>role.groups[0].tasks[0]):Object.values(info.tips)
 // A single suggestion is joined by two general ones.
 const more=related[id].length<2?[...new Set([...related[id],23,25])].slice(0,3):related[id]
 return <>
 <PageHero l={l} id={id} heading={heading} lead={intro??info.lead}>{entry}</PageHero>
 {!replaced&&<Decision l={l} id={id} options={stages(l,id)} tips={info.tips} question={info.question} list={list} initial={stage}/>}
 {category&&<Offers l={l} id={category.id}/>}
 <HelpSection l={l} help={replaced?translate(l,replaced):info.help} note={id<10?text(l,'authority'):undefined} prep={prep}>
 {!list&&!replaced&&<AnimatedTextLink className="chip" href={id>=14?href(l,24,slugOf(14)):href(l,23)}>{title(l,id>=14?24:23)}</AnimatedTextLink>}
 </HelpSection>
 <HowItWorksSection l={l} intent={intent}/>
 {guides.length>0&&<BlogPreviewSection l={l} posts={[...guides,...posts.filter(p=>p.service!==id&&!isHidden(p.service))]} chosen="blogTitle"/>}
 <Related l={l} ids={more}/>
 <FaqSection l={l} keys={id===12||id===7?['prepare','appointment','next','unsure']:id>=14?['prepare','next','unsure','digital']:['prepare','approval','next','helper']}/>
 </>
}
