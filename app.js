const I18N = {
  ru: {
    headline: 'Когда работаю',
    now: 'Сейчас',
    working: 'Работаю',
    notWorking: 'Не работаю',
    untilEnd: 'До конца смены',
    untilNext: 'До следующей смены',
    nextShift: 'Следующая смена',
    upcoming: 'Ближайшие',
    legend: 'Обозначения',
    work: 'Работа',
    off: 'Выходной',
    today: 'Сегодня',
    month: 'Месяц',
    week: 'Неделя',
    day: 'День',
    theme: 'Тема',
    themeAuto: 'Авто',
    themeLight: 'Светлая',
    themeDark: 'Тёмная',
    shiftTonight: 'Смена с 21:00',
    continuesFrom: 'Продолжение смены с',
    noShift: 'Смен нет',
    starts: 'начало',
    ends: 'конец',
    weekOf: 'Неделя',
    schedule: 'Расписание',
    onLine: 'На линии',
    spilloverNote: 'Хвост ночной смены до 09:00',
  },
  en: {
    headline: 'When I work',
    now: 'Now',
    working: 'Working',
    notWorking: 'Off duty',
    untilEnd: 'Until shift ends',
    untilNext: 'Until next shift',
    nextShift: 'Next shift',
    upcoming: 'Upcoming',
    legend: 'Legend',
    work: 'Work',
    off: 'Day off',
    today: 'Today',
    month: 'Month',
    week: 'Week',
    day: 'Day',
    theme: 'Theme',
    themeAuto: 'Auto',
    themeLight: 'Light',
    themeDark: 'Dark',
    shiftTonight: 'Shift from 21:00',
    continuesFrom: 'Continuation from',
    noShift: 'No shifts',
    starts: 'starts',
    ends: 'ends',
    weekOf: 'Week of',
    schedule: 'Schedule',
    onLine: 'On shift',
    spilloverNote: 'Overnight tail until 09:00',
  },
};

const MONTHS = {
  ru: ['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'],
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
};
const MONTHS_GEN = {
  ru: ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
  en: ['January','February','March','April','May','June','July','August','September','October','November','December'],
};
const DOW = {
  ru: ['пн','вт','ср','чт','пт','сб','вс'],
  en: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
};

/** @type {any} */
let cfg = null;
/** @type {Map<string, {date:string,start:string,end:string}>} */
let startByDate = new Map();
/** @type {Array<{date:string,start:string,end:string,startMs:number,endMs:number}>} */
let shifts = [];

let lang = 'en';
let themeMode = 'auto'; // auto | light | dark
let view = 'month'; // month | week | day
let cursor = { year: 2026, month: 12, date: '2026-12-01' };
let selected = null;
let raf = 0;

const els = {
  profileName: document.getElementById('profileName'),
  statusCard: document.getElementById('statusCard'),
  statusTitle: document.getElementById('statusTitle'),
  statusTimer: document.getElementById('statusTimer'),
  statusSub: document.getElementById('statusSub'),
  upcomingList: document.getElementById('upcomingList'),
  tzNote: document.getElementById('tzNote'),
  viewTitle: document.getElementById('viewTitle'),
  weekdayRow: document.getElementById('weekdayRow'),
  viewRoot: document.getElementById('viewRoot'),
  btnToday: document.getElementById('btnToday'),
  btnPrev: document.getElementById('btnPrev'),
  btnNext: document.getElementById('btnNext'),
  btnLang: document.getElementById('btnLang'),
  btnTheme: document.getElementById('btnTheme'),
};

function t(key) {
  return I18N[lang][key] || I18N.en[key] || key;
}

function pad(n, w = 2) {
  return String(n).padStart(w, '0');
}

function parseYmd(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return { y, m, d };
}

function ymdFromUtcParts(y, m, d) {
  return `${y}-${pad(m)}-${pad(d)}`;
}

