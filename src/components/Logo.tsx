import { BRAND } from '../content'

export function Mark() {
  return (
    <span aria-hidden className="grid size-8 place-items-center rounded-sm bg-lime text-[15px] font-bold text-ink">
      S
    </span>
  )
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <Mark />
      <span className="text-[16px] font-semibold tracking-[-0.02em]">{BRAND.name}</span>
    </span>
  )
}
