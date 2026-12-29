'use client'
import {href,translate,type Locale} from '@/content/routes'
import {categoryById,intentOf,listedOffers,pageTitle as title} from '@/content/registry'
import {text} from '@/messages/site'
import {Consult,useCarriedDestination} from '../ui/Actions'
import {AnimatedTextLink} from '../ui/AnimatedTextLink'
import {ResponsiveGrid,SectionWrapper} from '../layout/Grid'
export function Offers({l,id}:{l:Locale;id:string}){
 const category=categoryById(id)!
 const carried=useCarriedDestination(category.route)
 const destination=category.travels?carried:undefined
 return <SectionWrapper className="offers"><h2>{translate(l,category.offersTitle)}</h2>
 {category.travels&&<p>{text(l,'authority')}</p>}
 <ResponsiveGrid as="ul">{listedOffers(category).map(offer=>{
 const name=translate(l,offer.label)
 const intent={...(offer.intent??intentOf(category)),...(destination?{destination}:{})}
 return <li key={offer.id} data-offer={offer.id}><h3>{name}</h3><p>{translate(l,offer.summary)}</p>
 <div className="actions">
 <Consult l={l} plain label="askAbout" intent={intent} name={`${text(l,'askAbout')}: ${name}`}/>
 {offer.route&&<AnimatedTextLink className="jump" href={href(l,offer.route)} aria-label={`${text(l,'seeDetails')}: ${title(l,offer.route)}`}>{text(l,'seeDetails')}</AnimatedTextLink>}
 </div></li>})}</ResponsiveGrid></SectionWrapper>
}
