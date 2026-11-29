import type { Lang } from './types'

export type HolidayMarkId = 'tree' | 'spark'

export type MicroHoliday = {
  /** Stable id for CSS / tests */
  id: string
  month: number
  day: number
  mark: HolidayMarkId
  title: { en: string; ru: string }
}

/**
 * Tiny registry — only these dates get character marks.
 * Add a row here; views stay dumb.
 */
export const MICRO_HOLIDAYS: readonly MicroHoliday[] = [
  {
    id: 'new-year',
    month: 1,
    day: 1,
    mark: 'tree',
    title: { en: 'New Year', ru: 'Новый год' },
  },
  {
    id: 'nye',
    month: 12,
    day: 31,
    mark: 'spark',
    title: { en: "New Year's Eve", ru: 'Канун Нового года' },
  },
] as const

export function holidayForYmd(ymd: string): MicroHoliday | null {
  const m = Number(ymd.slice(5, 7))
  const d = Number(ymd.slice(8, 10))
  return MICRO_HOLIDAYS.find((h) => h.month === m && h.day === d) ?? null
}

export function holidayTitle(h: MicroHoliday, lang: Lang) {
  return h.title[lang]
}
