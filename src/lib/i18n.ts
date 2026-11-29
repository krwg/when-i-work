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
    tip: 'Зелёный день = старт смены в 21:00. Утро до 09:00 — та же смена.',
    privacy: 'Публичный график · без личных данных',
    beforeRange: 'До начала опубликованного периода',
    afterRange: 'После опубликованного периода',
    offline: 'Оффлайн · показан последний известный график',
    menu: 'Меню',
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
    tip: 'Teal day = shift starts at 21:00. Morning until 09:00 is the same shift.',
    privacy: 'Public schedule · no personal data',
    beforeRange: 'Before the published range',
    afterRange: 'After the published range',
    offline: 'Offline · showing last known schedule',
    menu: 'Menu',
  },
} as const

export type I18nKey = keyof typeof I18N.en

export function detectLang(): Lang {
  const saved = localStorage.getItem('kogda.lang')
  if (saved === 'ru' || saved === 'en') return saved
  const fromUrl = new URLSearchParams(window.location.search).get('lang')
  if (fromUrl === 'ru' || fromUrl === 'en') return fromUrl
  return (navigator.language || 'en').toLowerCase().startsWith('ru') ? 'ru' : 'en'
}
