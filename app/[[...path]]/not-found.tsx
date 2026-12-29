'use client'
import {usePathname} from 'next/navigation'
import {split} from '@/content/routes'
import {Missing} from '@/components/layout/Shell'
export default function NotFound(){
 const {locale}=split(usePathname().split('/').filter(Boolean))
 return <Missing l={locale}/>
}