function addDays(ymd, delta) {
  const { y, m, d } = parseYmd(ymd);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return ymdFromUtcParts(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

function daysBetween(a, b) {
  const A = parseYmd(a);
  const B = parseYmd(b);
  const ms = Date.UTC(B.y, B.m - 1, B.d) - Date.UTC(A.y, A.m - 1, A.d);
  return Math.round(ms / 86400000);
}

function wallParts(ms, timeZone) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(ms));
  const get = (type) => parts.find((p) => p.type === type)?.value;
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    hour: Number(get('hour')),
    minute: Number(get('minute')),
    second: Number(get('second')),
  };
}

function wallDate(ms, timeZone) {
  return wallParts(ms, timeZone).date;
}

function zonedDateTimeToUtc(ymd, hm, timeZone) {
  const [year, month, day] = ymd.split('-').map(Number);
  const [hour, minute] = hm.split(':').map(Number);
  let guess = Date.UTC(year, month - 1, day, hour, minute, 0);
  for (let i = 0; i < 4; i += 1) {
    const wall = wallParts(guess, timeZone);
    const [wy, wm, wd] = wall.date.split('-').map(Number);
    const want = Date.UTC(year, month - 1, day, hour, minute);
    const got = Date.UTC(wy, wm - 1, wd, wall.hour, wall.minute);
    guess += want - got;
  }
  return guess;
}

function isWorkStartDate(ymd) {
  const p = cfg.pattern;
  const cycle = p.workDays + p.offDays;
  const idx = daysBetween(p.anchorDate, ymd);
  const phase = ((idx % cycle) + cycle) % cycle;
  return phase < p.workDays;
}

function buildShifts() {
  const p = cfg.pattern;
  const tz = cfg.profile.timezone;
  startByDate = new Map();
  shifts = [];
  let cur = p.from;
  while (cur < p.until) {
    if (isWorkStartDate(cur)) {
      const startMs = zonedDateTimeToUtc(cur, p.start, tz);
      const endDate = addDays(cur, 1);
      const endMs = zonedDateTimeToUtc(endDate, p.end, tz);
      const shift = { date: cur, start: p.start, end: p.end, startMs, endMs };
      startByDate.set(cur, shift);
      shifts.push(shift);
    }
    cur = addDays(cur, 1);
  }
  shifts.sort((a, b) => a.startMs - b.startMs);
}

function activeShift(nowMs) {
  return shifts.find((s) => nowMs >= s.startMs && nowMs < s.endMs) || null;
}

function nextShift(nowMs) {
  return shifts.find((s) => s.startMs > nowMs) || null;
}

