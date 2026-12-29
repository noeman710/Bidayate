import type {Key} from '@/messages/site'
import {categoryRoutes,registry} from './registry'
import {destinationRoutes} from './destinations'
import {sitemapRoute} from './routes'
export const covers:Record<number,string>={1:'hero',4:'documents',5:'business',6:'family',7:'study',8:'work',9:'business',11:'documents',12:'office',13:'phone',14:'business',16:'work',17:'traveler',18:'street',26:'team',27:'phone',32:'winding-road',
 ...Object.fromEntries(registry.map(category=>[category.route,category.photo]))}
export const related:Record<number,number[]>={
  3:[17,23],4:[23],5:[9],
  6:[13],7:[11,12],8:[13],9:[11,14],10:[6,8],11:[23,12,13],12:[11,13],13:[11],14:[9],15:[4,12],16:[15],
  18:[12,23,20],19:[20,23,25,2],26:[2,27]
}
export const leads:Partial<Record<number,Key>>={1:'heroLead',2:'start',17:'destinationsLead',18:'move',19:'guideLead',20:'guideLead',23:'review',26:'team',27:'demo',28:'step1',29:'detail3',30:'privacy',31:'terms',32:'lostLead',33:'sitemapLead'}
export const origin='http://localhost:3000'
export const pageSize=4
export const footerGroups:{heading:Key|number;links:number[]}[]=[
  { heading: 'officeGroup', links: [26,27,17,...destinationRoutes] },
  { heading: 2, links: [2,...categoryRoutes] },
  { heading: 19, links: [19,20,23,25,sitemapRoute] },
]

/** Unverified social proof. Enable a section only once the client has confirmed it. */
export const socialProof={
  team:{enabled:false,link:'team' as Key,photo:'team'},
}
export const officeLinks = ['contactOffice','hours','directions'] as const
export const legalLinks = [30,31]
