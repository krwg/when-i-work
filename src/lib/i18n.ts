import type { Lang } from './types'

export const I18N = {
  ru: {
    headline: 'When I work',
    now: 'Сейчас',
    working: 'Работаю',
    notWorking: 'Не работаю',
    untilEnd: 'До конца смены',
    untilNext: 'До следующей смены',
    untilEndHint: 'До конца смены: с {start} до {end}, {day}',
    untilNextHint: 'До следующей смены: {day} в {start}',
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
    noShift: 'Ближайших смен пока нет',
    weekOf: 'Неделя',
    schedule: 'Расписание',
    onLine: 'На линии',
    copyLink: 'Скопировать ссылку',
    copied: 'Скопировано',
    tip: 'Зелёный день это старт смены в 21:00. Утро до 09:00 всё ещё та же смена.',
    tipLabel: 'Подсказка по графику',
    statusHint: 'Подсказка по статусу',
    beforeRange: 'Эта дата раньше опубликованного периода',
    afterRange: 'Эта дата позже опубликованного периода',
    offline: 'Нет сети. Показан сохранённый график.',
    menu: 'Меню',
    settings: 'Настройки',
    language: 'Язык',
    theme: 'Тема',
    exportIcs: 'Скачать смены (.ics)',
    backToday: 'Вернуться на сегодня',
  },
  en: {
    headline: 'When I work',
    now: 'Now',
    working: 'Working',
    notWorking: 'Off duty',
    untilEnd: 'Until the shift ends',
    untilNext: 'Until the next shift',
    untilEndHint: 'Until the shift ends: {start} to {end}, {day}',
    untilNextHint: 'Until the next shift: {day} at {start}',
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
    noShift: 'No upcoming shifts in range',
    weekOf: 'Week of',
    schedule: 'Schedule',
    onLine: 'On shift',
    copyLink: 'Copy link',
    copied: 'Copied',
    tip: 'A teal day is when the shift starts at 21:00. The morning after still belongs to that shift until 09:00.',
    tipLabel: 'Schedule tip',
    statusHint: 'Status tip',
    beforeRange: 'This date is before the published range',
    afterRange: 'This date is after the published range',
    offline: 'You are offline. Showing the saved schedule.',
    menu: 'Menu',
    settings: 'Settings',
    language: 'Language',
    theme: 'Theme',
    exportIcs: 'Download shifts (.ics)',
    backToday: 'Back to today',
  },
} as const

export type I18nKey = keyof typeof I18N.en

export function fill(template: string, vars: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? '')
}

export function detectLang(): Lang {
  const saved = localStorage.getItem('kogda.lang')
  if (saved === 'ru' || saved === 'en') return saved
  const fromUrl = new URLSearchParams(window.location.search).get('lang')
  if (fromUrl === 'ru' || fromUrl === 'en') return fromUrl
  return (navigator.language || 'en').toLowerCase().startsWith('ru') ? 'ru' : 'en'
}