function formatMs(ms) {
  const total = Math.max(0, ms);
  const h = Math.floor(total / 3600000);
  const m = Math.floor((total % 3600000) / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const milli = Math.floor(total % 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(milli, 3)}`;
}

function detectLang() {
  const saved = localStorage.getItem('kogda.lang');
  if (saved === 'ru' || saved === 'en') return saved;
  const nav = (navigator.language || 'en').toLowerCase();
  return nav.startsWith('ru') ? 'ru' : 'en';
}

function detectThemeMode() {
  const saved = localStorage.getItem('kogda.theme');
  if (saved === 'auto' || saved === 'light' || saved === 'dark') return saved;
  return 'auto';
}

function applyTheme() {
  const dark =
    themeMode === 'dark' ||
    (themeMode === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]:not([media])') ||
    document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#000000' : '#ffffff');
  els.btnTheme.textContent =
    themeMode === 'auto' ? t('themeAuto') : themeMode === 'light' ? t('themeLight') : t('themeDark');
}

function applyI18n() {
  document.documentElement.lang = lang;
  document.title = lang === 'ru' ? 'Когда работаю' : 'When I work';
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    const key = node.getAttribute('data-i18n');
    node.textContent = t(key);
  });
  els.btnLang.textContent = lang.toUpperCase();
  const hl = cfg.profile.headline;
  const kicker = document.querySelector('.brand-kicker');
  if (kicker) kicker.textContent = typeof hl === 'string' ? hl : hl[lang] || hl.en;
  els.tzNote.textContent = cfg.profile.timezoneLabel;
  applyTheme();
  renderAll();
}

function capitalize(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

function formatDayShort(ymd) {
  const { y, m, d } = parseYmd(ymd);
  const nowY = parseYmd(wallDate(Date.now(), cfg.profile.timezone)).y;
  if (lang === 'ru') {
    const base = `${d} ${MONTHS_GEN.ru[m - 1]}`;
    return y === nowY ? base : `${base} ${y}`;
  }
  const base = `${MONTHS_GEN.en[m - 1]} ${d}`;
  return y === nowY ? base : `${base}, ${y}`;
}

function monthMatrix(year, month, weekStartsOn = 1) {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const firstDow = first.getUTCDay();
  const startOffset = (firstDow - weekStartsOn + 7) % 7;
  const start = new Date(Date.UTC(year, month - 1, 1 - startOffset));
  const days = [];
  for (let i = 0; i < 42; i += 1) {
    const dt = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + i));
    days.push(ymdFromUtcParts(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()));
  }
  while (days.length > 35) {
    const last = days.slice(-7);
    if (last.every((d) => parseYmd(d).m !== month)) days.splice(-7, 7);
    else break;
  }
  return days;
}

function weekDates(anchorYmd, weekStartsOn = 1) {
  const { y, m, d } = parseYmd(anchorYmd);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const offset = (dow - weekStartsOn + 7) % 7;
  const start = addDays(anchorYmd, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

function renderStatus(nowMs = Date.now()) {
  const current = activeShift(nowMs);
  const next = nextShift(nowMs);
  if (current) {
    els.statusCard.dataset.state = 'on';
    els.statusTitle.textContent = t('working');
    els.statusTimer.textContent = formatMs(current.endMs - nowMs);
    els.statusSub.textContent = `${t('untilEnd')} · ${current.start}→${current.end} (${formatDayShort(current.date)})`;
  } else {
    els.statusCard.dataset.state = 'off';
    els.statusTitle.textContent = t('notWorking');
    if (next) {
      els.statusTimer.textContent = formatMs(next.startMs - nowMs);
      els.statusSub.textContent = `${t('untilNext')} · ${formatDayShort(next.date)} ${next.start}`;
    } else {
      els.statusTimer.textContent = '00:00:00.000';
      els.statusSub.textContent = t('noShift');
    }
  }

  const upcoming = shifts.filter((s) => s.startMs > nowMs).slice(0, 4);
  els.upcomingList.innerHTML = upcoming.length
    ? upcoming
        .map(
          (s) => `<li>
            <strong>${formatDayShort(s.date)}</strong>
            <span>${s.start}–${s.end}</span>
          </li>`,
        )
        .join('')
    : `<li><strong>${t('noShift')}</strong><span>—</span></li>`;
}

function renderWeekdays() {
  const show = view === 'month';
  els.weekdayRow.hidden = !show;
  if (!show) return;
  const labels = DOW[lang];
  els.weekdayRow.innerHTML = labels.map((d) => `<span>${d}</span>`).join('');
}

function openDay(ymd) {
  selected = ymd;
  cursor = { ...cursor, date: ymd, year: parseYmd(ymd).y, month: parseYmd(ymd).m };
  renderView();
}

function renderMonth() {
  const { year, month } = cursor;
  els.viewTitle.textContent = `${capitalize(MONTHS[lang][month - 1])} ${year}`;
  const today = wallDate(Date.now(), cfg.profile.timezone);
  const days = monthMatrix(year, month, cfg.settings.weekStartsOn);
  els.viewRoot.innerHTML = `<div class="month-grid" role="grid">${days
    .map((ymd) => {
      const { m, d } = parseYmd(ymd);
      const work = startByDate.has(ymd);
      const spill = !work && startByDate.has(addDays(ymd, -1));
      const classes = [
        'day-cell',
        m !== month ? 'is-outside' : '',
        work ? 'is-work' : '',
        spill ? 'is-spill' : '',
        ymd === today ? 'is-today' : '',
        ymd === selected ? 'is-selected' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const meta = work
        ? `${cfg.pattern.start}–${cfg.pattern.end}`
        : spill
          ? `00:00–${cfg.pattern.end}`
          : '';
      return `<button type="button" class="${classes}" data-date="${ymd}">
        <span class="day-num">${d}</span>
        ${meta ? `<span class="cell-meta">${meta}</span>` : ''}
      </button>`;
    })
    .join('')}</div>`;
}

function renderWeek() {
  const days = weekDates(cursor.date, cfg.settings.weekStartsOn);
  const start = days[0];
  const end = days[6];
  els.viewTitle.textContent = `${t('weekOf')} ${formatDayShort(start)} – ${formatDayShort(end)}`;
  const today = wallDate(Date.now(), cfg.profile.timezone);
  els.viewRoot.innerHTML = `<div class="week-grid">${days
    .map((ymd) => {
      const work = startByDate.has(ymd);
      const spill = !work && startByDate.has(addDays(ymd, -1));
      const { y, m, d } = parseYmd(ymd);
      const dowIdx = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
      const classes = [
        'week-card',
        work ? 'is-work' : '',
        ymd === selected ? 'is-selected' : '',
        ymd === today ? 'is-today' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const meta = work
        ? `${cfg.pattern.start}–${cfg.pattern.end}`
        : spill
          ? `00:00–${cfg.pattern.end}`
          : t('off');
      return `<button type="button" class="${classes}" data-date="${ymd}">
        <span class="dow">${DOW[lang][dowIdx]}${ymd === today ? ` · ${t('today')}` : ''}</span>
        <span class="date">${d}</span>
        <span class="meta">${meta}</span>
      </button>`;
    })
    .join('')}</div>`;
}

function dayCoverage(ymd) {
  /** blocks on this calendar day: spillover morning and/or evening start */
  const blocks = [];
  const prev = addDays(ymd, -1);
  const prevShift = startByDate.get(prev);
  if (prevShift) {
    blocks.push({ from: '00:00', to: cfg.pattern.end, kind: 'spill', label: t('onLine') });
  }
  const start = startByDate.get(ymd);
  if (start) {
    blocks.push({ from: cfg.pattern.start, to: '24:00', kind: 'start', label: t('onLine') });
  }
  return blocks;
}

function hmToRatio(hm) {
  if (hm === '24:00') return 1;
  const [h, m] = hm.split(':').map(Number);
  return (h * 60 + m) / (24 * 60);
}

function renderDay() {
  const ymd = selected || cursor.date;
  const { y, m, d } = parseYmd(ymd);
  const dowIdx = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  const work = startByDate.has(ymd);
  els.viewTitle.textContent = lang === 'ru'
    ? `${d} ${MONTHS_GEN.ru[m - 1]} ${y}`
    : `${MONTHS.en[m - 1]} ${d}, ${y}`;

  const blocks = dayCoverage(ymd);
  const now = Date.now();
  const today = wallDate(now, cfg.profile.timezone);
  let nowLine = '';
  if (ymd === today) {
    const wall = wallParts(now, cfg.profile.timezone);
    const ratio = (wall.hour * 3600 + wall.minute * 60 + wall.second) / 86400;
    nowLine = `<div class="tl-now" style="left:${(ratio * 100).toFixed(4)}%"></div>`;
  }

  const hours = Array.from({ length: 24 }, (_, h) => `<span>${pad(h)}</span>`).join('');
  const tlBlocks = blocks
    .map((b) => {
      const left = hmToRatio(b.from) * 100;
      const right = hmToRatio(b.to) * 100;
      const width = Math.max(0.8, right - left);
      return `<div class="tl-block" style="left:${left}%;width:${width}%">${b.label} ${b.from}–${b.to === '24:00' ? '00:00+' : b.to}</div>`;
    })
    .join('');

  els.viewRoot.innerHTML = `
    <div class="day-panel">
      <button type="button" class="day-summary ${work ? 'is-work' : ''} ${ymd === selected ? 'is-selected' : ''}" data-date="${ymd}">
        <span class="dow">${DOW[lang][dowIdx]}</span>
        <span class="date">${d}</span>
        <span class="meta">${
          work
            ? `${cfg.pattern.start}–${cfg.pattern.end}`
            : startByDate.has(addDays(ymd, -1))
              ? `${t('continuesFrom')} ${addDays(ymd, -1).slice(8)}.${addDays(ymd, -1).slice(5, 7)} 21:00`
              : t('off')
        }</span>
      </button>
      <section class="timeline">
        <div class="timeline-head">
          <h3>${t('schedule')}</h3>
          <span style="color:var(--text-secondary);font-size:13px">${cfg.profile.timezoneLabel}</span>
        </div>
        <div class="timeline-track">${tlBlocks}${nowLine}</div>
        <div class="timeline-hours">${hours}</div>
      </section>
    </div>`;
}

function renderView() {
  renderWeekdays();
  if (view === 'month') renderMonth();
  else if (view === 'week') renderWeek();
  else renderDay();
}

function renderAll() {
  renderStatus();
  renderView();
}

function shiftCursor(delta) {
  if (view === 'month') {
    let { year, month } = cursor;
    month += delta;
    if (month < 1) { month = 12; year -= 1; }
    if (month > 12) { month = 1; year += 1; }
    cursor = { year, month, date: `${year}-${pad(month)}-01` };
  } else if (view === 'week') {
    const date = addDays(cursor.date, delta * 7);
    const { y, m } = parseYmd(date);
    cursor = { year: y, month: m, date };
    selected = date;
  } else {
    const date = addDays(selected || cursor.date, delta);
    const { y, m } = parseYmd(date);
    cursor = { year: y, month: m, date };
    selected = date;
  }
  renderView();
}

function goToday() {
  const today = wallDate(Date.now(), cfg.profile.timezone);
  const { y, m } = parseYmd(today);
  cursor = { year: y, month: m, date: today };
  selected = today;
  renderAll();
}

function bind() {
  els.btnPrev.addEventListener('click', () => shiftCursor(-1));
  els.btnNext.addEventListener('click', () => shiftCursor(1));
  els.btnToday.addEventListener('click', goToday);
  els.btnLang.addEventListener('click', () => {
    lang = lang === 'ru' ? 'en' : 'ru';
    localStorage.setItem('kogda.lang', lang);
    applyI18n();
  });
  els.btnTheme.addEventListener('click', () => {
    themeMode = themeMode === 'auto' ? 'light' : themeMode === 'light' ? 'dark' : 'auto';
    localStorage.setItem('kogda.theme', themeMode);
    applyTheme();
  });
  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      view = btn.getAttribute('data-view');
      document.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderView();
    });
  });
  els.viewRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-date]');
    if (!btn) return;
    const ymd = btn.getAttribute('data-date');
    selected = ymd;
    const { y, m } = parseYmd(ymd);
    cursor = { year: y, month: m, date: ymd };
    if (view === 'month') {
      // stay on month but highlight; double-purpose: switch to day on second thought — open day view
      view = 'day';
      document.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-view') === 'day'));
    }
    renderView();
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (themeMode === 'auto') applyTheme();
  });
}

function tick() {
  renderStatus(Date.now());
  raf = window.setTimeout(tick, 50);
}

async function boot() {
  const res = await fetch('./data/schedule.json', { cache: 'no-store' });
  cfg = await res.json();
  els.profileName.textContent = cfg.profile.name;
  buildShifts();

  lang = detectLang();
  themeMode = detectThemeMode();

  const today = wallDate(Date.now(), cfg.profile.timezone);
  const { y, m } = parseYmd(today);
  cursor = { year: y, month: m, date: today };
  selected = today;

  bind();
  applyI18n();
  tick();
}

boot().catch((err) => {
  els.statusTitle.textContent = 'Error';
  els.statusSub.textContent = String(err?.message || err);
  console.error(err);
});
