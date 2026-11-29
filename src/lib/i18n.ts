import type { Lang } from './types'

export const I18N = {
  ru: {
    headline: 'Когда работаю',
    now: 'Сейчас',
    working: 'Работаю',
    notWorking: 'Не работаю',
    untilEnd: 'До конца смены',
    untilNext: 'До следующей смены',
    upcoming: 'Ближайшие',
    legend: 'Обозначения',
    work: 'Работа',
    off: 'Выходной',
    spillMorning: 'Хвост смены',
    today: 'Сегодня',
    month: 'Месяц',
    week: 'Неделя',
    day: 'День',
    themeAuto: 'Авто',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    continuesFrom: 'Продолжение смены с',
    noShift: 'Смен нет',
    weekOf: 'Неделя',
    schedule: 'Расписание',
    onLine: 'На линии',
    copyLink: 'Ссылка',
    copied: 'Скопировано',
    openGithub: 'GitHub',
    tip: 'Зелёный день = старт смены в 21:00. Утро до 09:00 — та же смена.',
  },
  en: {
    headline: 'When I work',
    now: 'Now',
    working: 'Working',
    notWorking: 'Off duty',
    untilEnd: 'Until shift ends',
    untilNext: 'Until next shift',
    upcoming: 'Upcoming',
    legend: 'Legend',
    work: 'Work',
    off: 'Day off',
    spillMorning: 'Shift tail',
    today: 'Today',
    month: 'Month',
    week: 'Week',
    day: 'Day',
    themeAuto: 'Auto',
    themeLight: 'Light',
    themeDark: 'Dark',
    continuesFrom: 'Continuation from',
    noShift: 'No shifts',
    weekOf: 'Week of',
    schedule: 'Schedule',
    onLine: 'On shift',
    copyLink: 'Copy link',
    copied: 'Copied',
    openGithub: 'GitHub',
    tip: 'Teal day = shift starts at 21:00. Morning until 09:00 is the same shift.',
  },
} as const

export type I18nKey = keyof typeof I18N.en

export const MONTHS: Record<Lang, string[]> = {
  ru: ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'],
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
}

export const MONTHS_GEN: Record<Lang, string[]> = {
  ru: ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
}

export const DOW: Record<Lang, string[]> = {
  ru: ['пн','вт','ср','чт','пт','сб','вс'],
  en: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
}

export function detectLang(): Lang {
  const saved = localStorage.getItem('kogda.lang')
  if (saved === 'ru' || saved === 'en') return saved
  return (navigator.language || 'en').toLowerCase().startsWith('ru') ? 'ru' : 'en'
}

export function capitalize(s: string) {
  return s ? s[0].toUpperCase() + s.slice(1) : s
}
