import type { ComponentProps } from 'react'

// Adapted from shadcn/ui, new-york-v4 Card and Button (MIT, Copyright (c) 2023 shadcn).
export function Card({ className = '', ...props }: ComponentProps<'div'>) {
  return <div data-slot="card" className={'flex flex-col rounded-2xl border border-line bg-paper ' + className} {...props} />
}

export function Button({ className = '', ...props }: ComponentProps<'button'>) {
  return <button type="button" data-slot="button" className={'inline-flex w-full items-center justify-center gap-3 rounded-lg bg-forest px-5 py-3.5 font-semibold text-white hover:bg-deep disabled:cursor-not-allowed disabled:opacity-55 ' + className} {...props} />
}
