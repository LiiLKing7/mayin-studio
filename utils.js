import {twMerge} from 'tailwind-merge'
import clsx from 'clsx'
export const cn=(...a)=>twMerge(clsx(a))
