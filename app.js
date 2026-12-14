'use strict';
/* ============================================================
   НАСТРОЙКИ САЙТА — можно менять
   ============================================================ */
const SITE = {
  brand: 'JEKPE JEK',
  city: 'Өскемен',
  whatsapp: '77757068548',
};

/* ============================================================
   Помощники
   ============================================================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
const MATS = 'ABCD';
const mats = t => MATS.slice(0, t.mats || 1).split('');
const athlete = (t, id) => t.athletes.find(a => a.id === id);
const catById = (t, id) => t.categories.find(c => c.id === id);
const catAth = (t, cid) => t.athletes.filter(a => a.catId === cid);
const STATUS = { soon: 'Скоро', reg: 'Регистрация открыта', live: 'Идёт турнир', done: 'Завершён' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function normDate(s) {
  s = String(s || '').trim();
  let m = s.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  m = s.match(/^\d{4}-\d{2}-\d{2}/); return m ? m[0] : '';
}
function fmtDate(s) { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}.${m}.${y}`; }
// дата рождения: «15.03.2015», «15032015» или просто год «2015»
function parseBirth(s) {
  s = String(s || '').trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = s.replace(/\D/g, '');
  if (d.length === 4 && /^(19|20)/.test(d)) return `${d}-01-01`;
  const m = s.match(/^(\d{1,2})\D+(\d{1,2})\D+(\d{4})$/) || (d.length === 8 && [0, d.slice(0, 2), d.slice(2, 4), d.slice(4)]);
  if (!m || +m[1] < 1 || +m[1] > 31 || +m[2] < 1 || +m[2] > 12 || !/^(19|20)/.test(m[3])) return '';
  return `${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
}
function maskBirth(inp, e) {
  if (e && /^delete/.test(e.inputType || '')) return;
  const d = inp.value.replace(/\D/g, '').slice(0, 8);
  if (d.length === 4 && /^(19|20)/.test(d) && +d.slice(2) > 12) { inp.value = d; return; }
  inp.value = d.length > 4 ? `${d.slice(0, 2)}.${d.slice(2, 4)}.${d.slice(4)}` : d.length > 2 ? `${d.slice(0, 2)}.${d.slice(2)}` : d;
}
function birthBlur(inp) { const d = inp.value.replace(/\D/g, ''); if (d.length === 4 && /^(19|20)/.test(d)) inp.value = d; }
// телефон: всегда +7 (XXX) XXX-XX-XX
function fmtPhone(v) {
  let d = String(v || '').replace(/\D/g, ''); if (!d) return '';
  if (d.length > 11 && d[0] === '7' && /[78]/.test(d[1])) d = d.slice(1); // вставили «8 777…» после готового «+7 (»
  if (d[0] === '8') d = '7' + d.slice(1); if (d[0] !== '7') d = '7' + d;
  const r = d.slice(1, 11);
  return '+7' + (r ? ' (' + r.slice(0, 3) : '') + (r.length > 3 ? ') ' + r.slice(3, 6) : '') + (r.length > 6 ? '-' + r.slice(6, 8) : '') + (r.length > 8 ? '-' + r.slice(8, 10) : '');
}
function bindPhone(inp, required) {
  if (!inp) return;
  Object.assign(inp, { type: 'tel', inputMode: 'tel', autocomplete: 'tel', placeholder: '+7 (7__) ___-__-__' });
  if (inp.value) inp.value = fmtPhone(inp.value);
  const check = () => { const n = inp.value.replace(/\D/g, '').length; inp.setCustomValidity((required || n > 1) && n !== 11 ? 'Введите номер полностью: +7 и ещё 10 цифр' : ''); };
  inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+7 ('; });
  inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '').length <= 1) inp.value = ''; check(); });
  inp.addEventListener('input', e => { if (!/^delete/.test(e.inputType || '') || inp.value.replace(/\D/g, '').length) inp.value = fmtPhone(inp.value) || ''; check(); });
  check();
}
// пол по фамилии (если явно видно): -ова/-ева/-ина/-ая → Ж, -ов/-ев/-ин/-ский → М
function guessGender(name) {
  const w = String(name || '').trim().split(/\s+/)[0].toLowerCase();
  if (w.length < 4) return '';
  if (/(ова|ева|ёва|ина|ына|ская|цкая|ая)$/.test(w)) return 'F';
  if (/(ов|ев|ёв|ин|ын|ский|цкий|ий)$/.test(w)) return 'M';
  return '';
}
function ageAt(birth, date) {
  const b = new Date(birth), d = date ? new Date(date) : new Date();
  if (!birth || isNaN(b)) return null;
  let a = d.getFullYear() - b.getFullYear();
  if (d.getMonth() < b.getMonth() || (d.getMonth() === b.getMonth() && d.getDate() < b.getDate())) a--;
  return a;
}
const ageOf = (t, a) => a.birth ? ageAt(a.birth, t.date) : (a.age ?? null);
function normGender(s) { s = String(s || '').trim().toLowerCase(); if (!s) return ''; return /^(ж|д|f|w|дев)/.test(s) ? 'F' : 'M'; }
function plural(n, a, b, c) { n = Math.abs(n) % 100; const n1 = n % 10; return n > 10 && n < 20 ? c : n1 > 1 && n1 < 5 ? b : n1 === 1 ? a : c; }
function download(name, text, type) {
  const blob = new Blob([text], { type }); const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/* ---------- Excel: шаблон заявки и чтение заполненного файла ---------- */
let xlsxLib = null;
function loadXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return xlsxLib ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    s.onload = () => ok(window.XLSX); s.onerror = () => { xlsxLib = null; no(new Error('Не удалось загрузить модуль Excel. Проверьте интернет.')); };
    document.head.appendChild(s);
  });
}
const TPL_HEAD = ['Фамилия *', 'Имя *', 'Дата рождения (ДД.ММ.ГГГГ) *', 'Вес (кг) *', 'Пол (М/Ж) *', 'Разряд (Кю)', 'Клуб/Школа', 'Тренер'];
async function downloadTemplate(t) {
  const X = await loadXLSX();
  const rows = [
    [`ЗАЯВКА НА УЧАСТИЕ — ${t.name}${t.date ? ' · ' + fmtDate(t.date) : ''}`],
    ['Обязательные поля отмечены *. Одна строка — один спортсмен. Дату пишите как 02.07.2015, вес — числом (например 27.5), пол — М или Ж. Категорию сайт подберёт сам по полу, возрасту и весу. НЕ удаляйте строки 1–3. Заполненный файл загрузите на сайте кнопкой «Загрузить заполненный Excel».'],
    TPL_HEAD,
  ];
  const ws = X.utils.aoa_to_sheet(rows);
  ws['!cols'] = [18, 15, 26, 10, 11, 13, 24, 22].map(wch => ({ wch }));
  ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 7 } }];
  ws['!rows'] = [{ hpt: 22 }, { hpt: 60 }, { hpt: 20 }];
  // даты — как текст, чтобы Excel не путал день и месяц
  for (let r = 3; r < 203; r++) ws[X.utils.encode_cell({ r, c: 2 })] = { t: 's', v: '', z: '@' };
  ws['!ref'] = X.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: 202, c: 7 } });
  const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Заявка');
  X.writeFile(wb, `Шаблон заявки — ${t.name}.xlsx`.replace(/[\\/:*?"<>|]/g, ''));
}
function xlDate(v) {
  if (typeof v === 'number' && v > 1000) { const d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 10); }
  return normDate(v);
}
// Понимает и наш шаблон, и похожие таблицы: ищет строку заголовков и колонки по названиям
async function readEntriesXLSX(file) {
  const X = await loadXLSX();
  const wb = X.read(await file.arrayBuffer());
  const ws = wb.Sheets[wb.SheetNames[0]];
  const L = X.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
  const hi = L.findIndex(r => r.some(c => /^\s*(фамилия|ф\.?\s*и\.?\s*о)/i.test(String(c))));
  if (hi < 0) throw new Error('В файле не найдена строка заголовков (Фамилия, Имя…). Скачайте шаблон и заполните его.');
  const H = L[hi].map(c => String(c).toLowerCase());
  const col = re => H.findIndex(h => re.test(h));
  const C = { sur: col(/^\s*фамилия/), first: col(/^\s*имя/), fio: col(/ф\.?\s*и\.?\s*о/), birth: col(/рожд/), weight: col(/^\s*вес/), gender: col(/^\s*(пол|м\/ж)(?![а-яё])/),
    kyu: col(/кю|разряд|пояс/), club: H.findIndex(h => /клуб|школ|команд/.test(h) && !/ката/.test(h)), coach: col(/тренер/) };
  const get = (r, k) => C[k] < 0 ? '' : String(r[C[k]] ?? '').trim();
  const out = [];
  for (const r of L.slice(hi + 1)) {
    const name = C.fio >= 0 && get(r, 'fio') ? get(r, 'fio') : [get(r, 'sur'), get(r, 'first')].filter(Boolean).join(' ');
    if (!name) continue;
    const bv = C.birth < 0 ? '' : r[C.birth];
    out.push({ name, birth: xlDate(bv), gender: normGender(get(r, 'gender')), weight: get(r, 'weight').replace(',', '.').replace(/[^\d.]/g, ''),
      kyu: get(r, 'kyu').replace(/\s*(кю|kyu)\s*$/i, ''), club: get(r, 'club'), coach: get(r, 'coach') });
  }
  if (!out.length) throw new Error('В файле нет ни одного спортсмена под заголовками.');
  return out;
}
const csv = L =>'﻿' + L.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
function tRem(tm) { return Math.max(0, tm.run ? tm.rem - (Date.now() - tm.at) : tm.rem); }
function fmtT(ms) { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function beep() {
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain();
    o.frequency.value = 760; o.type = 'square'; g.gain.value = .2; o.connect(g); g.connect(c.destination); o.start();
    setTimeout(() => { o.stop(); c.close(); }, 1100);
  } catch (e) { }
}
function errText(e) {
  const m = String(e?.message || e || '');
  if (/Invalid login/i.test(m)) return 'Неверный e-mail или пароль';
  if (/already registered|already been registered/i.test(m)) return 'Такой e-mail уже зарегистрирован — просто войдите';
  if (/at least 6/i.test(m)) return 'Пароль — минимум 6 символов';
  if (/not confirmed/i.test(m)) return 'E-mail ещё не подтверждён — откройте письмо от Supabase';
  if (/rate limit|too many/i.test(m)) return 'Слишком много попыток, подождите немного';
  if (/bucket not found|column .*photo|photo.*column/i.test(m)) return 'фото ещё не включено — запустите в Supabase файл turnir-обновление-фото.sql';
  if (/exceeded the maximum allowed size|payload too large/i.test(m)) return 'фото слишком большое';
  if (/row-level security|permission denied/i.test(m)) return 'Нет прав на это действие';
  if (/t_revoke_key/i.test(m)) return 'В базе нет функции отмены ключей: запустите файл turnir-обновление-ключи.sql в Supabase (SQL Editor)';
  if (/does not exist|Could not find the table|schema cache/i.test(m)) return 'База ещё не настроена: запустите файл turnir-setup.sql в Supabase (SQL Editor)';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Нет связи с сервером. Проверьте интернет';
  return m || 'Неизвестная ошибка';
}
/* Фоновое сохранение: экран меняется сразу, запросы идут по очереди (порядок сохраняется). */
let saveQ = Promise.resolve(), pend = 0, indT;
function ind() {
  let el = $('#saving'); if (!el) { el = document.createElement('div'); el.id = 'saving'; document.body.appendChild(el); }
  clearTimeout(indT);
  if (pend > 0) { el.textContent = 'Сохранение…'; el.className = 'on'; }
  else { el.textContent = 'Сохранено ✓'; el.className = 'on ok'; indT = setTimeout(() => el.className = '', 1500); }
}
function bg(fn, t, msg) {
  pend++; ind();
  saveQ = saveQ.then(() => fn()).catch(async e => {
    alert((msg || 'Не сохранилось') + ': ' + errText(e) + '\nДанные будут загружены заново.');
    if (t && MODE === 'supa') await Store.refreshT(t.id, true).catch(() => { });
    route();
  }).finally(() => { pend--; ind(); });
  return saveQ;
}
window.addEventListener('beforeunload', e => { if (pend > 0) { e.preventDefault(); e.returnValue = ''; } });
async function safe(p, msg) { try { return await p; } catch (e) { alert((msg ? msg + ': ' : 'Ошибка: ') + errText(e)); throw e; } }

/* ============================================================
   Категории
   ============================================================ */
function catName(c) {
  const adult = c.a1 >= 18, teen = c.a1 >= 12;
  const g = c.g === 'F' ? (adult ? 'Женщины' : teen ? 'Девушки' : 'Девочки') : (adult ? 'Мужчины' : teen ? 'Юноши' : 'Мальчики');
  const age = c.a2 >= 99 ? `${c.a1}+ лет` : c.a1 === c.a2 ? `${c.a1} лет` : `${c.a1}–${c.a2} лет`;
  const w = c.w2 ? `до ${c.w2} кг` : `свыше ${c.w1 || 0} кг`;
  return `${g} ${age}, ${w}`;
}
function catShort(c) { return `${c.a1}-${c.a2 >= 99 ? '' : c.a2} лет ${c.w2 ? '-' + c.w2 : '+' + (c.w1 || 0)}кг${c.g === 'F' ? ' (дев)' : ''}`; }
// возраст от, до, веса мальчиков (последний = граница «свыше»), веса девочек
const GRID = [
  [4, 5, [20, 25], [20, 25]],
  [6, 7, [20, 25, 30], [20, 25, 30]],
  [8, 9, [25, 30, 35, 40], [25, 30, 35]],
  [10, 11, [30, 35, 40, 45], [30, 35, 40]],
  [12, 13, [35, 40, 45, 50, 55], [35, 40, 45, 50]],
  [14, 15, [45, 50, 55, 60, 65], [45, 50, 55, 60]],
  [16, 17, [55, 60, 65, 70, 75], [50, 55, 60, 65]],
  [18, 99, [65, 75, 85], [55, 65]],
];
function defaultCats() {
  const out = [];
  for (const [a1, a2, mw, fw] of GRID) for (const [g, ws] of [['M', mw], ['F', fw]]) {
    ws.forEach(w => out.push({ id: uid(), g, a1, a2, w1: null, w2: w, mat: 'A' }));
    out.push({ id: uid(), g, a1, a2, w1: ws[ws.length - 1], w2: null, mat: 'A' });
  }
  return out;
}
function findCat(t, a) {
  const age = ageOf(t, a), w = parseFloat(a.weight);
  if (age == null || !w || !a.gender) return null;
  const list = t.categories.filter(c => c.g === a.gender && age >= c.a1 && age <= c.a2)
    .sort((x, y) => (x.w2 ?? 1e9) - (y.w2 ?? 1e9));
  for (const c of list) if (c.w2 != null ? w <= c.w2 : w > (c.w1 || 0)) return c.id;
  return null;
}
function sortCats(cs) { return cs.slice().sort((x, y) => x.a1 - y.a1 || (x.g > y.g ? 1 : x.g < y.g ? -1 : 0) || (x.w2 ?? 1e9) - (y.w2 ?? 1e9)); }

/* ============================================================
   Жеребьёвка и сетки (олимпийская система, 2 бронзы)
   ============================================================ */
function seedOrder(n) { let o = [1]; while (o.length < n) { const m = o.length * 2; o = o.flatMap(x => [x, m + 1 - x]); } return o; }
function makeBracket(list) {
  if (!list.length) return null;
  const by = {}; shuffle(list).forEach(a => (by[(a.club || '—').trim().toLowerCase()] ??= []).push(a));
  const ordered = Object.values(by).sort((x, y) => y.length - x.length).flat();
  let size = 2; while (size < ordered.length) size *= 2;
  const slots = seedOrder(size).map(s => ordered[s - 1]?.id ?? null);
  const rounds = []; let cnt = size / 2;
  rounds.push(Array.from({ length: cnt }, (_, k) => ({ id: uid(), a: slots[2 * k], b: slots[2 * k + 1], w: null, s: null })));
  while (cnt > 1) { cnt /= 2; rounds.push(Array.from({ length: cnt }, () => ({ id: uid(), a: null, b: null, w: null, s: null }))); }
  const br = { rounds };
  rounds[0].forEach((m, k) => { if (!!m.a !== !!m.b) { m.w = m.a || m.b; m.bye = true; advance(br, 0, k); } });
  return br;
}
function advance(br, r, k) {
  const m = br.rounds[r][k];
  if (r + 1 < br.rounds.length) { const n = br.rounds[r + 1][k >> 1]; if (k % 2 === 0) n.a = m.w; else n.b = m.w; }
}
function undoResult(br, r, k) {
  const m = br.rounds[r][k];
  if (r + 1 < br.rounds.length) { const n = br.rounds[r + 1][k >> 1]; if (n.w) return false; if (k % 2 === 0) n.a = null; else n.b = null; }
  m.w = null; m.s = null; return true;
}
async function setResult(t, cid, r, k, side, s) {
  const br = t.brackets[cid], m = br.rounds[r][k];
  m.w = side === 'a' ? m.a : m.b; m.s = s; advance(br, r, k);
  bg(() => API.saveBracket(t, cid), t, 'Результат не сохранился');
}
function roundName(r, last) {
  const d = last - r;
  return d === 0 ? 'Финал' : d === 1 ? 'Полуфинал' : d === 2 ? '1/4 финала' : `1/${2 ** d} финала`;
}
function podium(br) {
  if (!br) return null;
  const R = br.rounds, f = R[R.length - 1][0];
  if (!f.w) return null;
  const res = { gold: f.w, silver: f.a === f.w ? f.b : f.a, bronze: [] };
  if (R.length >= 2) for (const m of R[R.length - 2]) if (m.w) { const l = m.a === m.w ? m.b : m.a; if (l) res.bronze.push(l); }
  return res;
}
function medalTable(t) {
  const clubs = {};
  const add = (id, k) => { const a = id && athlete(t, id); if (!a) return; const n = a.club || '—'; (clubs[n] ??= { club: n, g: 0, s: 0, b: 0 })[k]++; };
  for (const c of t.categories) { const p = podium(t.brackets?.[c.id]); if (!p) continue; add(p.gold, 'g'); add(p.silver, 's'); p.bronze.forEach(id => add(id, 'b')); }
  return Object.values(clubs).sort((x, y) => y.g - x.g || y.s - x.s || y.b - x.b);
}
function matQueue(t, mat) {
  const cs = sortCats(t.categories.filter(c => c.mat === mat && t.brackets?.[c.id]));
  const maxR = Math.max(0, ...cs.map(c => t.brackets[c.id].rounds.length));
  const list = [];
  for (let r = 0; r < maxR; r++) for (const c of cs) {
    const R = t.brackets[c.id].rounds; if (r >= R.length) continue;
    R[r].forEach((m, k) => { if (!m.bye) list.push({ c, r, k, m, last: R.length - 1 }); });
  }
  return list.map((x, i) => ({ ...x, num: `${mat}-${i + 1}` }));
}
function startNums(t) { return new Map(t.athletes.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru')).map((a, i) => [a.id, String(i + 1).padStart(3, '0')])); }
const matDone = (t, m) => { const q = matQueue(t, m); return q.length > 0 && q.every(x => x.m.w); };
function matchNums(t) { const map = {}; mats(t).forEach(mt => matQueue(t, mt).forEach(q => map[q.m.id] = q.num)); return map; }
function tStats(t) {
  const fights = Object.values(t.brackets || {}).reduce((s, br) => s + br.rounds.flat().filter(m => !m.bye && m.w).length, 0);
  return { ath: t.athletes.length, clubs: new Set(t.athletes.map(a => (a.club || '').trim().toLowerCase()).filter(Boolean)).size, cats: t.categories.filter(c => catAth(t, c.id).length).length, fights };
}
// раскидать категории по татами поровну (по числу боёв), соседние возрасты — подряд
function balanceMats(t) {
  const ms = mats(t), load = Object.fromEntries(ms.map(m => [m, 0]));
  const cs = sortCats(t.categories).filter(c => catAth(t, c.id).length);
  const total = cs.reduce((s, c) => s + Math.max(1, catAth(t, c.id).length - 1), 0), per = total / ms.length;
  let i = 0;
  cs.forEach(c => { const f = Math.max(1, catAth(t, c.id).length - 1); if (load[ms[i]] + f / 2 > per && i < ms.length - 1) i++; c.mat = ms[i]; load[ms[i]] += f; });
  return load;
}
function drawAll(t) {
  const used = t.categories.filter(c => catAth(t, c.id).length);
  if (mats(t).length > 1 && used.length > 1 && new Set(used.map(c => c.mat || 'A')).size === 1) balanceMats(t);
  t.brackets = {};
  for (const c of t.categories) { const l = catAth(t, c.id); if (l.length) t.brackets[c.id] = makeBracket(l); }
}
function newTournament(o = {}) {
  return Object.assign({ id: uid(), owner: ME?.user.id, name: 'Новый турнир', city: '', place: '', date: new Date().toISOString().slice(0, 10), deadline: '', status: 'soon', mats: 2, duration: 90, ext: 60, fee: '', about: '', categories: defaultCats(), athletes: [], brackets: {} }, o);
}

/* ============================================================
   ХРАНИЛИЩЕ: онлайн (Supabase) или демо (браузер)
   ============================================================ */
const CFG = window.TURNIR_CONFIG || {};
const MODE = CFG.SUPABASE_URL && CFG.SUPABASE_KEY && window.supabase?.createClient && !/[?&]local\b/.test(location.search) ? 'supa' : 'local';
const KEY = 'seiken-turnir-v2', LIVE = 'seiken-live-v2';
const bc = ('BroadcastChannel' in window) ? new BroadcastChannel('seiken-live') : null;
let JUDGE = null; // судья по ссылке татами: { tid, mat, tok }
let ME = null;   // { user:{id,email}, profile:{role,full_name,club,phone} }
const isAdmin = () => ME?.profile?.role === 'admin';   // главный: создаёт и отменяет ключи
const isOrg = () => ME?.profile?.role === 'organizer' || isAdmin();
const isOwner = t => !!ME && isOrg() && (t.owner === ME.user.id || (MODE === 'local' && t.owner === 'demo'));

const Store = {
  data: { tournaments: [] }, loaded: false,
  t(id) { return this.data.tournaments.find(t => t.id === id); },
  async ensure() { if (!this.loaded) await this.refresh(); },
  async refresh() { this.data.tournaments = await API.loadAll(); this.loaded = true; },
  full: new Set(),   // турниры, у которых загружены полные данные владельца
  // force=true — даже если есть несохранённые изменения (после ошибки)
  async refreshT(id, force) {
    if (pend > 0 && !force) return null;
    const cur = this.t(id);
    const nt = await API.loadOne(id, cur); if (!nt) return null;
    if (pend > 0 && !force) return null;   // пока грузили, появились правки — не затираем их
    if (cur) { for (const k of Object.keys(cur)) if (!(k in nt)) delete cur[k]; Object.assign(cur, nt); }
    else this.data.tournaments.push(nt);
    if (isOwner(nt)) this.full.add(id);
    return cur || nt;
  },
};

/* ---------- Supabase ---------- */
const sb = MODE === 'supa' ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { storageKey: 'seiken-turnir-auth', persistSession: true } }) : null;
const Q = async p => { const { data, error } = await p; if (error) throw error; return data; };
// если в базе ещё нет новых колонок (photo, country) — сохраняем без них, чтобы ничего не ломалось
async function safeRow(t, run) {
  const r = tRow(t);
  try { return await Q(run(r)); }
  catch (e) {
    const m = String(e?.message || ''), miss = ['photo', 'country'].filter(k => k in r && m.includes(k));
    if (!miss.length) throw e;
    miss.forEach(k => delete r[k]); return Q(run(r));
  }
}
async function fetchAll(make) { let out = [], from = 0; for (; ;) { const d = await Q(make().range(from, from + 999)); out = out.concat(d); if (d.length < 1000) return out; from += 1000; } }
const tRow = t => ({ id: t.id, owner: t.owner, name: t.name, date: t.date || null, city: t.city || '', place: t.place || '', deadline: t.deadline || null, fee: t.fee || '', status: t.status, mats: t.mats, duration: t.duration, ext: t.ext, about: t.about || '', categories: t.categories, ...(t.photo !== undefined ? { photo: t.photo || '' } : {}), ...(t.country !== undefined ? { country: t.country || 'KZ' } : {}) });
const rowT = r => ({ ...r, date: r.date || '', deadline: r.deadline || '', categories: r.categories || [], athletes: [], brackets: {} });
const aRow = (t, a) => { const r = { id: a.id, tournament_id: t.id, name: a.name, birth: a.birth || null, gender: a.gender, weight: a.weight, kyu: a.kyu || '', club: a.club || '', coach_name: a.coach || '', cat_id: a.catId || null, app_id: a.app || null }; if (a.coachId) r.coach_id = a.coachId; return r; };
const rowA = r => ({ id: r.id, name: r.name, birth: r.birth || '', age: r.age, gender: r.gender, weight: +r.weight, kyu: r.kyu, club: r.club, coach: r.coach_name, catId: r.cat_id, app: r.app_id, coachId: r.coach_id, at: r.created_at });
let liveChain = Promise.resolve();

const SupaAPI = {
  async loadAll() {
    const [T, E, B] = await Promise.all([
      fetchAll(() => sb.from('t_tournaments').select('*').order('date')),
      fetchAll(() => sb.from('t_entries_pub').select('*').order('id')),
      fetchAll(() => sb.from('t_brackets').select('*').order('cat_id')),
    ]);
    const map = {}; const ts = T.map(r => (map[r.id] = rowT(r)));
    E.forEach(r => map[r.tournament_id]?.athletes.push(rowA(r)));
    B.forEach(r => { if (map[r.tournament_id]) map[r.tournament_id].brackets[r.cat_id] = r.data; });
    return ts;
  },
  async loadOne(id, cached) {
    // три запроса сразу, а не по очереди (владельца знаем из уже загруженного списка)
    const own = cached ? isOwner(cached) : false;
    const [T, E, B] = await Promise.all([
      Q(sb.from('t_tournaments').select('*').eq('id', id)),
      fetchAll(() => sb.from(own ? 't_entries' : 't_entries_pub').select('*').eq('tournament_id', id).order('id')),
      fetchAll(() => sb.from('t_brackets').select('*').eq('tournament_id', id).order('cat_id')),
    ]);
    if (!T[0]) return null;
    const t = rowT(T[0]);
    if (!cached && isOwner(t)) return this.loadOne(id, t);   // не знали, что это свой турнир — догружаем полные данные
    t.athletes = E.map(rowA); B.forEach(b => t.brackets[b.cat_id] = b.data);
    return t;
  },
  createT: t => safeRow(t, r => sb.from('t_tournaments').insert(r)),
  saveMeta: t => safeRow(t, r => sb.from('t_tournaments').update(r).eq('id', t.id)),
  uploadPhoto: async (t, blob) => {
    const path = `${t.id}/${uid()}.jpg`;
    const { error } = await sb.storage.from('t-photos').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
    if (error) throw error;
    return sb.storage.from('t-photos').getPublicUrl(path).data.publicUrl;
  },
  removePhoto: async url => { const m = String(url || '').match(/\/t-photos\/(.+)$/); if (m) await sb.storage.from('t-photos').remove([decodeURIComponent(m[1])]); },
  deleteT: t => Q(sb.from('t_tournaments').delete().eq('id', t.id)),
  addEntries: (t, list) => Q(sb.from('t_entries').insert(list.map(a => aRow(t, a)))),
  saveEntries: (t, list) => list.length ? Q(sb.from('t_entries').upsert(list.map(a => aRow(t, a)))) : null,
  deleteEntry: (t, a) => Q(sb.from('t_entries').delete().eq('id', a.id)),
  async myEntries(tid) {
    let q = sb.from('t_entries').select('*').eq('coach_id', ME.user.id).order('created_at');
    if (tid) q = q.eq('tournament_id', tid);
    return (await Q(q)).map(r => ({ ...rowA(r), tid: r.tournament_id }));
  },
  saveBracket: (t, cid) => JUDGE && JUDGE.tid === t.id
    ? Q(sb.rpc('t_judge_bracket', { p_tid: t.id, p_mat: JUDGE.mat, p_tok: JUDGE.tok, p_cat: cid, p_data: t.brackets[cid] }))
    : Q(sb.from('t_brackets').upsert({ tournament_id: t.id, cat_id: cid, data: t.brackets[cid] })),
  matTokens: async tid => Object.fromEntries((await Q(sb.from('t_mat_tokens').select('mat,token').eq('tournament_id', tid))).map(r => [r.mat, r.token])),
  setMatToken: (tid, mat, token) => Q(sb.from('t_mat_tokens').upsert({ tournament_id: tid, mat, token })),
  judgeOk: async (tid, mat, tok) => !!(await Q(sb.rpc('t_judge_ok', { p_tid: tid, p_mat: mat, p_tok: tok }))),
  async saveAllBrackets(t) {
    await Q(sb.from('t_brackets').delete().eq('tournament_id', t.id));
    const rows = Object.entries(t.brackets).map(([cid, data]) => ({ tournament_id: t.id, cat_id: cid, data }));
    if (rows.length) await Q(sb.from('t_brackets').insert(rows));
  },
  setLive(tid, mat, v) { liveChain = liveChain.then(() => JUDGE && JUDGE.tid === tid ? Q(sb.rpc('t_judge_live', { p_tid: tid, p_mat: JUDGE.mat, p_tok: JUDGE.tok, p_state: v })) : Q(sb.from('t_live').upsert({ tournament_id: tid, mat, state: v, updated_at: new Date().toISOString() }))).catch(e => console.warn('live', e)); },
  async getLive(tid) { const out = {}; (await Q(sb.from('t_live').select('*').eq('tournament_id', tid))).forEach(r => out[r.mat] = r.state); return out; },
  // --- вход ---
  async me() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return null;
    const u = session.user;
    let p = (await Q(sb.from('t_profiles').select('*').eq('id', u.id)))[0];
    if (!p) {
      const md = u.user_metadata || {};
      await sb.from('t_profiles').insert({ id: u.id, full_name: md.full_name || '', club: md.club || '', phone: md.phone || '' });
      p = (await Q(sb.from('t_profiles').select('*').eq('id', u.id)))[0] || { role: 'coach', full_name: '', club: '', phone: '' };
    }
    return { user: { id: u.id, email: u.email }, profile: p };
  },
  async signUp(f) {
    const d = await Q(sb.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.full_name, club: f.club, phone: f.phone } } }));
    if (d.user && d.user.identities && d.user.identities.length === 0) throw new Error('already registered');
    return !!d.session;
  },
  signIn: (email, password) => Q(sb.auth.signInWithPassword({ email, password })),
  signOut: () => sb.auth.signOut(),
  saveProfile: p => Q(sb.from('t_profiles').update({ full_name: p.full_name, club: p.club, phone: p.phone }).eq('id', ME.user.id)),
  redeemKey: k => Q(sb.rpc('t_redeem_key', { k })),
  createKey: note => Q(sb.rpc('t_create_key', { note })),
  async myKeys() {
    const ks = await Q(sb.from('t_org_keys').select('*').order('created_at', { ascending: false }));
    const ids = [...new Set(ks.flatMap(k => [k.used_by, k.created_by]).filter(Boolean))];
    if (ids.length) { const ps = await Q(sb.from('t_profiles').select('id,full_name,club').in('id', ids)).catch(() => []); ks.forEach(k => { k.who = ps.find(p => p.id === k.used_by); k.by = ps.find(p => p.id === k.created_by); }); }
    return ks;
  },
  revokeKey: k => Q(sb.rpc('t_revoke_key', { k })),
};

/* ---------- Демо-режим (всё в этом браузере) ---------- */
const LDB = {
  data: null,
  load() { try { this.data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { this.data = null; } if (!this.data || !Array.isArray(this.data.tournaments)) this.data = { tournaments: [], users: [], keys: [] }; this.data.users ??= []; this.data.keys ??= []; },
  ld() { if (!this.data) this.load(); },
  save() { localStorage.setItem(KEY, JSON.stringify(this.data)); bc && bc.postMessage('db'); },
};
async function sha(s) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return 'x' + s; } }
const localDone = async () => LDB.save();
const LocalAPI = {
  async loadAll() { LDB.load(); if (!LDB.data.seeded) seedDemo(); return LDB.data.tournaments; },
  async loadOne(id) { LDB.ld(); return LDB.data.tournaments.find(t => t.id === id) || null; },
  async createT(t) { LDB.data.tournaments.push(t); LDB.save(); },
  saveMeta: localDone,
  uploadPhoto: async (t, blob) => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); }),
  removePhoto: async () => { },
  async deleteT(t) { const a = LDB.data.tournaments, i = a.findIndex(x => x.id === t.id); if (i >= 0) a.splice(i, 1); LDB.save(); },
  async addEntries(t, list) { LDB.save(); },
  saveEntries: localDone,
  async deleteEntry(t, a) { LDB.save(); },
  async myEntries(tid) { return LDB.data.tournaments.filter(t => !tid || t.id === tid).flatMap(t => t.athletes.filter(a => a.coachId === ME.user.id).map(a => ({ ...a, tid: t.id }))); },
  saveBracket: localDone, saveAllBrackets: localDone,
  setLive() { }, async getLive() { return {}; },
  async matTokens(tid) { try { return JSON.parse(localStorage.getItem('jtok:' + tid)) || {}; } catch (e) { return {}; } },
  async setMatToken(tid, mat, token) { const m = await this.matTokens(tid); m[mat] = token; localStorage.setItem('jtok:' + tid, JSON.stringify(m)); },
  async judgeOk(tid, mat, tok) { return (await this.matTokens(tid))[mat] === tok; },
  async me() {
    LDB.ld(); const id = localStorage.getItem('seiken-session'); const u = LDB.data.users.find(x => x.id === id);
    return u ? { user: { id: u.id, email: u.email }, profile: u.profile } : null;
  },
  async signUp(f) {
    LDB.ld(); const email = f.email.toLowerCase();
    if (LDB.data.users.some(u => u.email === email)) throw new Error('already registered');
    if (String(f.password).length < 6) throw new Error('at least 6');
    const u = { id: uid(), email, ph: await sha(f.password), profile: { role: 'coach', full_name: f.full_name, club: f.club, phone: f.phone } };
    LDB.data.users.push(u); LDB.save(); localStorage.setItem('seiken-session', u.id); return true;
  },
  async signIn(email, pw) {
    LDB.ld(); const u = LDB.data.users.find(x => x.email === email.toLowerCase());
    if (!u || u.ph !== await sha(pw)) throw new Error('Invalid login'); localStorage.setItem('seiken-session', u.id);
  },
  async signOut() { localStorage.removeItem('seiken-session'); },
  async saveProfile(p) { LDB.ld(); const u = LDB.data.users.find(x => x.id === ME.user.id); Object.assign(u.profile, { full_name: p.full_name, club: p.club, phone: p.phone }); LDB.save(); },
  async redeemKey(k) {
    LDB.ld(); k = k.trim().toUpperCase();
    const key = LDB.data.keys.find(x => x.key === k && !x.used_by && !x.revoked_at); if (!key) return false;
    key.used_by = ME.user.id; key.used_at = new Date().toISOString();
    const pr = LDB.data.users.find(x => x.id === ME.user.id).profile;
    pr.role = key.owner || pr.role === 'admin' ? 'admin' : 'organizer'; LDB.save(); return true;
  },
  async createKey(note) {
    LDB.ld(); if (!isAdmin()) throw new Error('Ключи создаёт только главный организатор');
    const h = (await sha(uid() + Math.random())).toUpperCase();
    const key = `ORG-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}`;
    LDB.data.keys.push({ key, note, created_by: ME.user.id, used_by: null, created_at: new Date().toISOString() }); LDB.save(); return key;
  },
  async myKeys() { LDB.ld(); if (!isAdmin()) return []; return LDB.data.keys.map(k => ({ ...k, who: LDB.data.users.find(u => u.id === k.used_by)?.profile })).reverse(); },
  async revokeKey(k) {
    LDB.ld(); if (!isAdmin()) throw new Error('Отменять ключи может только главный организатор');
    const key = LDB.data.keys.find(x => x.key === k);
    if (!key) throw new Error('Ключ не найден'); if (key.revoked_at) return 'already';
    key.revoked_at = new Date().toISOString();
    let res = 'revoked';
    if (key.used_by) { const u = LDB.data.users.find(x => x.id === key.used_by); if (u && u.profile.role === 'organizer') u.profile.role = 'coach'; res = 'demoted'; }
    LDB.save(); return res;
  },
};
const API = MODE === 'supa' ? SupaAPI : LocalAPI;

/* ---------- Состояние татами (табло) ---------- */
const Live = {
  cache: {},
  local() { try { return JSON.parse(localStorage.getItem(LIVE)) || {}; } catch (e) { return {}; } },
  get(tid, mat) {
    const k = tid + ':' + mat, a = this.local()[k], b = this.cache[k];
    const s = !a ? b : !b ? a : (a.ts >= b.ts ? a : b);
    return s && !s.cleared ? s : null;
  },
  set(tid, mat, st) {
    const k = tid + ':' + mat, ts = Date.now();
    const v = st ? Object.assign(st, { ts }) : { cleared: true, ts };
    const a = this.local(); a[k] = v; localStorage.setItem(LIVE, JSON.stringify(a)); bc && bc.postMessage('live');
    this.cache[k] = v; API.setLive(tid, mat, v);
  },
  async poll(tid) {
    if (MODE !== 'supa') return false;
    const keys = [...mats(Store.t(tid) || { mats: 4 }), 'NEWS'], before = JSON.stringify(keys.map(m => this.get(tid, m)));
    try { const m = await API.getLive(tid); for (const [mat, v] of Object.entries(m)) this.cache[tid + ':' + mat] = v; } catch (e) { return false; }
    return before !== JSON.stringify(keys.map(m => this.get(tid, m)));
  },
};
function livePoll(tid, ms = 1500) { if (MODE === 'supa') timers.push(setInterval(async () => { if (await Live.poll(tid)) PAGE.onExt?.('live'); }, ms)); }

/* ---------- Демо-данные (только демо-режим) ---------- */
const NM = ['Алдияр', 'Мадияр', 'Аңсар', 'Тәуекел', 'Денис', 'Арман', 'Бейбарыс', 'Арсен', 'Ислам', 'Абылай', 'Бекзат', 'Нұрислам', 'Артур', 'Тимур', 'Даниял', 'Ерасыл', 'Максим', 'Санжар', 'Әли', 'Рамазан'];
const NF = ['Айлуна', 'Айкөркем', 'Аружан', 'Әйгерім', 'Алина', 'Инабат', 'Томирис', 'Дана', 'Мадина', 'Амина', 'Софья', 'Жансая', 'Айсұлу'];
const SN = ['Шәкен', 'Серік', 'Алимжан', 'Нұрғұмаров', 'Қасым', 'Имаш', 'Кенесхан', 'Бекмұрат', 'Ахметов', 'Жұмабек', 'Оспан', 'Иванов', 'Сейтқали', 'Төлеген', 'Мұратұлы'];
const CLUBS = [['Ippon Dojo', 'Ахметов Б.'], ['Kyokushin Altai', 'Сапаров Е.'], ['Ronin Dojo', 'Ким А.'], ['Berkut', 'Жаксылыков Н.'], ['Samurai', 'Ли В.']];
const rnd = a => a[Math.floor(Math.random() * a.length)];
function demoAthletes(t, n) {
  const y = +t.date.slice(0, 4);
  for (let i = 0; i < n; i++) {
    const g = Math.random() < .68 ? 'M' : 'F', age = 5 + Math.floor(Math.random() * 9);
    const birth = `${y - age - 1}-${String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')}-${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}`;
    const [club, coach] = rnd(CLUBS);
    t.athletes.push({ id: uid(), name: `${rnd(SN)} ${rnd(g === 'F' ? NF : NM)}`, birth, gender: g, weight: Math.round((age * 3.1 + 4 + Math.random() * 12) * 10) / 10, kyu: rnd(['10', '9', '8', '7', '0']), club, coach, coachId: 'demo' });
  }
  t.athletes.forEach(a => a.catId = findCat(t, a));
  t.categories = t.categories.filter(c => catAth(t, c.id).length);
  sortCats(t.categories).forEach((c, i) => c.mat = mats(t)[i % mats(t).length]);
  drawAll(t);
}
function playAll(t, share) {
  for (const c of t.categories) {
    const br = t.brackets[c.id]; if (!br) continue;
    br.rounds.forEach((R, r) => R.forEach((m, k) => {
      if (m.a && m.b && !m.w && Math.random() < share) {
        const side = Math.random() < .5 ? 'a' : 'b', how = rnd(['ippon', 'waza', 'hantei', 'waza']);
        const s = { aw: 0, bw: 0, how }; if (how === 'waza') s[side + 'w'] = 1; if (how === 'ippon') s[side + 'w'] = 2;
        m.w = side === 'a' ? m.a : m.b; m.s = s; advance(br, r, k);
      }
    }));
  }
}
function seedDemo() {
  const o = { owner: 'demo', demo: true };
  const a = newTournament({ ...o, name: 'Открытый кубок по каратэ 2027', date: '2027-02-21', place: 'Спорткомплекс, ул. Спортивная 1', status: 'live', fee: '10 000 ₸', about: 'Открытый турнир по каратэ киокушинкай среди детей и юношей. Кумитэ, олимпийская система, две бронзы.' });
  demoAthletes(a, 70); playAll(a, .55);
  const b = newTournament({ ...o, name: 'Зимнее первенство Өскемен', date: '2026-12-06', place: 'Дворец спорта им. Б. Әлімжанова', status: 'done', about: 'Первенство города по киокушинкай.' });
  demoAthletes(b, 50); for (let i = 0; i < 6; i++) playAll(b, 1);
  const c = newTournament({ ...o, name: 'Открытый турнир «Весенний самурай»', date: '2027-04-18', deadline: '2027-04-10', place: 'Уточняется', status: 'reg', fee: '10 000 ₸', about: 'Приглашаем все клубы Восточного Казахстана. Заявки — через форму на сайте.' });
  LDB.data.tournaments.push(c, a, b);
  LDB.data.keys.push({ key: 'DEMO-ORG-KEY', note: 'демо-ключ главного', created_by: null, used_by: null, owner: true });
  LDB.data.seeded = true; LDB.save();
}

/* ============================================================
   Роутер
   ============================================================ */
let PAGE = {}, timers = [], navId = 0;
const app = $('#app');
async function route() {
  const my = ++navId;
  timers.forEach(clearInterval); timers = []; PAGE = {}; document.onkeydown = null; JUDGE = null;
  document.body.classList.remove('tablo'); document.title = `${SITE.brand} — турниры по каратэ`;
  const p = (location.hash.slice(1) || '/').split('/').filter(Boolean).map(decodeURIComponent);
  if (!Store.loaded) app.innerHTML = `<section class="wrap"><p class="muted">Загрузка…</p></section>`;
  try { await Store.ensure(); } catch (e) { app.innerHTML = `<section class="wrap"><h2>Не удалось загрузить данные</h2><p class="muted">${esc(errText(e))}</p><button class="btn" onclick="location.reload()">Обновить</button></section>`; return; }
  if (my !== navId) return;
  let t = p[1] && Store.t(p[1]);
  if (t && ['admin', 'judge'].includes(p[0]) && isOwner(t) && MODE === 'supa') {
    if (!Store.full.has(t.id)) { t = (await Store.refreshT(t.id, true)) || t; if (my !== navId) return; }   // только первый раз ждём
    else if (p[0] === 'admin' && pend === 0) {                                                       // потом — тихо в фоне
      const snap = JSON.stringify([t.athletes, t.brackets]);
      Store.refreshT(t.id).then(nt => {
        if (nt && my === navId && JSON.stringify([nt.athletes, nt.brackets]) !== snap && ['people', 'draw', 'results'].includes(p[2]) && !document.activeElement?.matches('input,select,textarea')) route();
      }).catch(() => { });
    }
  }
  window.scrollTo(0, 0); renderNav();
  if (!p.length) return pageHome();
  if (p[0] === 'tournaments') return pageList();
  if (p[0] === 'features') { pageHome(); return setTimeout(() => $('#features')?.scrollIntoView(), 30); }
  if (p[0] === 'login') return pageLogin();
  if (p[0] === 'signup') return pageSignup();
  if (p[0] === 'account') return pageAccount();
  if (p[0] === 't' && t) return pageT(t, p[2] || 'info');
  if (p[0] === 'tablo' && t) return pageTablo(t, p[2] || 'A');
  if (p[0] === 'screen' && t) return pageScreen(t);
  if (p[0] === 'admin' && !p[1]) return pageAdminList();
  if (p[0] === 'judge' && t && p[3]) {   // пульт по секретной ссылке — без входа в аккаунт
    const ok = await API.judgeOk(t.id, p[2], p[3]).catch(() => false);
    if (my !== navId) return;
    if (!ok) { app.innerHTML = `<section class="wrap" style="max-width:560px"><h2>Ссылка пульта не работает</h2><p class="muted">Возможно, организатор выдал новую ссылку. Попросите у него актуальную ссылку или QR-код для татами ${esc(p[2])}.</p><a class="btn" href="#/t/${t.id}">Страница турнира</a></section>`; return; }
    JUDGE = { tid: t.id, mat: p[2], tok: p[3] };
    if (MODE === 'supa') { t = (await Store.refreshT(t.id, true).catch(() => null)) || t; if (my !== navId) return; }
    return pageJudge(t, p[2]);
  }  if ((p[0] === 'admin' || p[0] === 'judge') && t) {
    if (!ME) return needLogin('Войдите как организатор.');
    if (!isOwner(t)) return noAccess();
    return p[0] === 'admin' ? pageAdmin(t, p[2] || 'main') : pageJudge(t, p[2] || 'A');
  }
  app.innerHTML = `<section class="wrap"><h2>Страница не найдена</h2><a class="btn" href="#/">На главную</a></section>`;
}
window.addEventListener('hashchange', route);
function external(kind) {
  if (kind === 'db' && MODE === 'local') LDB.load(), Store.data.tournaments = LDB.data.tournaments;
  PAGE.onExt?.(kind);
}
window.addEventListener('storage', e => { if (e.key === KEY) external('db'); if (e.key === LIVE) external('live'); });
bc && (bc.onmessage = e => external(e.data));

function renderNav() {
  const n = $('#nav');
  n.innerHTML = `<a href="#/tournaments">Турниры</a>` + (!ME
    ? `<a href="#/login">Войти</a><a href="#/signup" class="btn btn-red btn-sm">Регистрация<span class="hide-sm"> тренера</span></a>`
    : `${isOrg() ? `<a href="#/admin" class="btn btn-red btn-sm">Организатору</a>` : ''}<a href="#/account" class="btn btn-sm">${esc(ME.profile.full_name || 'Кабинет')}</a>`);
}
function needLogin(msg) {
  sessionStorage.setItem('after', location.hash);
  app.innerHTML = `<section class="wrap" style="max-width:560px"><div class="card"><h2 style="font-size:28px">Нужно войти</h2><p class="muted">${esc(msg || '')}</p>
  <div class="row"><a class="btn btn-red" href="#/login">Войти</a><a class="btn" href="#/signup">Регистрация тренера</a></div></div></section>`;
}
function noAccess() {
  app.innerHTML = `<section class="wrap" style="max-width:620px"><div class="card"><h2 style="font-size:28px">Только для организаторов</h2>
  <p class="muted">Создавать и проводить турниры могут только организаторы. Если у вас есть ключ организатора — введите его в личном кабинете.</p>
  <div class="row"><a class="btn btn-red" href="#/account">Ввести ключ</a><a class="btn" href="#/tournaments">К турнирам</a></div></div></section>`;
}
function afterLogin() { const a = sessionStorage.getItem('after'); sessionStorage.removeItem('after'); location.hash = a && !/login|signup/.test(a) ? a : '#/account'; }

/* ============================================================
   Вход / регистрация / кабинет
   ============================================================ */
function pageLogin() {
  if (ME) { location.hash = '#/account'; return; }
  app.innerHTML = `<section class="wrap" style="max-width:480px"><span class="eyebrow">Личный кабинет</span><h2>Вход</h2>
  <form id="lf" class="box"><div style="display:grid;gap:14px">
    <div><label>E-mail</label><input name="email" type="email" required autocomplete="email"></div>
    <div><label>Пароль</label><input name="password" type="password" required autocomplete="current-password"></div>
    <div id="msg"></div><button class="btn btn-red">Войти</button></div></form>
  <p class="muted">Нет аккаунта? <a class="red" href="#/signup">Зарегистрируйтесь как тренер</a></p></section>`;
  $('#lf').onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), b = e.target.querySelector('button');
    b.disabled = true;
    try { await API.signIn(f.email.trim(), f.password); ME = await API.me(); afterLogin(); }
    catch (err) { $('#msg').innerHTML = `<div class="note">${esc(errText(err))}</div>`; b.disabled = false; }
  };
}
function pageSignup() {
  if (ME) { location.hash = '#/account'; return; }
  app.innerHTML = `<section class="wrap" style="max-width:560px"><span class="eyebrow">Для тренеров</span><h2>Регистрация</h2>
  <p class="muted">После регистрации вы сможете подавать заявки своих спортсменов на турниры.</p>
  <form id="sf" class="box"><div style="display:grid;gap:14px">
    <div><label>Ф.И.О. тренера *</label><input name="full_name" required autocomplete="name" autocapitalize="words" enterkeyhint="next"></div>
    <div><label>Клуб / команда *</label><input name="club" required autocomplete="organization" enterkeyhint="next"></div>
    <div><label>Телефон *</label><input name="phone" required></div>
    <div><label>E-mail *</label><input name="email" type="email" required autocomplete="email"></div>
    <div><label>Пароль * (минимум 6 символов)</label><input name="password" type="password" minlength="6" required autocomplete="new-password"></div>
    <details><summary class="muted" style="cursor:pointer">У меня есть ключ организатора</summary><div style="margin-top:10px"><input name="key" placeholder="ORG-XXXX-XXXX-XXXX-XXXX"></div></details>
    <div id="msg"></div><button class="btn btn-red">Зарегистрироваться</button></div></form>
  <p class="muted">Уже есть аккаунт? <a class="red" href="#/login">Войти</a></p></section>`;
  bindPhone($('#sf').phone, true);
  $('#sf').onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)), b = e.target.querySelector('button');
    Object.keys(f).forEach(k => f[k] = String(f[k]).trim()); f.password = e.target.password.value;
    b.disabled = true;
    try {
      const hasSession = await API.signUp(f);
      if (!hasSession) { $('#sf').outerHTML = `<div class="note ok">Почти готово! Мы отправили письмо на ${esc(f.email)}. Откройте его и нажмите ссылку, затем войдите.</div>`; return; }
      ME = await API.me();
      if (f.key) { const ok = await API.redeemKey(f.key); if (ok) ME = await API.me(); else alert('Ключ организатора не подошёл (неверный или уже использован). Вы зарегистрированы как тренер.'); }
      afterLogin();
    } catch (err) { $('#msg').innerHTML = `<div class="note">${esc(errText(err))}</div>`; b.disabled = false; }
  };
}
async function pageAccount() {
  if (!ME) return needLogin('Войдите, чтобы открыть личный кабинет.');
  const p = ME.profile;
  app.innerHTML = `<div class="wrap phead"><span class="eyebrow">Личный кабинет</span><h1>${esc(p.full_name || ME.user.email)}</h1>
    <div class="row"><span class="badge ${isOrg() ? 'live' : 'reg'}">${isAdmin() ? 'Главный организатор' : isOrg() ? 'Организатор' : 'Тренер'}</span><span class="muted">${esc(ME.user.email)}</span><button class="btn btn-xs btn-ghost" id="out">Выйти</button></div></div>
  <section class="wrap" style="padding-top:24px"><div class="fgrid" style="align-items:start">
    <form class="box" id="pf"><h3>Профиль</h3><div style="display:grid;gap:12px">
      <div><label>Ф.И.О.</label><input name="full_name" value="${esc(p.full_name)}"></div>
      <div><label>Клуб</label><input name="club" value="${esc(p.club)}"></div>
      <div><label>Телефон</label><input name="phone" value="${esc(p.phone)}"></div>
      <div class="row"><button class="btn btn-sm">Сохранить</button><span id="pmsg" class="muted"></span></div></div></form>
    ${isAdmin() ? `<div class="box"><h3>Главный организатор</h3><p class="muted" style="font-size:14px">Только вы выдаёте ключи организаторам (один ключ = один человек) и можете отменить любой ключ. Другие организаторы ключи создавать не могут.</p>
      <div class="row"><a class="btn btn-red btn-sm" href="#/admin">Мои турниры</a></div>
      <div style="margin-top:16px"><label>Для кого ключ (заметка)</label><div class="row"><input id="knote" placeholder="например: Сенсей Ерлан, Семей" style="flex:1"><button class="btn btn-sm" id="kgen">Создать ключ</button></div></div>
      <div id="keys" style="margin-top:12px"></div></div>`
    : isOrg() ? `<div class="box"><h3>Организатор</h3><p class="muted" style="font-size:14px">Вы можете создавать свои турниры и проводить их. Ключи для новых организаторов выдаёт главный организатор.</p>
      <div class="row"><a class="btn btn-red btn-sm" href="#/admin">Мои турниры</a></div></div>`
      : `<form class="box" id="kf"><h3>Ключ организатора</h3><p class="muted" style="font-size:14px">Если вам выдали ключ организатора — введите его, и у вас появится доступ к созданию турниров.</p>
      <div class="row"><input name="key" placeholder="ORG-XXXX-XXXX-XXXX-XXXX" style="flex:1" required><button class="btn btn-sm">Активировать</button></div><div id="kmsg" style="margin-top:8px"></div></form>`}
  </div>
  <div class="box"><h3>Мои заявки</h3><div id="mine" class="muted">Загрузка…</div></div></section>`;
  $('#out').onclick = async () => { await API.signOut(); ME = null; location.hash = '#/'; };
  bindPhone($('#pf').phone, false);
  $('#pf').onsubmit = async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); await safe(API.saveProfile(f)); Object.assign(ME.profile, f); renderNav(); $('#pmsg').textContent = 'Сохранено ✓'; };
  if ($('#kf')) $('#kf').onsubmit = async e => {
    e.preventDefault(); const k = new FormData(e.target).get('key');
    try { if (await API.redeemKey(k)) { ME = await API.me(); renderNav(); pageAccount(); } else $('#kmsg').innerHTML = `<div class="note">Ключ не подошёл: неверный или уже использован.</div>`; }
    catch (err) { $('#kmsg').innerHTML = `<div class="note">${esc(errText(err))}</div>`; }
  };
  const drawKeys = async () => {
    const ks = await API.myKeys().catch(() => []);
    const status = k => k.revoked_at ? '<span class="muted">отменён</span>'
      : k.used_by ? `<span class="green">организатор</span>${k.who ? `<div class="muted" style="font-size:12px">${esc(k.who.full_name)}${k.who.club ? ' · ' + esc(k.who.club) : ''}</div>` : ''}`
      : '<span class="red">свободен</span>';
    $('#keys').innerHTML = ks.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ключ</th><th>Для кого</th><th>Статус</th><th></th></tr></thead><tbody>${ks.map(k => `<tr data-key="${esc(k.key)}"><td><code>${esc(k.key)}</code></td><td>${esc(k.note)}${k.created_by && k.created_by !== ME.user.id ? `<div class="muted" style="font-size:12px">выдал: ${esc(k.by?.full_name || 'другой организатор')}</div>` : ''}</td><td>${status(k)}</td><td>${k.revoked_at || k.used_by === ME.user.id ? '' : `<button class="btn btn-xs" data-rev>${k.used_by ? 'Забрать права' : 'Отменить'}</button>`}</td></tr>`).join('')}</tbody></table></div>` : '';
    $$('#keys [data-rev]').forEach(b => b.onclick = async () => {
      const k = ks.find(x => x.key === b.closest('tr').dataset.key);
      const who = k.who?.full_name || k.note || 'этот человек';
      if (!confirm(k.used_by ? `Забрать права организатора у «${who}»?\nОн снова станет обычным тренером и не сможет управлять своими турнирами (турниры останутся на сайте).` : `Отменить ключ ${k.key}? Он перестанет работать.`)) return;
      b.disabled = true;
      await safe(API.revokeKey(k.key), 'Не получилось').catch(() => { });
      drawKeys();
    });
  };
  if ($('#kgen')) { drawKeys(); $('#kgen').onclick = async () => { const k = await safe(API.createKey($('#knote').value.trim())); $('#knote').value = ''; await drawKeys(); prompt('Ключ создан. Скопируйте и отправьте организатору:', k); }; }
  const mine = await API.myEntries().catch(() => []);
  const by = {}; mine.forEach(a => (by[a.tid] ??= []).push(a));
  $('#mine').innerHTML = mine.length ? Object.entries(by).map(([tid, list]) => { const t = Store.t(tid); return t ? `<div style="margin-bottom:14px"><a class="red" href="#/t/${tid}/reg"><b>${esc(t.name)}</b></a> <span class="muted">· ${fmtDate(t.date)} · ${list.length} чел.</span></div>` : ''; }).join('') : 'Вы ещё не подавали заявок. Откройте турнир со статусом «Регистрация открыта».';
}

/* ============================================================
   Общие куски
   ============================================================ */
// страны и флаги (картинки флагов — flagcdn.com, на Windows эмодзи-флаги не показываются)
const COUNTRIES = [['KZ', 'Казахстан'], ['RU', 'Россия'], ['KG', 'Кыргызстан'], ['UZ', 'Узбекистан'], ['TJ', 'Таджикистан'], ['TM', 'Туркменистан'], ['MN', 'Монголия'], ['CN', 'Китай'], ['AZ', 'Азербайджан'], ['GE', 'Грузия'], ['AM', 'Армения'], ['BY', 'Беларусь'], ['TR', 'Турция'], ['AE', 'ОАЭ']];
const cCode = t => (t.country || 'KZ').toUpperCase();
const cName = t => (COUNTRIES.find(c => c[0] === cCode(t)) || [, cCode(t)])[1];
const flag = t => `<img class="flag" src="https://flagcdn.com/w40/${cCode(t).toLowerCase()}.png" alt="${esc(cName(t))}" title="${esc(cName(t))}" width="20" height="15" loading="lazy">`;
const ICO = {
  pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  users: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20c0-2.8-1.6-4.8-4-5.6"/></svg>',
};
// картинка турнира: афиша целиком по центру, по бокам — её же размытое продолжение
const tMedia = (t, cls = 'tc-media') => `<div class="${cls}">${t.photo
  ? `<img class="bg" src="${esc(t.photo)}" alt="" aria-hidden="true" loading="lazy"><img class="fg" src="${esc(t.photo)}" alt="${esc(t.name)}" loading="lazy">`
  : `<div class="tc-empty"><svg class="mark"><use href="#jj"/></svg></div>`}</div>`;
function tCard(t) {
  const s = tStats(t);
  return `<a class="tcard" href="#/t/${t.id}">
    <div class="tc-top">${tMedia(t)}<span class="badge ${t.status}">${STATUS[t.status]}</span></div>
    <div class="tc-body">
      <h3 title="${esc(t.name)}">${esc(t.name)}</h3>
      <div class="tc-meta">${flag(t)}<span>${esc(t.city)}${t.city ? ', ' : ''}${esc(cName(t))}</span></div>
      ${t.place ? `<div class="tc-meta">${ICO.pin}<span>${esc(t.place)}</span></div>` : ''}
      <div class="tc-meta">${ICO.cal}<b>${fmtDate(t.date)}</b></div>
      ${s.ath ? `<div class="tc-meta">${ICO.users}<span>${s.ath} ${plural(s.ath, 'участник', 'участника', 'участников')} · ${s.clubs} ${plural(s.clubs, 'клуб', 'клуба', 'клубов')}</span></div>` : ''}
    </div>
  </a>`;
}
const byDate = (x, y) => (x.date < y.date ? -1 : 1);
function sbCard(st, label) {
  const tm = st.timer ? fmtT(tRem(st.timer)) : '1:30';
  return `<div class="sb"><div class="sb-top"><span>ТАТАМИ ${esc(st.mat || 'A')}</span><span class="live">${label || '● LIVE'}</span><span>${esc(st.num || '')}</span></div>
  <div class="sb-mid">
    <div class="sb-side aka"><div class="sb-name">${esc(st.aka?.name || 'АКА')}</div><div class="sb-club">${esc(st.aka?.club || '')}</div><div class="sb-score">${st.aw || 0}</div></div>
    <div class="sb-time"><b data-timer>${tm}</b><small>${esc(st.round || '')}</small></div>
    <div class="sb-side shiro"><div class="sb-name">${esc(st.shiro?.name || 'ШИРО')}</div><div class="sb-club">${esc(st.shiro?.club || '')}</div><div class="sb-score">${st.bw || 0}</div></div>
  </div><div class="sb-bot"><span>${esc(st.cat || '')}</span><span>${SITE.brand}</span></div></div>`;
}

/* ============================================================
   Главная
   ============================================================ */
function pageHome() {
  const ts = Store.data.tournaments;
  const up = ts.filter(t => t.status !== 'done').sort(byDate);
  const past = ts.filter(t => t.status === 'done').sort(byDate).reverse();
  const openReg = up.find(t => t.status === 'reg');
  const liveT = ts.find(t => t.status === 'live');
  let liveSt = null;
  if (liveT) for (const m of mats(liveT)) { const s = Live.get(liveT.id, m); if (s) { liveSt = { ...s, mat: m }; break; } }
  const last = past[0], mt = last ? medalTable(last) : [];
  const tot = ts.reduce((a, t) => { const s = tStats(t); a.ath += s.ath; a.fights += s.fights; a.cats += s.cats; t.athletes.forEach(x => x.club && a.clubs.add(x.club.toLowerCase())); return a; }, { ath: 0, fights: 0, cats: 0, clubs: new Set() });

  app.innerHTML = `
  <section class="hero"><div class="wrap hero-in">
    <div>
      <p class="eyebrow">Платформа для турниров по каратэ</p>
      <h1>Турниры по каратэ — просто и без бумаги</h1>
      <p class="lead">Заявки от тренеров онлайн, категории и жеребьёвка автоматически, судейство и табло в зале, итоги сразу на сайте.</p>
      <div class="row">
        ${openReg ? `<a class="btn btn-red" href="#/t/${openReg.id}/reg">Подать заявку</a>` : ''}
        <a class="btn" href="#/tournaments">Все турниры</a>
      </div>
    </div>
    <img class="hero-img" src="karate.jpg" alt="Каратист завязывает чёрный пояс">
  </div></section>
  <div class="wrap"><div id="hero-sb">${liveSt ? `<p class="eyebrow">Сейчас на татами</p>${sbCard(liveSt)}` : ''}</div></div>
  <section><div class="wrap">
    <h2 class="h-cnt">Предстоящие турниры${up.length ? `<span class="cnt">${up.length}</span>` : ''}</h2>
    ${up.length ? `<div class="grid">${up.map(tCard).join('')}</div>` : '<p class="muted">Пока нет объявленных турниров.</p>'}
    ${past.length ? `<h3 class="sub">Прошедшие</h3><div class="grid">${past.map(tCard).join('')}</div>` : ''}
  </div></section>
  ${last && mt.length ? `<section><div class="wrap"><h2>Итоги: ${esc(last.name)}</h2><p class="muted">${fmtDate(last.date)} · медальный зачёт</p>
    <div class="medals">${mt.slice(0, 5).map((c, i) => `<div><span class="muted">${i + 1}</span><b>${esc(c.club)}</b><span>🥇 ${c.g}</span><span>🥈 ${c.s}</span><span>🥉 ${c.b}</span></div>`).join('')}</div></div></section>` : ''}
  <section class="band"><div class="wrap">
    <div class="stats">
      <div class="stat"><b>${ts.length}</b><span>турниров</span></div>
      <div class="stat"><b>${tot.ath}</b><span>участников</span></div>
      <div class="stat"><b>${tot.fights}</b><span>боёв</span></div>
      <div class="stat"><b>${tot.clubs.size}</b><span>клубов</span></div>
    </div>
  </div></section>
  <section id="features"><div class="wrap">
    <h2>Как это работает</h2>
    <div class="feat">
      <div><span class="num">1</span><h3>До турнира</h3><p>Тренер регистрируется и подаёт заявку — вручную или списком из Excel. Категория по полу, возрасту и весу подбирается сама.</p></div>
      <div><span class="num">2</span><h3>В день турнира</h3><p>Жеребьёвка в один клик, пульт судьи на ноутбуке, табло на экране в зале. Счёт виден онлайн с любого телефона.</p></div>
      <div><span class="num">3</span><h3>После</h3><p>Призёры и медальный зачёт по клубам — сразу на сайте. Итоги можно скачать в Excel или распечатать.</p></div>
    </div>
  </div></section>
  <section><div class="wrap"><div class="cta">
    <div><h3>Вы тренер?</h3><p class="muted">Зарегистрируйтесь и подавайте заявки онлайн. Вопросы — в WhatsApp.</p></div>
    <div class="row">${ME ? '' : `<a class="btn btn-red" href="#/signup">Регистрация тренера</a>`}
    <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${SITE.whatsapp}">WhatsApp</a></div>
  </div></div></section>`;
  if (liveT) {
    PAGE.onExt = k => { if (k === 'live') { const m = mats(liveT).find(m => Live.get(liveT.id, m)); $('#hero-sb').innerHTML = m ? `<p class="eyebrow">Сейчас на татами</p>${sbCard({ ...Live.get(liveT.id, m), mat: m })}` : ''; } };
    livePoll(liveT.id, 3000); Live.poll(liveT.id).then(ch => ch && PAGE.onExt?.('live'));
    timers.push(setInterval(() => { const m = mats(liveT).find(m => Live.get(liveT.id, m)); const el = $('[data-timer]'); if (m && el) el.textContent = fmtT(tRem(Live.get(liveT.id, m).timer)); }, 250));
  }
}
function pageList() {
  const ts = Store.data.tournaments.slice().sort(byDate).reverse();
  app.innerHTML = `<div class="wrap phead"><span class="eyebrow">Календарь</span><h1>Турниры</h1></div>
  <section style="padding-top:24px"><div class="wrap">${ts.length ? `<div class="grid">${ts.map(tCard).join('')}</div>` : '<p class="muted">Турниров пока нет.</p>'}</div></section>`;
}

/* ============================================================
   Страница турнира (публичная)
   ============================================================ */
function pageT(t, tab) {
  const [tab0, qs] = String(tab).split('?'); tab = tab0; PAGE.qs = new URLSearchParams(qs || '');
  const tabs = [['info', 'О турнире'], ['reg', 'Подать заявку'], ['people', 'Участники'], ['brackets', 'Сетки'], ['schedule', 'Расписание'], ['live', 'Татами онлайн'], ['results', 'Итоги']];
  app.innerHTML = `<div class="wrap phead">
    <div class="row"><span class="badge ${t.status}">${STATUS[t.status]}</span><span class="muted t-where">${fmtDate(t.date)} · ${flag(t)} ${esc(t.city)}, ${esc(cName(t))}</span>${isOwner(t) ? `<a class="btn btn-xs" href="#/admin/${t.id}">Управлять турниром</a>` : ''}</div>
    <h1 style="margin-top:12px">${esc(t.name)}</h1>
    <div id="tnews">${newsHTML(t)}</div>
    <div class="tabs">${tabs.map(([k, l]) => `<a href="#/t/${t.id}/${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('')}</div>
    <div id="tab"></div></div>`;
  { const tb = $('.tabs'), on = $('.tabs a.on'); if (on && tb.scrollWidth > tb.clientWidth) tb.scrollLeft = on.offsetLeft - 16; }
  const el = $('#tab');
  const fn = { info: tabInfo, reg: tabReg, people: tabPeople, brackets: tabBrackets, schedule: tabSchedule, live: tabLive, results: tabResults }[tab] || tabInfo;
  fn(t, el);
  const upNews = () => { const n = $('#tnews'); if (n) n.innerHTML = newsHTML(t); };
  const prevExt = PAGE.onExt; PAGE.onExt = k => { prevExt?.(k); if (k === 'live') upNews(); };
  Live.poll(t.id).then(ch => ch && upNews());
  if (MODE === 'supa' && !['live', 'schedule'].includes(tab)) timers.push(setInterval(() => Live.poll(t.id).then(ch => ch && upNews()), 30000));
  if (MODE === 'supa' && ['people', 'brackets', 'results'].includes(tab)) timers.push(setInterval(async () => {
    if (el.contains(document.activeElement) && document.activeElement.matches('input,select')) return; const nt = await Store.refreshT(t.id).catch(() => null); if (nt && $('#tab') === el) fn(nt, el);
  }, 20000));
}
function tabInfo(t, el) {
  const s = tStats(t);
  el.innerHTML = `${t.photo ? tMedia(t, 't-cover') : ''}<div class="stats" style="margin-bottom:24px">
    <div class="stat"><b>${s.ath}</b><span>Участники</span></div><div class="stat"><b>${s.clubs}</b><span>Клубы</span></div>
    <div class="stat"><b>${s.cats}</b><span>Категории</span></div><div class="stat"><b>${s.fights}</b><span>Проведено боёв</span></div></div>
  <div class="fgrid">
    <div class="box"><h3>Когда и где</h3><p><b>${fmtDate(t.date)}</b><br><span class="t-where">${flag(t)} ${esc(t.city)}, ${esc(cName(t))}</span>${t.place ? '<br>' + esc(t.place) : ''}</p>
      ${t.deadline ? `<p class="muted">Приём заявок до ${fmtDate(t.deadline)}</p>` : ''}${t.fee ? `<p>Стартовый взнос: <b>${esc(t.fee)}</b></p>` : ''}</div>
    <div class="box"><h3>О турнире</h3><p style="white-space:pre-line">${esc(t.about || 'Положение будет опубликовано позже.')}</p>
      <p class="muted">Бой: ${fmtT(t.duration * 1000)}, доп. время ${fmtT(t.ext * 1000)}. Татами: ${t.mats}.</p></div>
  </div>
  ${t.status === 'reg' ? `<a class="btn btn-red" href="#/t/${t.id}/reg">Подать заявку →</a>` : ''}`;
}

/* ---------- Заявка тренера ---------- */
async function tabReg(t, el) {
  const own = isOwner(t);
  if (!ME) { sessionStorage.setItem('after', location.hash); el.innerHTML = `<div class="card" style="max-width:620px"><h3>Заявки подают зарегистрированные тренеры</h3><p class="muted">Войдите или зарегистрируйтесь — это займёт минуту. Потом вы сможете подавать и смотреть свои заявки.</p><div class="row"><a class="btn btn-red" href="#/signup">Регистрация тренера</a><a class="btn" href="#/login">Войти</a></div></div>`; return; }
  el.innerHTML = `<div id="regform"></div><div id="regdone"></div><div class="box" style="margin-top:18px"><h3>${own ? 'Мои добавленные спортсмены' : 'Мои заявки на этот турнир'}</h3><div id="mylist" class="muted">Загрузка…</div></div>`;
  let mine = [];
  const drawMine = async (fetch = true) => {
    if (fetch) mine = await API.myEntries(t.id).catch(() => []);
    if (!$('#mylist')) return;
    const canDel = t.status === 'reg' || own;
    $('#mylist').innerHTML = mine.length ? `<div class="tbl-wrap"><table class="tbl mytbl"><thead><tr><th>Ф.И.О.</th><th>Лет</th><th>Вес</th><th>Категория</th><th></th></tr></thead><tbody>${mine.map(a => { const c = catById(t, a.catId); return `<tr data-id="${a.id}"><td>${esc(a.name)}</td><td>${ageOf(t, a) ?? ''}</td><td>${a.weight}</td><td>${c ? `<span class="cat-pill">${esc(catName(c))}</span>` : '<span class="cat-pill none">нет категории</span>'}</td><td>${canDel ? '<button class="x" title="Отозвать">×</button>' : ''}</td></tr>`; }).join('')}</tbody></table></div>
      <div class="row" style="margin-top:12px"><button class="btn btn-sm" id="printAll">Распечатать заявку</button></div>` : 'Пока пусто.';
    $$('#mylist .x').forEach(b => b.onclick = async () => {
      const id = b.closest('tr').dataset.id, a = mine.find(x => x.id === id);
      if (!confirm(`Отозвать заявку на ${a.name}?`)) return;
      t.athletes = t.athletes.filter(x => x.id !== id); mine = mine.filter(x => x.id !== id);
      bg(() => API.deleteEntry(t, a), t, 'Заявка не отозвана'); drawMine(false);
    });
    if ($('#printAll')) $('#printAll').onclick = () => printApp(t, ME.profile.club, ME.profile.full_name, mine);
  };
  drawMine();
  if (t.status !== 'reg' && !own) { $('#regform').innerHTML = `<div class="note">Приём заявок на этот турнир ${t.status === 'soon' ? 'ещё не открыт' : 'закрыт'}.</div>`; return; }
  $('#regform').innerHTML = `<form id="regf" class="noprint">
    ${own && t.status !== 'reg' ? `<div class="note" style="margin-bottom:14px">Регистрация для тренеров закрыта, но вы как организатор можете добавлять участников.</div>` : ''}
    <div class="box"><h3>Команда</h3><div class="fgrid">
      <div><label>Клуб / команда *</label><input name="club" required value="${esc(ME.profile.club)}"></div>
      <div><label>Тренер *</label><input name="coach" required value="${esc(ME.profile.full_name)}"></div>
    </div></div>
    <div class="box xl-box"><h3>Заявка через Excel</h3>
      <ol class="xl-steps"><li>Скачайте шаблон и заполните его — одна строка на спортсмена.</li><li>Загрузите заполненный файл — спортсмены сами появятся в таблице ниже.</li><li>Проверьте категории и нажмите «Отправить заявку».</li></ol>
      <div class="row"><button type="button" class="btn btn-sm" id="xlTpl">↓ Скачать шаблон Excel</button>
      <label class="btn btn-sm btn-red" style="margin:0">↑ Загрузить заполненный Excel<input type="file" id="xlFile" accept=".xlsx,.xls,.csv" hidden></label></div>
      <div id="xlmsg"></div>
    </div>
    <div class="box"><h3>Спортсмены</h3><p class="muted reg-tip">Категория подбирается сама, как только введены дата рождения (можно только год), пол и вес.</p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Ф.И.О.</th><th>Дата рождения</th><th>Пол</th><th>Вес, кг</th><th>Кю</th><th>Категория</th><th></th></tr></thead><tbody id="rows" class="regrows"></tbody></table></div>
      <div class="row" style="margin-top:12px"><button type="button" class="btn btn-sm" id="add">+ Спортсмен</button>
      <button type="button" class="btn btn-sm btn-ghost" id="pasteT">Вставить список из Excel</button></div>
      <div id="pasteBox" hidden style="margin-top:12px"><label>Скопируйте строки из Excel в таком порядке столбцов: Ф.И.О. · Дата рождения · Пол (м/ж) · Вес · Кю</label>
        <textarea id="paste" placeholder="Шәкен Алдияр	02.07.2021	м	17	0"></textarea>
        <button type="button" class="btn btn-sm" id="pasteGo" style="margin-top:8px">Добавить из списка</button></div>
    </div>
    <div id="regmsg"></div>
    <button class="btn btn-red" type="submit">Отправить заявку</button>
  </form>`;
  const rows = $('#rows');
  const rowHTML = (a = {}) => `<tr ${a.gender ? 'data-gset="1"' : ''}><td class="i"></td>
    <td class="c-name" data-l="Ф.И.О."><input data-f="name" value="${esc(a.name)}" placeholder="Фамилия Имя" autocomplete="off" autocapitalize="words" enterkeyhint="next"></td>
    <td class="c-birth" data-l="Дата рождения"><input data-f="birth" value="${esc(fmtDate(a.birth))}" inputmode="numeric" maxlength="10" placeholder="ДД.ММ.ГГГГ" autocomplete="off" enterkeyhint="next"></td>
    <td class="c-g" data-l="Пол"><input type="hidden" data-f="gender" value="${a.gender || ''}"><div class="gsw"><button type="button" data-g="M" class="${a.gender === 'M' ? 'on' : ''}">М</button><button type="button" data-g="F" class="${a.gender === 'F' ? 'on' : ''}">Ж</button></div></td>
    <td class="c-w" data-l="Вес, кг"><input data-f="weight" class="n" value="${esc(a.weight)}" inputmode="decimal" placeholder="0.0" autocomplete="off" enterkeyhint="next"></td>
    <td class="c-k" data-l="Кю"><input data-f="kyu" class="n" value="${esc(a.kyu)}" inputmode="numeric" placeholder="10" autocomplete="off" enterkeyhint="done"></td>
    <td class="cc"></td><td class="c-x"><button type="button" class="x" title="Убрать">×</button></td></tr>`;
  const readRow = tr => { const a = Object.fromEntries($$('[data-f]', tr).map(i => [i.dataset.f, i.value.trim()])); a.birth = parseBirth(a.birth); a.weight = a.weight.replace(',', '.').replace(/[^\d.]/g, ''); return a; };
  const refresh = () => $$('tr', rows).forEach((tr, i) => {
    tr.querySelector('.i').textContent = i + 1;
    const a = readRow(tr), cc = tr.querySelector('.cc');
    const need = [!a.birth && 'дату рождения', !a.gender && 'пол', !(parseFloat(a.weight) > 0) && 'вес'].filter(Boolean);
    const c = !need.length && catById(t, findCat(t, a)), age = a.birth ? ageOf(t, a) : null;
    cc.innerHTML = !a.name && need.length === 3 ? '' : need.length ? `<span class="cat-hint">Укажите ${need.join(', ')}</span>`
      : c ? `<span class="cat-pill ok">✓ ${esc(catName(c))}</span>` : `<span class="cat-pill none">Нет категории (${age} ${plural(age, 'год', 'года', 'лет')}, ${a.weight} кг)</span>`;
  });
  const add = a => { rows.insertAdjacentHTML('beforeend', rowHTML(a)); refresh(); };
  for (let i = 0; i < 3; i++) add();
  $('#add').onclick = () => { add(); $$('tr', rows).at(-1).querySelector('[data-f=name]').focus(); };
  const setG = (tr, g) => { tr.querySelector('[data-f=gender]').value = g; $$('.gsw button', tr).forEach(b => b.classList.toggle('on', b.dataset.g === g)); };
  rows.oninput = e => {
    const i = e.target, tr = i.closest('tr'), f = i.dataset.f;
    if (f === 'birth') { maskBirth(i, e); if (i.value.length === 10 && parseBirth(i.value)) (tr.querySelector('[data-f=gender]').value ? tr.querySelector('[data-f=weight]') : null)?.focus(); }
    if (f === 'weight') i.value = i.value.replace(',', '.').replace(/[^\d.]/g, '');
    if (f === 'name' && !tr.dataset.gset) { const g = guessGender(i.value); setG(tr, g); }
    refresh();
  };
  rows.addEventListener('focusout', e => { if (e.target.dataset.f === 'birth') { birthBlur(e.target); refresh(); } });
  rows.onkeydown = e => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    const tr = e.target.closest('tr'), order = ['name', 'birth', 'weight', 'kyu'], k = order.indexOf(e.target.dataset.f);
    if (k < order.length - 1) tr.querySelector(`[data-f=${order[k + 1]}]`).focus();
    else { const nx = tr.nextElementSibling; if (nx) nx.querySelector('[data-f=name]').focus(); else $('#add').click(); }
  };
  rows.onclick = e => {
    const tr = e.target.closest('tr'); if (!tr) return;
    if (e.target.classList.contains('x')) { tr.remove(); refresh(); return; }
    const gb = e.target.closest('.gsw button');
    if (gb) { setG(tr, gb.dataset.g); tr.dataset.gset = 1; refresh(); const w = tr.querySelector('[data-f=weight]'); if (!w.value && tr.querySelector('[data-f=birth]').value) w.focus(); }
  };
  $('#xlTpl').onclick = async e => {
    const b = e.currentTarget; b.disabled = true;
    try { await downloadTemplate(t); } catch (err) { $('#xlmsg').innerHTML = `<div class="note" style="margin-top:12px">${esc(err.message)}</div>`; }
    b.disabled = false;
  };
  $('#xlFile').onchange = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    $('#xlmsg').innerHTML = `<p class="muted" style="margin-top:12px">Читаю файл…</p>`;
    try {
      const list = await readEntriesXLSX(file);
      $$('tr', rows).forEach(tr => { if (!readRow(tr).name) tr.remove(); });
      list.forEach(add);
      const f = $('#regf'), first = list.find(a => a.club || a.coach);
      if (first?.club && !f.club.value.trim()) f.club.value = first.club;
      if (first?.coach && !f.coach.value.trim()) f.coach.value = first.coach;
      const bad = list.filter(a => !a.birth || !a.gender || !a.weight).length;
      const noCat = list.filter(a => a.birth && a.gender && a.weight && !findCat(t, { ...a, weight: parseFloat(a.weight) })).length;
      $('#xlmsg').innerHTML = `<div class="note ok" style="margin-top:12px">Загружено из файла: <b>${list.length}</b> ${plural(list.length, 'спортсмен', 'спортсмена', 'спортсменов')}. Проверьте таблицу ниже и нажмите «Отправить заявку».`
        + (bad ? `<br>У ${bad} не хватает даты рождения, пола или веса — допишите в таблице.` : '')
        + (noCat ? `<br>${noCat} без подходящей категории — проверьте возраст и вес.` : '') + `</div>`;
      rows.closest('.box').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) { $('#xlmsg').innerHTML = `<div class="note" style="margin-top:12px">Файл не прочитан: ${esc(err.message)}</div>`; }
  };
  $('#pasteT').onclick = () => { $('#pasteBox').hidden = !$('#pasteBox').hidden; };
  $('#pasteGo').onclick = () => {
    const lines = $('#paste').value.split(/\r?\n/).map(l => l.split('\t').map(s => s.trim())).filter(l => l[0]);
    $$('tr', rows).forEach(tr => { if (!readRow(tr).name) tr.remove(); });
    lines.forEach(([name, birth, g, w, kyu]) => add({ name, birth: parseBirth(birth) || normDate(birth), gender: normGender(g), weight: String(w || '').replace(',', '.'), kyu }));
    $('#paste').value = ''; $('#pasteBox').hidden = true;
  };
  $('#regf').onsubmit = async e => {
    e.preventDefault();
    const f = new FormData(e.target), club = f.get('club').trim(), coach = f.get('coach').trim();
    const list = $$('tr', rows).map(readRow).filter(a => a.name);
    const bad = list.filter(a => !a.birth || !a.gender || !a.weight);
    if (!list.length) return $('#regmsg').innerHTML = `<div class="note" style="margin-bottom:14px">Добавьте хотя бы одного спортсмена.</div>`;
    if (bad.length) return $('#regmsg').innerHTML = `<div class="note" style="margin-bottom:14px">Заполните дату рождения, пол и вес у: ${bad.map(a => esc(a.name)).join(', ')}</div>`;
    const btn = e.target.querySelector('[type=submit]'); btn.disabled = true;
    const appId = uid(), now = new Date().toISOString();
    const added = list.map(a => { const x = { id: uid(), ...a, weight: parseFloat(a.weight), club, coach, coachId: ME.user.id, app: appId, at: now }; x.catId = findCat(t, x); return x; });
    try { if (MODE === 'local') t.athletes.push(...added); await API.addEntries(t, added); }
    catch (err) { if (MODE === 'local') t.athletes = t.athletes.filter(a => !added.includes(a)); btn.disabled = false; return $('#regmsg').innerHTML = `<div class="note" style="margin-bottom:14px">Заявка не отправлена: ${esc(errText(err))}</div>`; }
    if (MODE === 'supa') t.athletes.push(...added);
    if (!ME.profile.club && club) { ME.profile.club = club; API.saveProfile(ME.profile).catch(() => { }); }
    e.target.remove();
    $('#regdone').innerHTML = `<div class="note ok" style="margin-bottom:16px">Заявка принята: ${added.length} ${plural(added.length, 'спортсмен', 'спортсмена', 'спортсменов')} от «${esc(club)}».</div>
      <div class="row"><button class="btn btn-red" id="print">Распечатать эту заявку</button><button class="btn" id="more">Добавить ещё</button></div>`;
    $('#print').onclick = () => printApp(t, club, coach, added);
    $('#more').onclick = () => tabReg(t, el);
    mine.push(...added); drawMine(false);
  };
}
function printApp(t, club, coach, list) {
  const w = window.open('', '_blank');
  const rows = list.map((a, i) => { const c = catById(t, a.catId); return `<tr><td>${i + 1}</td><td>${esc(a.name)}</td><td>${fmtDate(a.birth)}</td><td>${ageOf(t, a) ?? ''}</td><td>${c ? esc(catShort(c)) : ''}</td><td>${a.weight}</td><td>${esc(a.kyu)}</td><td>${esc(a.coach)}</td></tr>`; }).join('');
  w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Заявка — ${esc(club)}</title><style>body{font:14px 'Times New Roman',serif;margin:40px}h2,p.c{text-align:center}table{width:100%;border-collapse:collapse}td,th{border:1px solid #000;padding:5px 6px}th{font-weight:bold}.s{margin-top:36px;line-height:2.4}</style></head><body>
  <h2>Заявка</h2><p class="c">на участие в турнире «${esc(t.name)}», г. ${esc(t.city)}, который пройдет ${fmtDate(t.date)}<br>от ${esc(club)}</p>
  <table><tr><th>№ п/п</th><th>Ф.И.О.</th><th>Дата рождения</th><th>Полных лет</th><th>Весовая категория</th><th>Вес</th><th>Кю</th><th>Тренер</th></tr>${rows}</table>
  <div class="s">Допуск команды: ___________________________<br>Врач: ________________<br>Тренер команды: ________________ ${esc(coach)}</div>
  <script>window.onload=()=>window.print()<\/script></body></html>`);
  w.document.close();
}

/* ---------- Участники ---------- */
// цвет пояса по кю (киокушинкай)
function beltOf(kyu) {
  const k = parseInt(String(kyu || '').replace(/[^\d]/g, ''), 10);
  if (/дан/i.test(String(kyu))) return ['#111', 'дан'];
  if (!k && k !== 0) return null;
  if (k === 0) return ['#fff', 'без пояса'];
  return k >= 10 ? ['#f08a24', 'оранжевый'] : k === 9 ? ['#f08a24', 'оранжевый'] : k >= 7 ? ['#2f6fd6', 'синий'] : k >= 5 ? ['#e8c21c', 'жёлтый'] : k >= 3 ? ['#2f9e55', 'зелёный'] : ['#7a4a26', 'коричневый'];
}
const AVA = ['#c8202b', '#1f6feb', '#2f9e55', '#8b5cf6', '#e8890c', '#0e9aa7', '#d6336c', '#495057'];
const avaColor = s => AVA[[...String(s || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % AVA.length];
const initials = n => String(n || '').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
function tabPeople(t, el) {
  const all = t.athletes.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru'));
  const num = startNums(t);
  const clubKey = a => (a.club || '').trim() || 'Без клуба', coachKey = a => (a.coach || '').trim() || 'Без тренера';
  const cs = sortCats(t.categories).filter(c => catAth(t, c.id).length);
  const S = PAGE.people ||= { by: 'club', sel: '', q: '', cat: '' };
  if (!all.length) { el.innerHTML = `<div class="card ppl-empty">${ADM_ICO.people}<h3>Пока никто не зарегистрирован</h3><p class="muted">Участники появятся здесь, как только тренеры подадут заявки.</p>${t.status === 'reg' ? `<a class="btn btn-red" href="#/t/${t.id}/reg">Подать заявку</a>` : ''}</div>`; return; }
  el.innerHTML = `<div class="ppl">
    <aside class="ppl-side"><div class="seg"><button data-by="club">Клубы</button><button data-by="coach">Тренеры</button></div><div id="pgroups"></div></aside>
    <div class="ppl-main">
      <div class="ppl-tools"><div class="ppl-search">${SI('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}<input id="pq" placeholder="Поиск по имени, клубу или тренеру…" value="${esc(S.q)}"></div>
        <select id="pcat"><option value="">Все категории</option>${cs.map(c => `<option value="${c.id}" ${S.cat === c.id ? 'selected' : ''}>${esc(catName(c))}</option>`).join('')}<option value="none" ${S.cat === 'none' ? 'selected' : ''}>Без категории</option></select></div>
      <div class="ppl-list" id="prows"></div>
    </div></div>`;
  const key = a => S.by === 'club' ? clubKey(a) : coachKey(a);
  const drawGroups = () => {
    $$('.seg button', el).forEach(b => b.classList.toggle('on', b.dataset.by === S.by));
    const g = {}; all.forEach(a => g[key(a)] = (g[key(a)] || 0) + 1);
    const list = Object.entries(g).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], 'ru'));
    $('#pgroups').innerHTML = `<button class="pg ${S.sel ? '' : 'on'}" data-g=""><span>${S.by === 'club' ? 'Все клубы' : 'Все тренеры'}</span><b>${all.length}</b></button>`
      + list.map(([n, c]) => `<button class="pg ${S.sel === n ? 'on' : ''}" data-g="${esc(n)}" title="${esc(n)}">${S.by === 'club' ? `<i class="dot" style="background:${avaColor(n)}"></i>` : ''}<span>${esc(n)}</span><b>${c}</b></button>`).join('');
    $$('#pgroups .pg').forEach(b => b.onclick = () => { S.sel = b.dataset.g; drawGroups(); drawRows(); });
    const g0 = $('#pgroups'), on = $('#pgroups .pg.on'); if (on && g0.scrollWidth > g0.clientWidth) g0.scrollLeft = on.offsetLeft - 12;
  };
  const drawRows = () => {
    const q = S.q.trim().toLowerCase();
    const list = all.filter(a => (!S.sel || key(a) === S.sel)
      && (!S.cat || (S.cat === 'none' ? !catById(t, a.catId) : a.catId === S.cat))
      && (!q || [a.name, a.club, a.coach].join(' ').toLowerCase().includes(q)));
    $('#prows').innerHTML = `<div class="pr head"><span>№</span><span>Участник</span><span>Клуб · тренер</span><span>Кю</span><span>Категория</span></div>`
      + (list.map(a => {
        const c = catById(t, a.catId), b = beltOf(a.kyu), age = ageOf(t, a);
        return `<div class="pr"><span class="pn">${num.get(a.id)}</span>
          <div class="pa"><span class="ava" style="background:${avaColor(a.club || a.name)}">${esc(initials(a.name))}</span><div><b>${esc(a.name)}</b>
            <div class="pm">${flag(t)}<span>${age != null ? age + ' ' + plural(age, 'год', 'года', 'лет') : ''}${a.weight ? ' · ' + a.weight + ' кг' : ''}</span></div></div></div>
          <div class="pc"><b>${esc(a.club || '—')}</b>${a.coach ? `<div class="muted">${esc(a.coach)}</div>` : ''}</div>
          <div class="pk">${b ? `<i class="belt" style="background:${b[0]}" title="${b[1]}"></i>` : ''}<span>${a.kyu !== '' && a.kyu != null ? esc(/кю|дан/i.test(a.kyu) ? a.kyu : a.kyu + ' кю') : '—'}</span></div>
          <div>${c ? `<span class="cat-pill">${esc(catName(c))}</span>` : '<span class="cat-pill none">нет категории</span>'}</div></div>`;
      }).join('') || `<div class="pr-empty muted">Никого не нашлось. Попробуйте другой запрос.</div>`)
      + `<div class="pr-foot muted">Показано ${list.length} из ${all.length}</div>`;
  };
  $$('.seg button', el).forEach(b => b.onclick = () => { S.by = b.dataset.by; S.sel = ''; drawGroups(); drawRows(); });
  $('#pq').oninput = e => { S.q = e.target.value; drawRows(); };
  $('#pcat').onchange = e => { S.cat = e.target.value; drawRows(); };
  drawGroups(); drawRows();
}
/* ---------- Расписание выходов ---------- */
// для каждого спортсмена: где и когда его следующий бой
function nextFights(t) {
  const out = new Map(), live = {};
  mats(t).forEach(mt => {
    const st = Live.get(t.id, mt); if (st && st.mid && !st.winner) live[st.mid] = true;
    let before = 0;
    matQueue(t, mt).forEach(q => {
      if (q.m.w) return;
      for (const id of [q.m.a, q.m.b]) if (id && !out.has(id)) out.set(id, { ...q, mat: mt, before, now: !!live[q.m.id], opp: q.m.a === id ? q.m.b : q.m.a });
      before++;
    });
  });
  return out;
}
function placeOf(t, a) {
  const p = a.catId && podium(t.brackets?.[a.catId]); if (!p) return 0;
  return p.gold === a.id ? 1 : p.silver === a.id ? 2 : p.bronze.includes(a.id) ? 3 : 0;
}
function tabSchedule(t, el) {
  const S = PAGE.sched ||= { view: PAGE.qs.get('view') || 'ath', q: PAGE.qs.get('q') || '', coach: PAGE.qs.get('coach') || '', club: PAGE.qs.get('club') || '', cat: PAGE.qs.get('cat') || '' };
  let lastUpd = Date.now();
  const drawn = Object.keys(t.brackets || {}).length;
  const uniq = f => [...new Set(t.athletes.map(f).map(x => (x || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ru'));
  const opt = (k, list, fmt = x => x) => `<option value="">Все</option>${list.map(v => `<option value="${esc(v)}" ${S[k] === v ? 'selected' : ''}>${esc(fmt(v))}</option>`).join('')}`;
  const cs = sortCats(t.categories).filter(c => catAth(t, c.id).length);
  el.innerHTML = `<div class="sch-top card">
      <div class="seg sch-seg"><button data-v="ath">Спортсмены</button><button data-v="mat">По татами</button></div>
      <p class="muted sch-help">Здесь видно, <b>на каком татами</b> и <b>через сколько боёв</b> выходит ваш спортсмен. Обновляется само.</p>
      <div class="sch-fil" id="schf">
        <div class="ppl-search"><label>&nbsp;</label>${SI('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}<input id="sq" placeholder="Фамилия или стартовый номер" value="${esc(S.q)}" inputmode="search"></div>
        <button type="button" class="btn btn-sm sch-more-btn" id="smore">Фильтры: тренер, клуб, категория</button>
        <div><label>Тренер</label><select data-k="coach">${opt('coach', uniq(a => a.coach))}</select></div>
        <div><label>Клуб</label><select data-k="club">${opt('club', uniq(a => a.club))}</select></div>
        <div><label>Категория</label><select data-k="cat"><option value="">Все</option>${cs.map(c => `<option value="${c.id}" ${S.cat === c.id ? 'selected' : ''}>${esc(catName(c))}</option>`).join('')}</select></div>
      </div>
      <div class="sch-bar"><button class="linkbtn" id="scopy">Скопировать ссылку с этим отбором</button><span class="muted"><i class="dot-ok"></i>Обновлено <span id="supd">только что</span> · <button class="linkbtn" id="sref">Обновить</button></span></div>
    </div><div id="slist"></div>`;
  const draw = () => {
    t = Store.t(t.id) || t;
    $$('.sch-seg button', el).forEach(b => b.classList.toggle('on', b.dataset.v === S.view));
    $('#schf').hidden = S.view === 'mat';
    const box = $('#slist');
    if (!Object.keys(t.brackets || {}).length) { box.innerHTML = `<div class="card dempty"><div class="dempty-i">🗓</div><h3>Расписание появится после жеребьёвки</h3><p class="muted">Как только организатор проведёт жеребьёвку, здесь будет видно, кто на каком татами и когда выходит.</p></div>`; return; }
    const nf = nextFights(t), num = startNums(t);
    if (S.view === 'mat') {
      box.innerHTML = `<div class="sch-mats">${mats(t).map(mt => {
        const q = matQueue(t, mt).filter(x => !x.m.w), st = Live.get(t.id, mt);
        return `<div class="card sch-mat"><div class="mat-h"><div class="mat-l">${mt}</div><div><h3>Татами ${mt}</h3><div class="muted" style="font-size:13px">осталось ${q.length} ${plural(q.length, 'бой', 'боя', 'боёв')}</div></div></div>
          ${q.slice(0, 12).map((x, i) => { const A = athlete(t, x.m.a), B = athlete(t, x.m.b), now = st && st.mid === x.m.id && !st.winner;
            return `<div class="sch-f ${now ? 'now' : ''}"><span class="sch-n">${x.num}</span><div><div class="sch-vs"><b class="red">${A ? esc(A.name) : '<span class="muted">ожидает</span>'}</b> <span class="muted">—</span> <b>${B ? esc(B.name) : '<span class="muted">ожидает</span>'}</b></div>
              <div class="muted" style="font-size:12.5px">${esc(catName(x.c))} · ${roundName(x.r, x.last)}</div></div><span class="sch-when">${now ? '<b class="red">● идёт</b>' : i === 0 || (i === 1 && st && !st.winner) ? 'следующий' : ''}</span></div>`; }).join('') || '<p class="muted">Все бои проведены</p>'}
          ${q.length > 12 ? `<p class="muted" style="font-size:13px;margin:8px 0 0">…и ещё ${q.length - 12}</p>` : ''}</div>`;
      }).join('')}</div>`;
      return;
    }
    const qq = S.q.trim().toLowerCase();
    const list = t.athletes.slice().sort((a, b) => a.name.localeCompare(b.name, 'ru')).filter(a =>
      (!S.coach || (a.coach || '').trim() === S.coach) && (!S.club || (a.club || '').trim() === S.club) && (!S.cat || a.catId === S.cat)
      && (!qq || a.name.toLowerCase().includes(qq) || num.get(a.id) === qq.padStart(3, '0') || num.get(a.id) === qq));
    box.innerHTML = list.length ? `<div class="sch-grid">${list.map(a => {
      const x = nf.get(a.id), pl = placeOf(t, a), c = catById(t, a.catId);
      let body;
      if (x) {
        const opp = athlete(t, x.opp), soon = x.now ? 'now' : x.before <= 1 ? 'soon' : '';
        body = `<div class="sch-next ${soon}"><div class="sch-lbl">${x.now ? '● Сейчас на татами' : x.before <= 1 ? 'Приготовиться!' : 'Следующий выход'}</div>
          <div class="sch-row"><b class="sch-mt">Татами ${x.mat} <span class="red">${x.num}</span></b><span class="sch-q">${x.now ? 'идёт бой' : x.before ? `до выхода ${x.before} ${plural(x.before, 'бой', 'боя', 'боёв')}` : 'следующий бой'}</span></div>
          <div class="sch-c">${esc(catName(x.c))} · ${roundName(x.r, x.last)}${opp ? ` · против <b>${esc(opp.name)}</b>` : ' · соперник ещё не определён'} · <a class="red" href="#/t/${t.id}/brackets">Сетка</a></div></div>`;
      } else if (pl) body = `<div class="sch-next fin"><div class="sch-lbl">Выступление завершено</div><div class="sch-row"><b class="sch-mt"><span class="mdot" style="background:${MEDAL[pl]}">${pl}</span> ${pl} место</b></div><div class="sch-c">${c ? esc(catName(c)) : ''}</div></div>`;
      else if (!c || !t.brackets[c.id]) body = `<div class="sch-next off"><div class="sch-lbl">Не в сетке</div><div class="sch-c">${c ? 'категория без жеребьёвки' : 'нет категории'}</div></div>`;
      else body = `<div class="sch-next off"><div class="sch-lbl">Выступление завершено</div><div class="sch-c">${esc(catName(c))}${podium(t.brackets[c.id]) ? '' : ' · категория ещё идёт'}</div></div>`;
      return `<div class="card sch-card"><div class="sch-h"><span class="sch-no">${num.get(a.id)}</span><div><b>${esc(a.name)}</b><div class="pm">${flag(t)}<span>${esc(a.club || '')}${a.coach ? ' · ' + esc(a.coach) : ''}</span></div></div></div>${body}</div>`;
    }).join('')}</div>` : `<div class="card dempty"><p class="muted" style="margin:0">Никого не нашлось. Проверьте фамилию или фильтры.</p></div>`;
  };
  const refresh = async () => { if (MODE === 'supa') { await Promise.all([Store.refreshT(t.id).catch(() => null), Live.poll(t.id)]); } lastUpd = Date.now(); draw(); };
  $$('.sch-seg button', el).forEach(b => b.onclick = () => { S.view = b.dataset.v; draw(); });
  $('#sq').oninput = e => { S.q = e.target.value; draw(); };
  $$('#schf select', el).forEach(s => s.onchange = () => { S[s.dataset.k] = s.value; draw(); });
  $('#sref').onclick = refresh;
  $('#smore').onclick = () => $('#schf').classList.toggle('open');
  $('#scopy').onclick = async e => {
    const p = new URLSearchParams(); ['view', 'q', 'coach', 'club', 'cat'].forEach(k => S[k] && !(k === 'view' && S[k] === 'ath') && p.set(k, S[k]));
    const url = siteBase() + `#/t/${t.id}/schedule` + (p.toString() ? '?' + encodeURIComponent(p.toString()) : '');
    try { await navigator.clipboard.writeText(url); e.target.textContent = 'Ссылка скопирована ✓ — отправьте родителям'; setTimeout(() => e.target.textContent = 'Скопировать ссылку с этим отбором', 2500); } catch (_) { prompt('Ссылка:', url); }
  };
  draw(); PAGE.onExt = k => { lastUpd = Date.now(); draw(); };
  Live.poll(t.id).then(ch => ch && draw());
  if (MODE === 'supa') timers.push(setInterval(() => { if (!el.contains(document.activeElement) || !document.activeElement.matches('input,select')) refresh(); }, 15000));
  timers.push(setInterval(() => { const u = $('#supd'); if (u) { const s = Math.round((Date.now() - lastUpd) / 1000); u.textContent = s < 5 ? 'только что' : s < 60 ? s + ' с назад' : Math.round(s / 60) + ' мин назад'; } }, 1000));
}
/* ---------- Сетки ---------- */
function bracketHTML(t, c, opts = {}) {
  const br = t.brackets?.[c.id];
  if (!br) return '<p class="muted">Жеребьёвка ещё не проведена.</p>';
  const last = br.rounds.length - 1, nums = opts.nums || {};
  const pr = (id, side, m, r) => {
    const a = id && athlete(t, id), win = m.w && m.w === id;
    return `<div class="bp ${side === 'a' ? 'aka' : 'shiro'} ${win && !m.bye ? 'win' : ''} ${m.w && !win ? 'lose' : ''}">${a ? esc(a.name) : id ? '<span class="muted">(снят)</span>' : r === 0 ? '<span class="muted">—</span>' : '<span class="muted">…</span>'}<span class="cl">${a ? esc(a.club || '') : '&nbsp;'}</span></div>`;
  };
  return `<div class="bracket">${br.rounds.map((R, r) => `<div class="round"><div class="round-h">${roundName(r, last)}</div><div class="round-m">${R.map((m, k) =>
    `<div class="bm ${m.bye ? 'bye' : ''} ${opts.admin && m.a && m.b ? 'click' : ''}" data-r="${r}" data-k="${k}">${nums[m.id] ? `<span class="no">${nums[m.id]}</span>` : ''}${pr(m.a, 'a', m, r)}${pr(m.b, 'b', m, r)}</div>`).join('')}</div></div>`).join('')}</div>`;
}
function podiumHTML(t, c) {
  const p = podium(t.brackets?.[c.id]); if (!p) return '<p class="muted" style="font-size:14px">Категория ещё не завершена</p>';
  const ln = (id, n) => { const a = athlete(t, id); return a ? `<div><span class="medal m${n}">${n}</span><span>${esc(a.name)} <span class="muted">· ${esc(a.club)}</span></span></div>` : ''; };
  return `<div class="pod">${ln(p.gold, 1)}${ln(p.silver, 2)}${p.bronze.map(id => ln(id, 3)).join('')}</div>`;
}
function tabBrackets(t, el, admin) {
  const cs = sortCats(t.categories).filter(c => t.brackets?.[c.id]);
  if (!cs.length) { el.innerHTML = '<p class="muted">Сетки появятся после жеребьёвки.</p>'; return; }
  const sel = PAGE.cat && cs.find(c => c.id === PAGE.cat) ? PAGE.cat : cs[0].id;
  const nums = matchNums(t);
  el.innerHTML = `<div class="row" style="margin-bottom:16px"><select id="csel" style="max-width:420px">${cs.map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(catName(c))} · ${catAth(t, c.id).length} · татами ${c.mat}</option>`).join('')}</select></div>
    <div class="box"><div id="bwrap"></div></div><div class="box"><h3>Призёры</h3><div id="pwrap"></div></div>`;
  const draw = () => {
    const c = catById(t, $('#csel').value); PAGE.cat = c.id;
    $('#bwrap').innerHTML = bracketHTML(t, c, { admin, nums }); $('#pwrap').innerHTML = podiumHTML(t, c);
    if (admin) $$('.bm.click', $('#bwrap')).forEach(b => b.onclick = () => adminMatch(t, c, +b.dataset.r, +b.dataset.k, () => tabBrackets(t, el, admin)));
  };
  $('#csel').onchange = draw; draw();
  if (!admin && MODE === 'local') PAGE.onExt = k => { if (k === 'db') { const nt = Store.t(t.id); if (nt) tabBrackets(nt, el); } };
}

/* ---------- Татами онлайн ---------- */
function tabLive(t, el) {
  const draw = () => {
    const nt = Store.t(t.id) || t;
    el.innerHTML = `<div class="grid">${mats(nt).map(m => {
      const s = Live.get(nt.id, m); const q = matQueue(nt, m).filter(x => x.m.a && x.m.b && !x.m.w).slice(0, 4);
      return `<div><h3>Татами ${m}</h3>${s ? sbCard({ ...s, mat: m }) : `<div class="card muted">Сейчас нет боя</div>`}
      <div style="margin-top:12px">${q.map(x => `<div class="qi"><b>${x.num}</b>${esc(catName(x.c))} · ${roundName(x.r, x.last)}<span class="vs">${esc(athlete(nt, x.m.a)?.name)} — ${esc(athlete(nt, x.m.b)?.name)}</span></div>`).join('') || '<p class="muted">Очередь пуста</p>'}</div>
      <a class="btn btn-sm" style="margin-top:10px" href="#/tablo/${nt.id}/${m}" target="_blank">Открыть табло</a></div>`;
    }).join('')}</div>`;
  };
  draw(); PAGE.onExt = draw;
  livePoll(t.id); Live.poll(t.id).then(ch => ch && draw());
  if (MODE === 'supa') timers.push(setInterval(async () => { if (await Store.refreshT(t.id).catch(() => null)) draw(); }, 15000));
  timers.push(setInterval(() => mats(t).forEach((m, i) => { const s = Live.get(t.id, m); const el2 = $$('#tab .grid > div')[i]?.querySelector('[data-timer]'); if (s && el2) el2.textContent = fmtT(tRem(s.timer)); }), 250));
}

/* ---------- Итоги ---------- */
function tabResults(t, el) {
  const mt = medalTable(t), cs = sortCats(t.categories).filter(c => t.brackets?.[c.id]);
  el.innerHTML = `<div class="box"><h3>Медальный зачёт по клубам</h3>${mt.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Клуб</th><th>🥇</th><th>🥈</th><th>🥉</th><th>Всего</th></tr></thead><tbody>${mt.map((c, i) => `<tr><td>${i + 1}</td><td><b>${esc(c.club)}</b></td><td>${c.g}</td><td>${c.s}</td><td>${c.b}</td><td>${c.g + c.s + c.b}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Пока нет завершённых категорий.</p>'}</div>
  <div class="grid">${cs.map(c => `<div class="card"><h3 style="font-size:16px">${esc(catName(c))}</h3>${podiumHTML(t, c)}</div>`).join('')}</div>
  <div class="row noprint" style="margin-top:18px"><button class="btn btn-sm" onclick="window.print()">Распечатать</button><button class="btn btn-sm" id="xls">Скачать итоги (Excel)</button></div>`;
  $('#xls').onclick = () => {
    const L = [['Категория', 'Место', 'Ф.И.О.', 'Клуб', 'Тренер']];
    cs.forEach(c => { const p = podium(t.brackets[c.id]); if (!p) return; [[p.gold, 1], [p.silver, 2], ...p.bronze.map(b => [b, 3])].forEach(([id, n]) => { const a = athlete(t, id); if (a) L.push([catName(c), n, a.name, a.club, a.coach]); }); });
    L.push([], ['Клуб', 'Золото', 'Серебро', 'Бронза']); mt.forEach(c => L.push([c.club, c.g, c.s, c.b]));
    download(`Итоги — ${t.name}.csv`, csv(L), 'text/csv');
  };
  if (MODE === 'local') PAGE.onExt = k => { if (k === 'db') { const nt = Store.t(t.id); if (nt) tabResults(nt, el); } };
}

/* ============================================================
   Организатор
   ============================================================ */
function pageAdminList() {
  if (!ME) return needLogin('Создавать и проводить турниры могут только организаторы.');
  if (!isOrg()) return noAccess();
  const ts = Store.data.tournaments.filter(isOwner).sort(byDate).reverse();
  app.innerHTML = `<div class="wrap phead"><span class="eyebrow">Кабинет организатора</span><h1>Мои турниры</h1>
  <div class="row" style="margin:18px 0 24px"><button class="btn btn-red" id="new">+ Создать турнир</button>
  <button class="btn btn-sm" id="exp">Скачать резервную копию</button>${isAdmin() ? `<a class="btn btn-sm btn-ghost" href="#/account">Ключи для организаторов</a>` : ''}</div>
  ${MODE === 'local' ? `<div class="note" style="margin-bottom:20px">Демо-режим: данные хранятся только в этом браузере.</div>` : ''}
  ${ts.length ? `<div class="grid">${ts.map(t => `<div class="card tcard"><div class="row" style="justify-content:space-between"><span class="badge ${t.status}">${STATUS[t.status]}</span><span class="muted">${fmtDate(t.date)}</span></div><h3>${esc(t.name)}</h3><div class="muted">${t.athletes.length} участников</div><div class="row"><a class="btn btn-sm btn-red" href="#/admin/${t.id}">Управлять</a><a class="btn btn-sm" href="#/t/${t.id}">Страница</a></div></div>`).join('')}</div>` : '<p class="muted">У вас пока нет турниров. Нажмите «Создать турнир».</p>'}</div><div style="height:40px"></div>`;
  $('#new').onclick = async () => {
    const t = newTournament({ owner: ME.user.id });
    await safe(API.createT(t), 'Турнир не создан');
    if (MODE === 'supa') Store.data.tournaments.push(t);
    location.hash = `#/admin/${t.id}`;
  };
  $('#exp').onclick = async () => {
    const full = []; for (const t of ts) full.push(MODE === 'supa' ? await API.loadOne(t.id) : t);
    download(`турниры-копия-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ tournaments: full }, null, 1), 'application/json');
  };
}
const SI = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ADM_ICO = {
  main: SI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  cats: SI('<path d="M4 6h16M4 12h10M4 18h6"/>'),
  people: SI('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20c0-2.8-1.6-4.8-4-5.6"/>'),
  draw: SI('<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="3" y="15" width="6" height="5" rx="1"/><rect x="15" y="9.5" width="6" height="5" rx="1"/><path d="M9 6.5h3v11H9M12 12h3"/>'),
  mats: SI('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
  protocol: SI('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".6" fill="currentColor"/><circle cx="4.5" cy="12" r=".6" fill="currentColor"/><circle cx="4.5" cy="18" r=".6" fill="currentColor"/>'),
  screen: SI('<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'),
  diplomas: SI('<circle cx="12" cy="15" r="5"/><path d="M8.5 11 6 3h4l2 5 2-5h4l-2.5 8"/><path d="M12 13v4"/>'),
  news: SI('<path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/>'),
  results: SI('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'),
};
const ADM_MENU = [
  ['Турнир', [['main', 'Основное'], ['cats', 'Категории']]],
  ['Управление', [['people', 'Участники'], ['draw', 'Жеребьёвка'], ['mats', 'Татами и пульты'], ['protocol', 'Протокол боёв'], ['screen', 'Табло турнира'], ['diplomas', 'Дипломы'], ['news', 'Объявления'], ['results', 'Итоги']]],
];
function pageAdmin(t, tab) {
  const fns = { main: admMain, cats: admCats, people: admPeople, draw: admDraw, mats: admMats, protocol: admProtocol, screen: admScreen, diplomas: admDiplomas, news: admNews, results: tabResults };
  if (!fns[tab]) tab = 'main';
  const newsN = (Live.get(t.id, 'NEWS')?.items || []).length;
  const title = ADM_MENU.flatMap(g => g[1]).find(x => x[0] === tab)[1];
  app.innerHTML = `<div class="wrap phead"><a href="#/admin" class="muted">← Мои турниры</a>
    <h1 style="margin-top:10px">${esc(t.name)}</h1><div class="row"><span class="badge ${t.status}">${STATUS[t.status]}</span><a class="muted" href="#/t/${t.id}">Открыть публичную страницу →</a></div>
    <div class="adm">
      <nav class="side">${ADM_MENU.map(([g, items]) => `<div class="side-g">${g}</div>${items.map(([k, l]) => `<a href="#/admin/${t.id}/${k}" class="${k === tab ? 'on' : ''} ${k === 'news' ? 'hot' : ''}">${ADM_ICO[k]}<span>${l}</span>${k === 'news' && newsN ? `<i class="side-n">${newsN}</i>` : ''}</a>`).join('')}`).join('')}</nav>
      <div class="adm-main"><h2 class="adm-h">${title}</h2><div id="tab"></div></div>
    </div></div><div style="height:40px"></div>`;
  fns[tab](t, $('#tab'));
  const on = $('.side a.on'), sd = $('.side'); if (on && sd.scrollWidth > sd.clientWidth) sd.scrollLeft = on.offsetLeft - sd.clientWidth / 2 + on.offsetWidth / 2;
}
// уменьшает фото до 1600px по длинной стороне и сжимает в JPEG — быстро грузится даже с телефона
function shrinkImage(file, max = 1600, q = 0.82) {
  return new Promise((ok, no) => {
    if (!/^image\//.test(file.type)) return no(new Error('Это не картинка. Выберите фото в формате JPG, PNG или WEBP.'));
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); c.toBlob(b => b ? ok(b) : no(new Error('Не удалось обработать фото.')), 'image/jpeg', q);
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('Не удалось открыть фото. Попробуйте другой файл (JPG или PNG).')); };
    img.src = url;
  });
}
function photoBox(t) {
  return `<div class="box"><h3>Фото турнира</h3>
    <p class="muted" style="font-size:14px;margin-top:-4px">Афиша или фото зала — будет видно в карточке турнира и на его странице. Лучше горизонтальное.</p>
    <div class="photo-edit">${t.photo ? `<img src="${esc(t.photo)}" alt="">` : `<div class="photo-empty">Фото пока нет</div>`}</div>
    <div class="row" style="margin-top:12px">
      <label class="btn btn-sm ${t.photo ? '' : 'btn-red'}" style="margin:0;cursor:pointer">${t.photo ? 'Заменить фото' : '+ Загрузить фото'}<input type="file" id="phFile" accept="image/*" hidden></label>
      ${t.photo ? '<button type="button" class="btn btn-sm btn-ghost" id="phDel">Убрать фото</button>' : ''}<span id="phMsg" class="muted" style="font-size:14px"></span></div></div>`;
}
function bindPhoto(t, redraw) {
  const msg = s => { if ($('#phMsg')) $('#phMsg').textContent = s; };
  $('#phFile').onchange = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    msg('Загружаю…'); $('#phFile').closest('label').classList.add('dis');
    try {
      const blob = await shrinkImage(file);
      const old = t.photo, step = (n, p) => p.catch(e => { console.error('photo ' + n, e); throw new Error(`${errText(e)} (шаг: ${n}; ${e?.message || e})`); });
      const url = await step('хранилище', API.uploadPhoto(t, blob));
      t.photo = url;
      try { await step('турнир', API.saveMeta(t)); } catch (e) { t.photo = old; API.removePhoto(url).catch(() => { }); throw e; }
      if (old && old !== url) API.removePhoto(old).catch(() => { });
      redraw();
    } catch (err) { msg('Фото не загружено: ' + (err?.message || errText(err))); $('#phFile')?.closest('label').classList.remove('dis'); }
  };
  if ($('#phDel')) $('#phDel').onclick = () => {
    if (!confirm('Убрать фото турнира?')) return;
    const old = t.photo; t.photo = '';
    bg(async () => { await API.saveMeta(t); await API.removePhoto(old); }, t, 'Фото не удалено'); redraw();
  };
}
function admMain(t, el) {
  const f = (k, l, type = 'text', extra = '') => `<div><label>${l}</label><input name="${k}" type="${type}" value="${esc(t[k])}" ${extra}></div>`;
  el.innerHTML = `<form id="mf"><div class="box"><h3>Турнир</h3><div class="fgrid">
    ${f('name', 'Название')}${f('date', 'Дата', 'date')}
    <div><label>Страна</label><select name="country">${COUNTRIES.map(([k, v]) => `<option value="${k}" ${cCode(t) === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>${f('city', 'Город')}${f('place', 'Место проведения')}${f('deadline', 'Заявки до', 'date')}${f('fee', 'Стартовый взнос')}
    <div><label>Статус</label><select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${t.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
    ${f('mats', 'Количество татами (1–4)', 'number', 'min=1 max=4')}${f('duration', 'Время боя, сек', 'number', 'min=30 step=15')}${f('ext', 'Доп. время, сек', 'number', 'min=0 step=15')}
    </div><p class="muted" style="font-size:14px;margin:12px 0 0">Статус «Регистрация открыта» — тренеры могут подавать и отзывать заявки. В остальных статусах заявки закрыты.</p>
    <div style="margin-top:14px"><label>Описание / положение</label><textarea name="about">${esc(t.about)}</textarea></div></div>
    <div class="row"><button class="btn btn-red">Сохранить</button><span id="saved" class="muted"></span><span style="flex:1"></span><button type="button" class="btn btn-sm btn-ghost" id="del">Удалить турнир</button></div></form><div style="margin-top:22px">${photoBox(t)}</div>`;
  bindPhoto(t, () => pageAdmin(t, 'main'));
  $('#mf').onsubmit = async e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
    Object.assign(t, d, { mats: Math.min(4, Math.max(1, +d.mats || 1)), duration: +d.duration || 90, ext: +d.ext || 0 });
    t.categories.forEach(c => { if (!mats(t).includes(c.mat)) c.mat = 'A'; });
    bg(() => API.saveMeta(t), t); pageAdmin(t, 'main'); const sv = $('#saved'); if (sv) sv.innerHTML = '<b style="color:#17733a">Сохранено ✓</b>';
  };
  $('#del').onclick = async () => {
    if (!confirm(`Удалить турнир «${t.name}» со всеми заявками и сетками? Это нельзя отменить.`)) return;
    if (MODE === 'supa') Store.data.tournaments = Store.data.tournaments.filter(x => x.id !== t.id);
    bg(() => API.deleteT(t), null, 'Турнир не удалён'); location.hash = '#/admin';
  };
}
function admCats(t, el) {
  const draw = () => {
    const cs = sortCats(t.categories);
    el.innerHTML = `<div class="box"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h3 style="margin:0">Категории · ${cs.length}</h3>
      <div class="row"><button class="btn btn-sm" id="addc">+ Категория</button><button class="btn btn-sm" id="std">Стандартная сетка</button><button class="btn btn-sm" id="empty">Убрать пустые</button><button class="btn btn-sm btn-red" id="reassign">Распределить участников заново</button></div></div>
      <p class="muted" style="font-size:14px">Возраст — полных лет на день турнира. «Вес до» — включительно. Для открытой категории оставьте «Вес до» пустым и укажите «Свыше».</p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Название</th><th>Пол</th><th>Возраст от</th><th>до</th><th>Вес до</th><th>Свыше</th><th>Татами</th><th>Чел.</th><th></th></tr></thead><tbody>
      ${cs.map(c => `<tr data-id="${c.id}"><td style="min-width:220px">${esc(catName(c))}</td>
        <td><select data-f="g"><option value="M" ${c.g === 'M' ? 'selected' : ''}>М</option><option value="F" ${c.g === 'F' ? 'selected' : ''}>Ж</option></select></td>
        <td><input class="n" type="number" data-f="a1" value="${c.a1}"></td><td><input class="n" type="number" data-f="a2" value="${c.a2}"></td>
        <td><input class="n" type="number" step="0.5" data-f="w2" value="${c.w2 ?? ''}"></td><td><input class="n" type="number" step="0.5" data-f="w1" value="${c.w1 ?? ''}"></td>
        <td><select data-f="mat">${mats(t).map(m => `<option ${c.mat === m ? 'selected' : ''}>${m}</option>`).join('')}</select></td>
        <td>${catAth(t, c.id).length}</td><td><button class="x" title="Удалить">×</button></td></tr>`).join('')}
      </tbody></table></div></div>`;
    const save = () => bg(() => API.saveMeta(t), t);
    $$('tbody tr', el).forEach(tr => {
      const c = catById(t, tr.dataset.id);
      tr.onchange = async e => { const k = e.target.dataset.f, v = e.target.value; c[k] = k === 'g' || k === 'mat' ? v : v === '' ? null : +v; draw(); save(); };
      tr.querySelector('.x').onclick = async () => {
        if (catAth(t, c.id).length && !confirm('В категории есть участники. Удалить?')) return;
        t.categories = t.categories.filter(x => x !== c);
        const moved = catAth(t, c.id); moved.forEach(a => a.catId = null);
        const hadBr = !!t.brackets[c.id]; delete t.brackets[c.id];
        draw();
        bg(async () => { await API.saveMeta(t); await API.saveEntries(t, moved); if (hadBr) await API.saveAllBrackets(t); }, t);
      };
    });
    $('#addc').onclick = async () => { t.categories.push({ id: uid(), g: 'M', a1: 8, a2: 9, w1: null, w2: 30, mat: 'A' }); draw(); save(); };
    $('#std').onclick = async () => { if (!confirm('Добавить стандартную сетку категорий (дети, юноши, взрослые)? Существующие останутся.')) return; t.categories.push(...defaultCats()); draw(); save(); };
    $('#empty').onclick = async () => { t.categories = t.categories.filter(c => catAth(t, c.id).length); draw(); save(); };
    $('#reassign').onclick = async () => {
      const changed = t.athletes.filter(a => { const n = findCat(t, a); if (n !== a.catId) { a.catId = n; return true; } return false; });
      draw(); bg(() => API.saveEntries(t, changed), t); alert(`Готово. Изменено: ${changed.length}. Если жеребьёвка уже была — проведите её заново.`);
    };
  };
  draw();
}
function admPeople(t, el) {
  const cs = sortCats(t.categories);
  const draw = () => {
    const list = t.athletes.slice().sort((a, b) => (a.club || '').localeCompare(b.club || '') || a.name.localeCompare(b.name));
    const noCat = list.filter(a => !catById(t, a.catId)).length;
    el.innerHTML = `<div class="box"><div class="row" style="justify-content:space-between;margin-bottom:12px"><h3 style="margin:0">Участники · ${list.length}</h3>
      <div class="row"><a class="btn btn-sm" href="#/t/${t.id}/reg">+ Добавить участников</a><button class="btn btn-sm" id="csv">Скачать список (Excel)</button></div></div>
      ${noCat ? `<div class="note" style="margin-bottom:12px">Без категории: ${noCat}. Выберите категорию вручную или добавьте подходящую во вкладке «Категории».</div>` : ''}
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Ф.И.О.</th><th>Клуб</th><th>Пол</th><th>Лет</th><th>Вес</th><th>Кю</th><th>Категория</th><th></th></tr></thead><tbody>
      ${list.map(a => `<tr data-id="${a.id}" class="${catById(t, a.catId) ? '' : 'warn'}"><td>${esc(a.name)}<div class="muted" style="font-size:12px">${esc(a.coach || '')}</div></td><td>${esc(a.club)}</td><td>${a.gender === 'F' ? 'Ж' : 'М'}</td><td>${ageOf(t, a) ?? ''}</td>
        <td><input class="n" type="number" step="0.1" data-f="weight" value="${a.weight}"></td><td>${esc(a.kyu)}</td>
        <td><select data-f="catId" style="min-width:220px"><option value="">— нет —</option>${cs.map(c => `<option value="${c.id}" ${a.catId === c.id ? 'selected' : ''}>${esc(catName(c))}</option>`).join('')}</select></td>
        <td><button class="x" title="Удалить">×</button></td></tr>`).join('')}
      </tbody></table></div></div>`;
    $$('tbody tr', el).forEach(tr => {
      const a = athlete(t, tr.dataset.id);
      tr.onchange = async e => { if (e.target.dataset.f === 'weight') { a.weight = parseFloat(e.target.value); a.catId = findCat(t, a); } else a.catId = e.target.value || null; draw(); bg(() => API.saveEntries(t, [a]), t); };
      tr.querySelector('.x').onclick = async () => { if (!confirm(`Удалить ${a.name}?`)) return; t.athletes = t.athletes.filter(x => x !== a); draw(); bg(() => API.deleteEntry(t, a), t, 'Участник не удалён'); };
    });
    $('#csv').onclick = () => download(`Участники — ${t.name}.csv`, csv([['Ф.И.О.', 'Дата рождения', 'Лет', 'Пол', 'Вес', 'Кю', 'Клуб', 'Тренер', 'Категория'], ...list.map(a => [a.name, fmtDate(a.birth), ageOf(t, a), a.gender === 'F' ? 'Ж' : 'М', a.weight, a.kyu, a.club, a.coach, catById(t, a.catId) ? catName(catById(t, a.catId)) : ''])]), 'text/csv');
  };
  draw();
}
function admDraw(t, el) {
  const cs = sortCats(t.categories).filter(c => catAth(t, c.id).length);
  const has = Object.keys(t.brackets || {}).length;
  const played = Object.values(t.brackets || {}).some(br => br.rounds.flat().some(m => m.w && !m.bye));
  el.innerHTML = `<div class="box"><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">Жеребьёвка</h3><p class="muted" style="margin:6px 0 0;font-size:14px">${cs.length} категорий с участниками. Одноклубники разводятся по разным половинам сетки.${t.status === 'reg' ? ' <b class="red">Регистрация ещё открыта — тренеры могут менять заявки. Закройте её перед жеребьёвкой.</b> <button class="btn btn-xs" id="closeReg">Закрыть заявки</button>' : ''}</p></div>
    <div class="row"><button class="btn btn-red" id="drawAll">${has ? 'Провести жеребьёвку заново' : 'Провести жеребьёвку'}</button>${mats(t).length > 1 ? '<button class="btn btn-sm" id="balance">Распределить по татами поровну</button>' : ''}</div></div>
    ${mats(t).length > 1 ? `<div class="mat-load">${mats(t).map(m => { const n = matQueue(t, m).length, k = t.categories.filter(c => c.mat === m && catAth(t, c.id).length).length; return `<span><b>Татами ${m}</b> · ${k} ${plural(k, 'категория', 'категории', 'категорий')}${has ? `, ${n} ${plural(n, 'бой', 'боя', 'боёв')}` : ''}</span>`; }).join('')}</div>` : ''}</div>
    <p class="muted" style="font-size:14px">Нажмите на бой в сетке, чтобы вручную записать победителя или отменить результат.</p><div id="bt"></div>`;
  if ($('#balance')) $('#balance').onclick = () => { if (played && !confirm('Бои уже идут. Перенести категории на другие татами? Номера боёв изменятся.')) return; balanceMats(t); bg(() => API.saveMeta(t), t); admDraw(t, el); };
  if ($('#closeReg')) $('#closeReg').onclick = () => { t.status = 'live'; bg(() => API.saveMeta(t), t); pageAdmin(t, 'draw'); };
  $('#drawAll').onclick = async () => {
    if (played && !confirm('Уже есть проведённые бои. Новая жеребьёвка сотрёт все результаты. Продолжить?')) return;
    drawAll(t); admDraw(t, el); bg(() => API.saveAllBrackets(t), t, 'Сетки не сохранились');
  };
  tabBrackets(t, $('#bt'), true);
}
function adminMatch(t, c, r, k, done) {
  const m = t.brackets[c.id].rounds[r][k], A = athlete(t, m.a), B = athlete(t, m.b), md = $('#modal');
  md.innerHTML = `<div class="card"><h3>${esc(catName(c))}</h3><p class="muted">${roundName(r, t.brackets[c.id].rounds.length - 1)}</p>
    ${m.w ? `<p>Победитель: <b>${esc(athlete(t, m.w)?.name)}</b></p><div class="row"><button class="btn btn-sm" id="undo">Отменить результат</button><button class="btn btn-sm btn-ghost" id="cl">Закрыть</button></div>`
      : `<p>Кто победил?</p><div class="row"><button class="btn btn-red" id="wa">${esc(A?.name)}</button><button class="btn" id="wb">${esc(B?.name)}</button></div><div class="row" style="margin-top:12px"><button class="btn btn-sm btn-ghost" id="cl">Отмена</button></div>`}</div>`;
  md.hidden = false;
  const close = () => { md.hidden = true; md.innerHTML = ''; };
  md.onclick = e => { if (e.target === md) close(); };
  $('#cl').onclick = close;
  if (m.w) $('#undo').onclick = async () => { if (!undoResult(t.brackets[c.id], r, k)) alert('Сначала отмените результат следующего боя.'); else bg(() => API.saveBracket(t, c.id), t); close(); done(); };
  else {
    $('#wa').onclick = async () => { close(); await setResult(t, c.id, r, k, 'a', { aw: 0, bw: 0, how: 'manual' }); done(); };
    $('#wb').onclick = async () => { close(); await setResult(t, c.id, r, k, 'b', { aw: 0, bw: 0, how: 'manual' }); done(); };
  }
}
/* ---------- Ссылки татами: пульт судьи (секретный), табло, QR ---------- */
let qrLib = null;
function loadQR() {
  return qrLib ||= new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; sc.onload = () => ok(window.qrcode); sc.onerror = () => { qrLib = null; no(new Error('QR-код не загрузился, проверьте интернет')); }; document.head.appendChild(sc); });
}
async function qrSVG(text, cell = 6) { const qr = (await loadQR())(0, 'M'); qr.addData(text); qr.make(); return qr.createSvgTag({ cellSize: cell, margin: 2, scalable: true }); }
const siteBase = () => location.href.split('#')[0];
const newToken = () => [...crypto.getRandomValues(new Uint8Array(18))].map(b => (b % 36).toString(36)).join('');
const ICO_L = {
  copy: SI('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
  qr: SI('<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'),
  open: SI('<path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/>'),
};
function linkRow(kind, title, hint, url, extra = '') {
  return `<div class="lk lk-${kind}"><div class="lk-h"><b>${title}</b><span class="muted">${hint}</span></div>
    <div class="lk-row"><input readonly value="${esc(url)}" onclick="this.select()"><button class="btn btn-xs" data-cp="${esc(url)}" title="Скопировать">${ICO_L.copy}<span>Копировать</span></button>
    <button class="btn btn-xs" data-qr="${esc(url)}" data-tt="${esc(title)}" title="QR-код">${ICO_L.qr}<span>QR</span></button><a class="btn btn-xs" href="${esc(url)}" target="_blank" title="Открыть">${ICO_L.open}</a></div>${extra}</div>`;
}
function bindLinks(root, t) {
  $$('[data-cp]', root).forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.cp); } catch (_) { prompt('Скопируйте ссылку:', b.dataset.cp); return; }
    const sp = b.querySelector('span'), o = sp.textContent; sp.textContent = 'Скопировано ✓'; b.classList.add('ok'); setTimeout(() => { sp.textContent = o; b.classList.remove('ok'); }, 1600);
  });
  $$('[data-qr]', root).forEach(b => b.onclick = () => showQR(t, b.dataset.tt, b.dataset.qr));
}
async function showQR(t, title, url) {
  const md = $('#modal');
  md.innerHTML = `<div class="card qrbox"><div class="dset-h" style="padding:0 0 12px;border:0"><h3>${esc(title)}</h3><button class="x" id="qcl">×</button></div>
    <div class="qr" id="qr"><p class="muted">Загрузка…</p></div>
    <p class="muted" style="font-size:13px;text-align:center;margin:10px 0">Наведите камеру телефона на код — ссылка откроется сама.</p>
    <div class="row" style="justify-content:center"><a class="btn btn-sm" target="_blank" href="https://wa.me/?text=${encodeURIComponent(title + ' — ' + t.name + ':\n' + url)}">Отправить в WhatsApp</a>${navigator.share ? '<button class="btn btn-sm" id="qsh">Поделиться</button>' : ''}<button class="btn btn-sm btn-ghost" id="qpr">Распечатать</button></div></div>`;
  md.hidden = false;
  const close = () => { md.hidden = true; md.innerHTML = ''; md.onclick = null; };
  md.onclick = e => { if (e.target === md) close(); }; $('#qcl').onclick = close;
  if ($('#qsh')) $('#qsh').onclick = () => navigator.share({ title, text: title + ' — ' + t.name, url }).catch(() => { });
  let svg = ''; try { svg = await qrSVG(url); $('#qr').innerHTML = svg; } catch (e) { $('#qr').innerHTML = `<div class="note">${esc(e.message)}</div>`; }
  $('#qpr').onclick = () => { const w = window.open('', '_blank'); if (!w) return; w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Arial,sans-serif;text-align:center;padding:40px}svg{width:110mm;height:110mm}h1{font-size:34pt;margin:0 0 6px}p{color:#555;font-size:14pt}</style></head><body><p>${esc(t.name)}</p><h1>${esc(title)}</h1>${svg}<p>Наведите камеру телефона на QR-код</p><script>onload=()=>print()<\/script></body></html>`); w.document.close(); };
}
async function matCards(t, el, mode) {
  el.innerHTML = `<p class="muted">Загрузка ссылок…</p>`;
  let toks = {}, noSql = false;
  try {
    toks = await API.matTokens(t.id);
    for (const m of mats(t)) if (!toks[m]) { toks[m] = newToken(); await API.setMatToken(t.id, m, toks[m]); }
  } catch (e) { noSql = true; }
  const base = siteBase();
  const draw = () => {
    el.innerHTML = (noSql ? `<div class="note" style="margin-bottom:14px">Секретные ссылки пульта ещё не включены: запустите в Supabase файл <b>turnir-обновление-пульт.sql</b>. Пока пульт открывается только под вашим аккаунтом организатора.</div>` : '')
      + `<div class="mats">${mats(t).map(m => {
        const q = matQueue(t, m), left = q.filter(x => !x.m.w).length, st = Live.get(t.id, m), ncat = t.categories.filter(c => c.mat === m && catAth(t, c.id).length).length;
        const now = st && st.aka ? `<span class="mlive"><i></i>Сейчас бой ${esc(st.num || '')}: <b class="red">${esc(st.aka.name)}</b> — <b>${esc(st.shiro.name)}</b>${st.winner ? ' · завершён' : ''}</span>` : `<span class="muted">Сейчас боя нет</span>`;
        const judge = noSql ? `${base}#/judge/${t.id}/${m}` : `${base}#/judge/${t.id}/${m}/${toks[m]}`;
        return `<div class="mat-card"><div class="mat-h"><div class="mat-l">${m}</div><div><h3>Татами ${m}</h3><div class="muted" style="font-size:13px">${ncat} ${plural(ncat, 'категория', 'категории', 'категорий')} · осталось ${left} из ${q.length} боёв</div></div></div>
          <div class="mat-now">${now}</div>
          ${mode !== 'screen' ? linkRow('judge', `Пульт судьи · татами ${m}`, noSql ? 'нужен вход организатора' : '🔒 только для судьи этого татами, без входа в аккаунт', judge, noSql ? '' : `<button class="linkbtn lk-new" data-new="${m}">Выдать новую ссылку (старая перестанет работать)</button>`) : ''}
          ${linkRow('tablo', `Табло татами ${m}`, 'для зрителей — на телевизор у татами', `${base}#/tablo/${t.id}/${m}`)}</div>`;
      }).join('')}</div>`;
    bindLinks(el, t);
    $$('[data-new]', el).forEach(b => b.onclick = async () => {
      if (!confirm(`Выдать новую ссылку для татами ${b.dataset.new}? Старая ссылка и старый QR-код перестанут работать.`)) return;
      const tok = newToken();
      try { await API.setMatToken(t.id, b.dataset.new, tok); toks[b.dataset.new] = tok; draw(); } catch (e) { alert(errText(e)); }
    });
  };
  draw();
  PAGE.onExt = k => { if (k === 'live' && el.isConnected) draw(); };
  livePoll(t.id, 4000);
}
function howTo(open) {
  return `<details class="howto" ${open ? 'open' : ''}><summary>Как это работает? (простыми словами)</summary><ol>
    <li><b>Пульт судьи</b> — у каждого татами своя ссылка. Отправьте её секретарю татами в WhatsApp или дайте отсканировать QR-код. Он открывает её на телефоне, планшете или ноутбуке — <b>без регистрации и пароля</b> — и ведёт бои: время, ваза-ари, чуй, победа. Ссылка работает только для своего татами.</li>
    <li><b>Табло татами</b> — большой счёт для зрителей. Откройте ссылку на телевизоре или ноутбуке у татами и нажмите <b>F</b> (полный экран). Всё, что нажимает судья, сразу видно на табло.</li>
    <li><b>Общее табло турнира</b> — все татами на одном экране + бегущая строка с объявлениями. Для большого экрана у входа в зал.</li>
    <li>Если ссылка пульта попала не тому человеку — нажмите «Выдать новую ссылку», и старая перестанет работать.</li></ol></details>`;
}
function admMats(t, el) {
  el.innerHTML = howTo(true) + `<div id="mc"></div><p class="muted" style="margin-top:18px;font-size:14px">Какие категории на каком татами — меняется во вкладке «Категории» (столбец «Татами»).</p>`;
  matCards(t, $('#mc'), 'mats');
}
/* ---------- Протокол боёв ---------- */
const HOW_TXT = { waza: 'ваза-ари авасэтэ иппон', ippon: 'иппон', hantei: 'решение судей', shikkaku: 'дисквалификация соперника', manual: 'вручную' };
function protocolRows(t) {
  return mats(t).flatMap(mt => matQueue(t, mt).map(q => {
    const A = athlete(t, q.m.a), B = athlete(t, q.m.b), W = q.m.w && athlete(t, q.m.w), s = q.m.s || {};
    return { ...q, mat: mt, A, B, W, side: q.m.w ? (q.m.w === q.m.a ? 'a' : 'b') : null, s,
      score: q.m.w && s.how !== 'manual' ? `${s.aw ?? 0} : ${s.bw ?? 0}` : '', chui: q.m.w && (s.ac || s.bc) ? `${s.ac || 0} : ${s.bc || 0}` : '',
      how: q.m.w ? (HOW_TXT[s.how] || '') : '' };
  }));
}
function admProtocol(t, el) {
  const all = protocolRows(t);
  let f = { mat: '', st: '', q: '' };
  const draw = () => {
    const q = f.q.trim().toLowerCase();
    const list = all.filter(x => (!f.mat || x.mat === f.mat) && (!f.st || (f.st === 'done' ? x.m.w : !x.m.w))
      && (!q || [x.A?.name, x.B?.name, x.A?.club, x.B?.club, catName(x.c), x.num].join(' ').toLowerCase().includes(q)));
    const done = all.filter(x => x.m.w).length;
    $('#plist').innerHTML = list.length ? `<div class="tbl-wrap"><table class="tbl proto"><thead><tr><th>№</th><th>Категория · круг</th><th>АКА</th><th>ШИРО</th><th>Счёт</th><th>Чуй</th><th>Победа</th><th></th></tr></thead><tbody>
      ${list.map(x => `<tr data-mid="${x.m.id}" class="${x.m.w ? '' : 'wait'}"><td><b>${x.num}</b></td><td>${esc(catName(x.c))}<div class="muted" style="font-size:12px">${roundName(x.r, x.last)}</div></td>
        <td class="${x.side === 'a' ? 'win' : ''}">${x.A ? esc(x.A.name) + `<div class="muted" style="font-size:12px">${esc(x.A.club || '')}</div>` : '<span class="muted">ожидает</span>'}</td>
        <td class="${x.side === 'b' ? 'win' : ''}">${x.B ? esc(x.B.name) + `<div class="muted" style="font-size:12px">${esc(x.B.club || '')}</div>` : '<span class="muted">ожидает</span>'}</td>
        <td>${x.score}</td><td>${x.chui}</td><td>${x.W ? `<b>${x.side === 'a' ? 'АКА' : 'ШИРО'}</b><div class="muted" style="font-size:12px">${esc(x.how)}</div>` : '<span class="muted">не проведён</span>'}</td>
        <td>${x.m.a && x.m.b ? '<button class="btn btn-xs">Изменить</button>' : ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Ничего не найдено.</p>';
    $('#pcount').textContent = `Проведено ${done} из ${all.length}`;
    $$('#plist tr[data-mid] .btn').forEach(b => b.onclick = () => {
      const x = all.find(y => y.m.id === b.closest('tr').dataset.mid);
      adminMatch(t, x.c, x.r, x.k, () => admProtocol(t, el));
    });
  };
  if (!all.length) { el.innerHTML = `<div class="card"><p class="muted" style="margin:0">Боёв пока нет — сначала проведите жеребьёвку.</p><a class="btn btn-red btn-sm" style="margin-top:12px" href="#/admin/${t.id}/draw">К жеребьёвке</a></div>`; return; }
  el.innerHTML = `<div class="box"><div class="row" style="justify-content:space-between">
      <div class="row pfil"><input id="pq" placeholder="Поиск: фамилия, клуб, номер боя" style="min-width:240px">
        <select id="pmat"><option value="">Все татами</option>${mats(t).map(m => `<option value="${m}">Татами ${m}</option>`).join('')}</select>
        <select id="pst"><option value="">Все бои</option><option value="done">Проведённые</option><option value="wait">Не проведённые</option></select></div>
      <div class="row"><span class="muted" id="pcount"></span><button class="btn btn-sm" id="pxls">Скачать (Excel)</button><button class="btn btn-sm" id="pprint">Печать</button></div></div>
    <div id="plist" style="margin-top:14px"></div></div>`;
  $('#pq').oninput = e => { f.q = e.target.value; draw(); };
  $('#pmat').onchange = e => { f.mat = e.target.value; draw(); };
  $('#pst').onchange = e => { f.st = e.target.value; draw(); };
  $('#pxls').onclick = () => download(`Протокол боёв — ${t.name}.csv`, csv([['№', 'Татами', 'Категория', 'Круг', 'АКА', 'Клуб АКА', 'ШИРО', 'Клуб ШИРО', 'Победитель', 'Как', 'Ваза-ари', 'Чуй'],
    ...all.map(x => [x.num, x.mat, catName(x.c), roundName(x.r, x.last), x.A?.name || '', x.A?.club || '', x.B?.name || '', x.B?.club || '', x.W?.name || '', x.how, x.score, x.chui])]), 'text/csv');
  $('#pprint').onclick = () => {
    const w = window.open('', '_blank');
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Протокол боёв — ${esc(t.name)}</title><style>body{font:12px Arial,sans-serif;margin:24px}h2{margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:12px}td,th{border:1px solid #999;padding:4px 6px;text-align:left;vertical-align:top}th{background:#eee}.w{font-weight:bold}</style></head><body>
      <h2>Протокол боёв</h2><div>${esc(t.name)} · ${fmtDate(t.date)} · ${esc(t.city)}</div>
      <table><tr><th>№</th><th>Категория</th><th>Круг</th><th>АКА</th><th>ШИРО</th><th>Победитель</th><th>Как</th><th>Счёт</th><th>Чуй</th></tr>
      ${all.map(x => `<tr><td>${x.num}</td><td>${esc(catName(x.c))}</td><td>${roundName(x.r, x.last)}</td><td class="${x.side === 'a' ? 'w' : ''}">${esc(x.A?.name || '')}</td><td class="${x.side === 'b' ? 'w' : ''}">${esc(x.B?.name || '')}</td><td>${esc(x.W?.name || '')}</td><td>${esc(x.how)}</td><td>${x.score}</td><td>${x.chui}</td></tr>`).join('')}</table>
      <p style="margin-top:28px">Главный судья: ____________________ &nbsp;&nbsp;&nbsp; Главный секретарь: ____________________</p>
      <script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  };
  draw();
}

/* ---------- Табло турнира (все татами на одном экране) ---------- */
function admScreen(t, el) {
  const url = siteBase() + `#/screen/${t.id}`;
  el.innerHTML = `<div class="box screen-promo"><div>
      <h3>Общее табло турнира</h3>
      <p class="muted">Все татами на одном экране: кто сейчас дерётся, счёт и время, следующие бои, объявления бегущей строкой. Откройте на телевизоре или проекторе у входа в зал и нажмите <b>F</b> для полного экрана. Обновляется само.</p>
      ${linkRow('screen', 'Общее табло турнира', 'одна ссылка на весь турнир', url)}</div>
      <div class="screen-mini">${mats(t).map(m => `<div><b>${m}</b></div>`).join('')}</div></div>
    ${howTo(false)}
    <h3 class="sub" style="margin-top:22px">Ссылки для каждого татами</h3><div id="mc"></div>`;
  bindLinks(el, t);
  matCards(t, $('#mc'), 'all');
}
function pageScreen(t) {
  document.body.classList.add('tablo'); document.title = `Табло · ${t.name}`;
  const n = Math.min(4, mats(t).length);
  let newsKey = null;
  app.innerHTML = `<div class="scr"><div class="scr-top"><div class="scr-brand"><svg class="mark" style="--jj-b:#fff"><use href="#jj"/></svg><b>${esc(t.name)}</b></div><span>${fmtDate(t.date)} · ${esc(t.city)}</span><span id="clock"></span></div>
    <div class="scr-grid n${n}" id="sgrid"></div><div id="snews"></div></div><a class="btn btn-xs tb-exit" href="#/t/${t.id}/live">✕</a>`;
  function draw() {
    const nt = Store.t(t.id) || t, news = (Live.get(t.id, 'NEWS')?.items || []);
    $('#sgrid').innerHTML = `${mats(nt).map(m => {
        const st = Live.get(t.id, m), q = matQueue(nt, m).filter(x => x.m.a && x.m.b && !x.m.w && x.m.id !== st?.mid).slice(0, 3);
        return `<div class="scr-mat"><div class="scr-mh"><span>ТАТАМИ <b>${m}</b></span>${st ? `<span class="scr-live">● ${esc(st.num || '')}</span>` : ''}</div>
          ${st ? `<div class="scr-cat">${esc(st.cat)} · <b>${esc(st.round)}</b></div>
            <div class="scr-f aka ${st.winner === 'a' ? 'won' : ''}"><div><div class="nm">${esc(st.aka.name)}</div><div class="cl">${esc(st.aka.club || '')}${st.ac ? ` · <b>чуй ${st.ac}</b>` : ''}</div></div><div class="sc">${st.aw}</div></div>
            <div class="scr-f shiro ${st.winner === 'b' ? 'won' : ''}"><div><div class="nm">${esc(st.shiro.name)}</div><div class="cl">${esc(st.shiro.club || '')}${st.bc ? ` · <b>чуй ${st.bc}</b>` : ''}</div></div><div class="sc">${st.bw}</div></div>
            <div class="scr-time" data-mat="${m}">${st.winner ? `ПОБЕДА ${st.winner === 'a' ? 'АКА' : 'ШИРО'}` : fmtT(tRem(st.timer))}</div>`
          : `<div class="scr-idle">${matDone(nt, m) ? 'Все бои проведены ✓' : 'Ожидание боя'}</div>`}
          <div class="scr-next"><div class="lbl">Следующие</div>${q.map(x => `<div><b>${x.num}</b> ${esc(athlete(nt, x.m.a)?.name)} — ${esc(athlete(nt, x.m.b)?.name)}</div>`).join('') || '<div class="muted">—</div>'}</div></div>`;
      }).join('')}`;
    // бегущую строку перерисовываем только когда меняются объявления — иначе она бы дёргалась
    const nk = JSON.stringify(news.map(x => [x.text, x.imp]));
    if (nk !== newsKey) {
      newsKey = nk;
      $('#snews').innerHTML = news.length ? `<div class="scr-news"><span class="lbl">ОБЪЯВЛЕНИЯ</span><div class="tick"><div class="tick-in">${news.map(x => `<span class="${x.imp ? 'imp' : ''}">${esc(x.text)}</span>`).join('')}</div></div></div>` : '';
      const ti = $('.tick-in'); if (ti) ti.style.animationDuration = Math.max(18, ti.textContent.length / 7) + 's';
    }
  }
  draw(); PAGE.onExt = draw;
  livePoll(t.id, 1500); Live.poll(t.id).then(ch => ch && draw());
  if (MODE === 'supa') timers.push(setInterval(async () => { if (await Store.refreshT(t.id).catch(() => null)) draw(); }, 20000));
  timers.push(setInterval(() => {
    $$('.scr-time[data-mat]').forEach(e => { const st = Live.get(t.id, e.dataset.mat); if (st && !st.winner) { const r = tRem(st.timer); e.textContent = fmtT(r); e.classList.toggle('low', r <= 10000); } });
    const c = $('#clock'); if (c) c.textContent = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }, 250));
  document.onkeydown = e => { if (e.key === 'f' || e.key === 'F') document.documentElement.requestFullscreen?.(); };
}

/* ---------- Дипломы ---------- */
const DIP_DEF = { design: 'red', orient: 'land', title: 'ДИПЛОМ', award: 'награждается', judge: '', secretary: '', showClub: true, showCoach: true, showCat: true, showSig: true, showTitle: true, bg: '', printBg: true, top: 34, color: '#1a1a1a', printed: {} };
const DIP_DESIGNS = [['red', 'Классика', 'красная рамка'], ['gold', 'Золото', 'золотая рамка, кремовый фон'], ['modern', 'Модерн', 'тёмная полоса с местом'], ['custom', 'Свой бланк', 'загрузите картинку бланка']];
const MEDAL = { 1: '#d4a531', 2: '#a7adb5', 3: '#b9824f' }, ROMAN = { 1: 'I', 2: 'II', 3: 'III' };
const Dipl = {
  get(t) {
    const live = Live.get(t.id, 'DIPL');
    let old = {}; try { old = JSON.parse(localStorage.getItem('dipl:' + t.id) || '{}'); } catch (e) { }
    if (old.style && !old.design) old.design = old.style;
    const c = Object.assign({}, DIP_DEF, old, live || {}); c.printed = { ...(c.printed || {}) }; delete c.ts; return c;
  },
  set(t, c) { const v = JSON.parse(JSON.stringify(c)); Live.set(t.id, 'DIPL', v); try { localStorage.setItem('dipl:' + t.id, JSON.stringify({ ...v, bg: v.bg && v.bg.startsWith('data:') ? '' : v.bg })); } catch (e) { } },
};
function dipWinners(t) {
  return sortCats(t.categories).filter(c => podium(t.brackets?.[c.id])).flatMap(c => {
    const p = podium(t.brackets[c.id]);
    return [[p.gold, 1], [p.silver, 2], ...p.bronze.map(b => [b, 3])].filter(([id]) => athlete(t, id)).map(([id, n]) => ({ a: athlete(t, id), n, c, key: id + ':' + c.id }));
  });
}
function dipCSS(cfg) {
  const land = cfg.orient !== 'port', W = land ? 297 : 210, H = land ? 210 : 297, k = land ? 1 : .82;
  const col = { red: '#c8202b', gold: '#b08a3e', modern: '#c8202b' }[cfg.design] || '#c8202b';
  return `@page{size:A4 ${land ? 'landscape' : 'portrait'};margin:0}*{box-sizing:border-box}html,body{margin:0}body{font-family:Inter,Arial,sans-serif;color:#1a1a1a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .p{width:${W}mm;height:${H}mm;page-break-after:always;position:relative;overflow:hidden;background:#fff}
  .medal{width:${16 * k}mm;height:${16 * k}mm;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;color:#fff;font-size:${15 * k}pt;font-weight:900;box-shadow:inset 0 0 0 1.2mm rgba(255,255,255,.35)}
  .org{font-size:${12 * k}pt;letter-spacing:.2em;text-transform:uppercase;color:#777;font-weight:600}
  h1{font-family:'Playfair Display',Georgia,serif;font-size:${60 * k}pt;letter-spacing:.12em;margin:5mm 0 2mm;color:${col};line-height:1}
  .place{display:inline-flex;align-items:center;gap:5mm;font-size:${21 * k}pt;font-weight:800;margin:3mm 0 6mm}
  .aw{font-size:${13 * k}pt;color:#666;font-style:italic}.nm{font-size:${34 * k}pt;font-weight:900;margin:3mm 0 2mm;line-height:1.1}.cl{font-size:${13 * k}pt;color:#555}
  .cat{font-size:${14 * k}pt;margin-top:5mm}
  .sig{position:absolute;bottom:16mm;left:24mm;right:24mm;display:flex;justify-content:space-between;gap:10mm;font-size:${10.5 * k}pt;color:#444}
  .ln{display:inline-block;width:${land ? 42 : 30}mm;border-bottom:.3mm solid #444;margin:0 3mm}
  .dt{position:absolute;top:15mm;right:24mm;font-size:${10.5 * k}pt;color:#888}
  .f{position:absolute;inset:11mm;border:2.4mm solid ${col};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:14mm 20mm 26mm}
  .f::before{content:'';position:absolute;inset:2.4mm;border:.5mm solid ${col}}
  .d-gold{background:#fffaf0}.d-gold .f{border-width:1mm;border-style:double;border-width:3mm}
  .d-gold .f::after{content:'';position:absolute;inset:6mm;border:.3mm solid ${col};opacity:.6}
  .d-gold .crn{position:absolute;width:16mm;height:16mm;border:1mm solid ${col}}
  .d-gold .crn.a{top:4mm;left:4mm;border-right:0;border-bottom:0}.d-gold .crn.b{top:4mm;right:4mm;border-left:0;border-bottom:0}.d-gold .crn.c{bottom:4mm;left:4mm;border-right:0;border-top:0}.d-gold .crn.d{bottom:4mm;right:4mm;border-left:0;border-top:0}
  .d-modern{display:flex;${land ? '' : 'flex-direction:column;'}}
  .d-modern aside{background:#111113;color:#fff;${land ? 'width:78mm;height:100%;' : 'height:70mm;width:100%;'}display:flex;${land ? 'flex-direction:column;' : ''}align-items:center;justify-content:center;gap:6mm;position:relative}
  .d-modern aside::after{content:'';position:absolute;${land ? 'right:0;top:0;bottom:0;width:2.5mm' : 'left:0;right:0;bottom:0;height:2.5mm'};background:${col}}
  .d-modern .big{font:900 ${land ? 90 : 64}pt Inter,sans-serif;line-height:.9}.d-modern .bl{letter-spacing:.3em;font-weight:700;font-size:13pt;color:#bbb}
  .d-modern aside svg{width:${land ? 24 : 18}mm;height:${land ? 24 : 18}mm}
  .d-modern main{flex:1;position:relative;display:flex;flex-direction:column;justify-content:center;padding:16mm 22mm 30mm}
  .d-modern h1{color:#111113;font-family:Inter,sans-serif;font-weight:900;letter-spacing:.06em}
  .d-modern .sig{left:22mm;right:22mm}.d-modern .dt{right:22mm}
  .d-custom{background-size:100% 100%;background-repeat:no-repeat}
  .d-custom .tx{position:absolute;left:12%;right:12%;text-align:center;color:${cfg.color}}
  .d-custom .tx .aw,.d-custom .tx .cl,.d-custom .tx .cat{color:inherit;opacity:.85}
  .d-custom .sig{color:${cfg.color}}
  @media print{.d-custom.nobg{background:none!important}}`;
}
const JJ_SVG = (a = '#c8202b', b = '#fff') => `<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-width="9"><path d="M44 6 V38 A12 12 0 0 1 32 50" stroke="${a}"/><path d="M20 58 V26 A12 12 0 0 1 32 14" stroke="${b}"/></svg>`;
function dipPage(t, x, cfg) {
  const sig = cfg.showSig ? `<div class="sig"><div>Главный судья<span class="ln"></span>${esc(cfg.judge)}</div><div>Главный секретарь<span class="ln"></span>${esc(cfg.secretary)}</div></div>` : '';
  const cl = [cfg.showClub && x.a.club ? esc(x.a.club) : '', cfg.showCoach && x.a.coach ? 'тренер ' + esc(x.a.coach) : ''].filter(Boolean).join(' · ');
  const body = (title = true) => `${title && cfg.showTitle ? `<h1>${esc(cfg.title)}</h1>` : ''}
    <div class="place"><span class="medal" style="background:${MEDAL[x.n]}">${x.n}</span>${ROMAN[x.n]} МЕСТО</div>
    <div class="aw">${esc(cfg.award)}</div><div class="nm">${esc(x.a.name)}</div>${cl ? `<div class="cl">${cl}</div>` : ''}
    ${cfg.showCat ? `<div class="cat">в категории <b>${esc(catName(x.c))}</b></div>` : ''}`;
  const dt = `<div class="dt">${fmtDate(t.date)}${t.city ? ' · ' + esc(t.city) : ''}</div>`;
  if (cfg.design === 'custom') return `<div class="p d-custom ${cfg.printBg ? '' : 'nobg'}" style="${cfg.bg ? `background-image:url('${esc(cfg.bg)}')` : ''}"><div class="tx" style="top:${cfg.top}%">${body()}</div>${sig}</div>`;
  if (cfg.design === 'modern') return `<div class="p d-modern"><aside>${JJ_SVG()}<div class="big">${x.n}</div><div class="bl">МЕСТО</div></aside><main>${dt}<div class="org">${esc(t.name)}</div>${body()}${sig}</main></div>`;
  return `<div class="p d-${cfg.design === 'gold' ? 'gold' : 'red'}">${cfg.design === 'gold' ? '<i class="crn a"></i><i class="crn b"></i><i class="crn c"></i><i class="crn d"></i>' : ''}<div class="f">${dt}<div class="org">${esc(t.name)}</div>${body()}${sig}</div></div>`;
}
function dipDoc(t, list, cfg, print) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Дипломы — ${esc(t.name)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet">
  <style>${dipCSS(cfg)}${print ? '' : 'body{overflow:hidden}.p{page-break-after:auto}'}</style></head><body>${list.map(x => dipPage(t, x, cfg)).join('')}
  ${print ? `<script>document.fonts.ready.then(()=>setTimeout(()=>window.print(),400))<\/script>` : ''}</body></html>`;
}
function printDiplomas(t, list, cfg) {
  const w = window.open('', '_blank');
  if (!w) { alert('Браузер заблокировал окно печати. Разрешите всплывающие окна для этого сайта и нажмите ещё раз.'); return false; }
  w.document.write(dipDoc(t, list, cfg, true)); w.document.close(); return true;
}
function admDiplomas(t, el) {
  let cfg = Dipl.get(t);
  const all = dipWinners(t);
  const S = PAGE.dipl ||= { place: 0, notPrinted: false, q: '' };
  if (!all.length) {
    el.innerHTML = `<div class="dhead"><div><h3>Сертификаты и дипломы</h3><p class="muted">Победители и призёры турнира</p></div><button class="btn" id="dset">${SI('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>')} Настроить бланк</button></div>
      <div class="card dempty"><div class="dempty-i">🏅</div><h3>Пока нет призёров</h3><p class="muted">Дипломы появятся здесь, когда в категориях пройдут финалы. А бланк можно настроить уже сейчас.</p></div>`;
    $('#dset').onclick = () => dipSettings(t, () => admDiplomas(t, el));
    return;
  }
  const isPr = x => !!cfg.printed[x.key];
  const filtered = () => { const q = S.q.trim().toLowerCase(); return all.filter(x => (!S.place || x.n === S.place) && (!S.notPrinted || !isPr(x)) && (!q || [x.a.name, x.a.club, catName(x.c)].join(' ').toLowerCase().includes(q))); };
  const cnt = n => all.filter(x => x.n === n).length;
  const GEAR = SI('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>');
  const PRN = SI('<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>');
  el.innerHTML = `<div class="dhead"><div><h3>Сертификаты и дипломы</h3><p class="muted">Победители и призёры турнира · ${all.length}</p></div>
      <div class="row"><button class="btn" id="dset">${GEAR} Настроить бланк</button><button class="btn btn-red" id="dprint">${PRN} <span></span></button></div></div>
    <div class="dfil"><div class="dseg">${[[0, 'Все', all.length], [1, '1 место', cnt(1)], [2, '2 место', cnt(2)], [3, '3 место', cnt(3)]].map(([n, l, c]) => `<button data-n="${n}" class="${S.place === n ? 'on' : ''}">${n ? `<i class="mdot" style="background:${MEDAL[n]}">${n}</i>` : ''}${l}<small>${c}</small></button>`).join('')}</div>
      <label class="dchk"><input type="checkbox" id="dnp" ${S.notPrinted ? 'checked' : ''}> Только ненапечатанные</label>
      <div class="ppl-search dsearch">${SI('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>')}<input id="dq" placeholder="Поиск по имени или клубу" value="${esc(S.q)}"></div></div>
    <div id="dl"></div>`;
  const mark = (list, on = true) => { list.forEach(x => on ? cfg.printed[x.key] = Date.now() : delete cfg.printed[x.key]); Dipl.set(t, cfg); };
  const draw = () => {
    const list = filtered(), pb = $('#dprint');
    pb.querySelector('span').textContent = `Печать ${S.place || S.notPrinted || S.q ? 'выбранных' : 'всех'} (${list.length})`; pb.disabled = !list.length;
    const prc = all.filter(isPr).length;
    let html = '', last = null;
    list.forEach(x => {
      if (x.c !== last) { last = x.c; html += `${html ? '</div>' : ''}<div class="dgrp"><div class="dgrp-h">${esc(catName(x.c))}</div>`; }
      const pr = cfg.printed[x.key];
      html += `<div class="dp ${pr ? 'done' : ''}" data-k="${x.key}"><span class="medal" style="background:${MEDAL[x.n]}">${x.n}</span>
        <div class="dp-b"><b>${esc(x.a.name)}</b><span class="muted">${esc(x.a.club || '')}${x.a.coach ? ' · ' + esc(x.a.coach) : ''}</span></div>
        <div class="dp-r">${pr ? `<button class="dp-st ok" data-a="unmark" title="Снять отметку">✓ Напечатан</button>` : `<span class="dp-st">Не напечатан</span>`}
        <button class="btn btn-xs" data-a="pv">Просмотр</button><button class="btn btn-xs" data-a="print">${PRN} Печать</button></div></div>`;
    });
    $('#dl').innerHTML = list.length ? html + '</div>' + `<p class="muted dfoot">Напечатано ${prc} из ${all.length}${prc ? ' · <button class="linkbtn" id="dreset">сбросить все отметки</button>' : ''}</p>`
      : `<div class="card dempty"><p class="muted" style="margin:0">${S.notPrinted ? 'Все дипломы уже напечатаны 🎉' : 'Ничего не найдено.'}</p></div>`;
    if ($('#dreset')) $('#dreset').onclick = () => { if (confirm('Снять отметки «напечатан» со всех дипломов?')) { cfg.printed = {}; Dipl.set(t, cfg); draw(); } };
  };
  $$('.dseg button', el).forEach(b => b.onclick = () => { S.place = +b.dataset.n; $$('.dseg button', el).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  $('#dnp').onchange = e => { S.notPrinted = e.target.checked; draw(); };
  $('#dq').oninput = e => { S.q = e.target.value; draw(); };
  $('#dset').onclick = () => dipSettings(t, () => { cfg = Dipl.get(t); draw(); });
  $('#dprint').onclick = () => { const list = filtered(); if (list.length && printDiplomas(t, list, cfg)) { mark(list); draw(); } };
  $('#dl').onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const x = all.find(y => y.key === b.closest('.dp').dataset.k);
    if (b.dataset.a === 'print') { if (printDiplomas(t, [x], cfg)) { mark([x]); draw(); } }
    if (b.dataset.a === 'unmark') { mark([x], false); draw(); }
    if (b.dataset.a === 'pv') dipSettings(t, () => { cfg = Dipl.get(t); draw(); }, x);
  };
  draw();
  Live.poll(t.id).then(() => { const c2 = Dipl.get(t); if (JSON.stringify(c2) !== JSON.stringify(cfg)) { cfg = c2; draw(); } });
}
// окно «Настроить бланк» с живым предпросмотром
function dipSettings(t, done, sample) {
  const cfg = Dipl.get(t), md = $('#modal');
  const ex = sample || dipWinners(t)[0] || { n: 1, a: { name: 'Иванов Арман', club: 'Ippon Dojo', coach: 'Ахметов Б.' }, c: t.categories[0] || { g: 'M', a1: 8, a2: 9, w2: 30 } };
  const chk = (k, l) => `<label class="chk"><input type="checkbox" data-k="${k}" ${cfg[k] ? 'checked' : ''}> ${l}</label>`;
  md.innerHTML = `<div class="card dset"><div class="dset-h"><h3>Настройка бланка диплома</h3><button class="x" id="dcl" title="Закрыть">×</button></div>
    <div class="dset-b"><div class="dset-f">
      <label>Шаблон</label><div class="dtpl">${DIP_DESIGNS.map(([v, n, d]) => `<button type="button" data-d="${v}" class="${cfg.design === v ? 'on' : ''}"><span class="dtpl-i dtpl-${v}"></span><b>${n}</b><small>${d}</small></button>`).join('')}</div>
      <div id="dcust" ${cfg.design === 'custom' ? '' : 'hidden'} class="dcust">
        <div class="row"><label class="btn btn-sm" style="margin:0">${cfg.bg ? 'Заменить бланк' : '↑ Загрузить бланк (JPG / PNG)'}<input type="file" id="dbg" accept="image/*" hidden></label>${cfg.bg ? '<button type="button" class="btn btn-sm btn-ghost" id="dbgx">Убрать</button>' : ''}</div>
        <p class="muted" style="font-size:13px;margin:8px 0">Сфотографируйте или отсканируйте пустой бланк диплома и загрузите. Имя, место и категория напечатаются поверх.</p>
        <label>Положение текста по высоте: <b id="dtopv">${cfg.top}%</b></label><input type="range" min="5" max="75" data-k="top" value="${cfg.top}">
        <div class="fgrid" style="margin-top:10px;grid-template-columns:1fr 1fr"><div><label>Цвет текста</label><input type="color" data-k="color" value="${cfg.color}" style="height:42px;padding:4px"></div>
        <div style="align-self:end">${chk('printBg', 'Печатать фон бланка')}</div></div>
        <p class="muted" style="font-size:12px;margin:4px 0 0">Снимите «Печатать фон», если печатаете на уже готовых типографских бланках — тогда выйдет только текст.</p>
      </div>
      <label>Ориентация</label><div class="dseg sm"><button type="button" data-o="land" class="${cfg.orient !== 'port' ? 'on' : ''}">Альбомная</button><button type="button" data-o="port" class="${cfg.orient === 'port' ? 'on' : ''}">Книжная</button></div>
      <div class="fgrid" style="grid-template-columns:1fr 1fr;margin-top:12px">
        <div><label>Заголовок</label><input data-k="title" value="${esc(cfg.title)}" list="dtitles"><datalist id="dtitles"><option>ДИПЛОМ<option>ГРАМОТА<option>СЕРТИФИКАТ</datalist></div>
        <div><label>Строка перед именем</label><input data-k="award" value="${esc(cfg.award)}"></div>
        <div><label>Главный судья</label><input data-k="judge" value="${esc(cfg.judge)}" placeholder="Иванов И.И."></div>
        <div><label>Главный секретарь</label><input data-k="secretary" value="${esc(cfg.secretary)}" placeholder="Петрова А.А."></div>
      </div>
      <label style="margin-top:12px">Что показывать</label><div class="dchks">${chk('showTitle', 'Заголовок')}${chk('showClub', 'Клуб')}${chk('showCoach', 'Тренер')}${chk('showCat', 'Категория')}${chk('showSig', 'Подписи')}</div>
      <div id="dsmsg"></div>
    </div>
    <div class="dset-p"><div class="dpv" id="dpv"><iframe id="dpf" title="Предпросмотр"></iframe></div><p class="muted" style="font-size:12px;text-align:center;margin:8px 0 0">Предпросмотр: ${esc(ex.a.name)}, ${ex.n} место</p></div></div>
    <div class="dset-foot"><button class="btn btn-ghost" id="dtest">${sample ? 'Печать этого диплома' : 'Пробная печать'}</button><button class="btn btn-red" id="dok">Готово</button></div></div>`;
  md.hidden = false;
  const close = () => { md.hidden = true; md.innerHTML = ''; md.onclick = null; done && done(); };
  md.onclick = e => { if (e.target === md) close(); };
  $('#dcl').onclick = $('#dok').onclick = close;
  const pv = () => {
    const land = cfg.orient !== 'port', W = land ? 1123 : 794, H = land ? 794 : 1123, box = $('#dpv'), f = $('#dpf');
    const k = Math.min(box.clientWidth / W, 520 / H);
    Object.assign(f.style, { width: W + 'px', height: H + 'px', transform: `scale(${k})` }); box.style.height = H * k + 'px'; box.style.width = W * k + 'px';
    f.srcdoc = dipDoc(t, [ex], { ...cfg, printBg: true }, false);
  };
  let tm; const save = () => { clearTimeout(tm); tm = setTimeout(() => Dipl.set(t, cfg), 400); pv(); };
  $$('[data-k]', md).forEach(i => i.oninput = i.onchange = () => {
    cfg[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.type === 'range' ? +i.value : i.value;
    if (i.dataset.k === 'top') $('#dtopv').textContent = i.value + '%'; save();
  });
  $$('.dtpl button', md).forEach(b => b.onclick = () => { cfg.design = b.dataset.d; $$('.dtpl button', md).forEach(x => x.classList.toggle('on', x === b)); $('#dcust').hidden = cfg.design !== 'custom'; save(); });
  $$('[data-o]', md).forEach(b => b.onclick = () => { cfg.orient = b.dataset.o; $$('[data-o]', md).forEach(x => x.classList.toggle('on', x === b)); save(); });
  $('#dbg').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    $('#dsmsg').innerHTML = `<p class="muted">Загружаю бланк…</p>`;
    try { const blob = await shrinkImage(file, 2200, .86); cfg.bg = await API.uploadPhoto(t, blob); clearTimeout(tm); Dipl.set(t, cfg); dipSettings(t, done, sample); }
    catch (err) { $('#dsmsg').innerHTML = `<div class="note">Бланк не загружен: ${esc(errText(err))}</div>`; }
  };
  if ($('#dbgx')) $('#dbgx').onclick = () => { const old = cfg.bg; cfg.bg = ''; Dipl.set(t, cfg); API.removePhoto(old).catch(() => { }); dipSettings(t, done, sample); };
  $('#dtest').onclick = () => { clearTimeout(tm); Dipl.set(t, cfg); printDiplomas(t, [ex], cfg); };
  requestAnimationFrame(pv);
}
/* ---------- Объявления ---------- */
const News = {
  get: tid => Live.get(tid, 'NEWS')?.items || [],
  set(tid, items) { Live.set(tid, 'NEWS', { items }); },
};
function admNews(t, el) {
  const draw = () => {
    const items = News.get(t.id);
    el.innerHTML = `<div class="box"><h3>Новое объявление</h3>
      <textarea id="ntext" placeholder="Например: Взвешивание с 8:00 до 9:30. Начало боёв в 10:00." style="min-height:90px"></textarea>
      <div class="row" style="margin-top:10px;justify-content:space-between"><label class="chk"><input type="checkbox" id="nimp"> Важное (выделить красным)</label>
      <button class="btn btn-red" id="nadd">Опубликовать</button></div>
      <p class="muted" style="font-size:14px;margin:10px 0 0">Объявления видны всем на странице турнира и бегущей строкой на табло турнира. Появляются сразу.</p></div>
      <div class="box"><h3>Опубликовано · ${items.length}</h3>${items.length ? `<div class="nlist">${items.map(x => `<div class="nitem ${x.imp ? 'imp' : ''}" data-id="${x.id}">
        <div><div class="ntext">${esc(x.text)}</div><div class="muted" style="font-size:12px">${new Date(x.at).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}${x.imp ? ' · важное' : ''}</div></div>
        <div class="row"><button class="btn btn-xs" data-a="imp">${x.imp ? 'Обычное' : 'Важное'}</button><button class="btn btn-xs btn-ghost" data-a="del">Удалить</button></div></div>`).join('')}</div>` : '<p class="muted" style="margin:0">Пока нет объявлений.</p>'}</div>`;
    $('#nadd').onclick = () => {
      const text = $('#ntext').value.trim(); if (!text) return $('#ntext').focus();
      News.set(t.id, [{ id: uid(), text, imp: $('#nimp').checked, at: Date.now() }, ...News.get(t.id)]); draw(); refreshSide();
    };
    $$('.nitem [data-a]', el).forEach(b => b.onclick = () => {
      const id = b.closest('.nitem').dataset.id, a = b.dataset.a;
      if (a === 'del' && !confirm('Удалить объявление?')) return;
      News.set(t.id, a === 'del' ? News.get(t.id).filter(x => x.id !== id) : News.get(t.id).map(x => x.id === id ? { ...x, imp: !x.imp } : x)); draw(); refreshSide();
    });
  };
  const refreshSide = () => { const a = $('.side a.hot'); if (!a) return; const n = News.get(t.id).length; a.querySelector('.side-n')?.remove(); if (n) a.insertAdjacentHTML('beforeend', `<i class="side-n">${n}</i>`); };
  draw(); Live.poll(t.id).then(ch => { if (ch) { draw(); refreshSide(); } });
}
function newsHTML(t) {
  const items = News.get(t.id); if (!items.length) return '';
  return `<div class="tnews">${items.slice(0, 5).map(x => `<div class="tn-item ${x.imp ? 'imp' : ''}">${ADM_ICO.news}<div><div>${esc(x.text)}</div><div class="muted" style="font-size:12px">${new Date(x.at).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</div></div></div>`).join('')}</div>`;
}

/* ============================================================
   Пульт судьи
   ============================================================ */
async function pageJudge(t0, mat) {
  let t = t0, pending = null;
  await Live.poll(t.id);
  let st = Live.get(t.id, mat);
  const save = () => Live.set(t.id, mat, st);
  const ready = () => matQueue(t, mat).filter(x => x.m.a && x.m.b && !x.m.w);
  const load = q => {
    const A = athlete(t, q.m.a) || { name: '?' }, B = athlete(t, q.m.b) || { name: '?' };
    st = { mid: q.m.id, cid: q.c.id, r: q.r, k: q.k, num: q.num, cat: catName(q.c), round: roundName(q.r, q.last), aka: { name: A.name, club: A.club }, shiro: { name: B.name, club: B.club }, aw: 0, bw: 0, ac: 0, bc: 0, timer: { rem: t.duration * 1000, run: false, at: 0 }, winner: null, how: null };
    pending = null; save(); draw();
  };
  const stop = () => { if (st.timer.run) { st.timer = { rem: tRem(st.timer), run: false, at: 0 }; } };
  const decide = (side, how) => { stop(); pending = { side, how }; st.winner = side; st.how = how; save(); draw(); };
  const act = {
    toggle() { if (!st || st.winner) return; st.timer = st.timer.run ? { rem: tRem(st.timer), run: false, at: 0 } : { rem: st.timer.rem || t.duration * 1000, run: true, at: Date.now() }; save(); draw(); },
    reset() { st.timer = { rem: t.duration * 1000, run: false, at: 0 }; save(); draw(); },
    ext() { st.timer = { rem: t.ext * 1000, run: false, at: 0 }; st.round = st.round.replace(/ · доп\..*/, '') + ' · доп. время'; save(); draw(); },
    w(s, d) { const k = s + 'w'; st[k] = Math.max(0, st[k] + d); save(); if (st[k] >= 2) decide(s, 'waza'); else draw(); },
    ippon(s) { decide(s, 'ippon'); },
    c(s, d) { const k = s + 'c'; st[k] = Math.min(4, Math.max(0, st[k] + d)); save(); if (st[k] >= 4) decide(s === 'a' ? 'b' : 'a', 'shikkaku'); else draw(); },
    win(s) { decide(s, 'hantei'); },
    cancel() { pending = null; st.winner = null; st.how = null; save(); draw(); },
    async commit() {
      const br = t.brackets?.[st.cid]; const m = br?.rounds[st.r]?.[st.k];
      if (!m || m.id !== st.mid) { alert('Этот бой больше не найден в сетке (возможно, была новая жеребьёвка).'); return; }
      const side = pending?.side || st.winner;
      if (!m.w) await setResult(t, st.cid, st.r, st.k, side, { aw: st.aw, bw: st.bw, ac: st.ac, bc: st.bc, how: pending?.how || st.how });
      pending = null; save(); draw();
    },
    next() { const q = ready()[0]; if (q) load(q); else { st = null; save(); draw(); } },
  };
  const HOW = { waza: 'ваза-ари авасэтэ иппон', ippon: 'иппон', hantei: 'решение судей', shikkaku: 'дисквалификация соперника', manual: '' };
  function draw() {
    document.title = `Пульт · татами ${mat}`;
    const q = ready(), m = st && t.brackets?.[st.cid]?.rounds[st.r]?.[st.k], committed = st && m && m.w;
    const side = (s, tag) => { const p = s === 'a' ? st.aka : st.shiro; return `<div class="jside ${s === 'a' ? 'aka' : 'shiro'}"><div class="tag">${tag}</div><div><div class="who">${esc(p.name)}</div><div class="club">${esc(p.club)}</div></div>
      <div class="jscore">${st[s + 'w']}</div><div class="jcnt"><span>Ваза-ари: ${st[s + 'w']}</span><span>Чуй: ${st[s + 'c']}</span></div>
      <div class="jbtns"><button data-a="w" data-s="${s}" data-d="1">+ Ваза-ари</button><button data-a="w" data-s="${s}" data-d="-1">− Ваза-ари</button>
      <button data-a="c" data-s="${s}" data-d="1">+ Чуй</button><button data-a="c" data-s="${s}" data-d="-1">− Чуй</button>
      <button data-a="ippon" data-s="${s}">ИППОН</button><button data-a="win" data-s="${s}">Хантей</button></div></div>`; };
    app.innerHTML = `<div class="wrap"><div class="judge"><div>
      <div class="jtop"><div>${JUDGE ? `<span class="muted">${esc(t.name)}</span>` : `<a class="muted" href="#/admin/${t.id}/mats">← ${esc(t.name)}</a>`}<h2 style="font-size:26px;margin:4px 0 0">Пульт судьи · Татами ${mat}</h2></div>
        <div class="row">${JUDGE ? '' : mats(t).map(x => `<a class="btn btn-xs ${x === mat ? 'btn-red' : ''}" href="#/judge/${t.id}/${x}">${x}</a>`).join('')}<a class="btn btn-sm" href="#/tablo/${t.id}/${mat}" target="_blank">Открыть табло ↗</a></div></div>
      ${st ? `<div class="muted" style="margin-bottom:10px"><b class="ink">${esc(st.num)}</b> · ${esc(st.cat)} · ${esc(st.round)}</div>
      <div class="jboard">${side('a', 'АКА')}
        <div class="jmid"><div class="jtime" id="jt">${fmtT(tRem(st.timer))}</div>
          <button class="btn ${st.timer.run ? '' : 'btn-red'}" data-a="toggle" ${st.winner ? 'disabled' : ''}>${st.timer.run ? '❚❚ Стоп' : '▶ Старт'}</button>
          <button class="btn btn-sm" data-a="reset">Сброс времени</button><button class="btn btn-sm" data-a="ext">Доп. время ${fmtT(t.ext * 1000)}</button>
          <span class="muted" style="font-size:12px;text-align:center">Пробел — старт/стоп</span></div>
        ${side('b', 'ШИРО')}</div>
      ${st.winner ? `<div class="res-bar"><div><b style="font-size:20px">Победа ${st.winner === 'a' ? 'АКА' : 'ШИРО'}: ${esc((st.winner === 'a' ? st.aka : st.shiro).name)}</b><div class="muted">${HOW[st.how] || ''}</div></div>
        <div class="row">${committed ? `<span class="badge reg">Записано в сетку</span><button class="btn btn-red" data-a="next">Следующий бой →</button>` : `<button class="btn btn-ghost" data-a="cancel">Отменить</button><button class="btn btn-red" data-a="commit">Записать результат</button>`}</div></div>` : ''}`
      : `<div class="card" style="text-align:center;padding:48px"><h3>Нет текущего боя</h3><p class="muted">${q.length ? 'Выберите бой в очереди или начните следующий.' : (Object.keys(t.brackets || {}).length ? 'Все бои на этом татами проведены.' : 'Сначала проведите жеребьёвку.')}</p>${q.length ? `<button class="btn btn-red" data-a="next">Начать бой ${q[0].num} →</button>` : ''}</div>`}
      </div>
      <div><h3>Очередь · ${q.length}</h3><div class="queue">${q.map(x => `<div class="qi ${st && st.mid === x.m.id ? 'cur' : ''}" data-mid="${x.m.id}"><b>${x.num}</b>${esc(catName(x.c))} · ${roundName(x.r, x.last)}<span class="vs"><span class="red">${esc(athlete(t, x.m.a)?.name)}</span> — ${esc(athlete(t, x.m.b)?.name)}</span></div>`).join('') || '<p class="muted">Пусто</p>'}</div></div>
    </div></div>`;
    $$('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a, s = b.dataset.s, d = +b.dataset.d; act[a](s, d); });
    $$('.qi[data-mid]').forEach(el => el.onclick = () => { if (st && !st.winner && (st.aw || st.bw || st.timer.rem < t.duration * 1000) && !confirm('Текущий бой не завершён. Переключиться?')) return; load(q.find(x => x.m.id === el.dataset.mid)); });
  }
  document.onkeydown = e => { if (e.code === 'Space' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); act.toggle(); } };
  timers.push(setInterval(() => {
    if (!st) return; const r = tRem(st.timer), el = $('#jt');
    if (el) { el.textContent = fmtT(r); el.classList.toggle('low', r <= 10000); }
    if (st.timer.run && r <= 0) { st.timer = { rem: 0, run: false, at: 0 }; save(); beep(); draw(); }
  }, 200));
  if (MODE === 'local') PAGE.onExt = k => { if (k === 'db') { t = Store.t(t.id) || t; draw(); } };
  draw();
}

/* ============================================================
   Табло зала
   ============================================================ */
function pageTablo(t, mat) {
  document.body.classList.add('tablo'); document.title = `Табло · татами ${mat}`;
  let lastRem = 0;
  const pen = n => `<span class="tb-pen">ЧУЙ ${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function draw() {
    const nt = Store.t(t.id) || t, st = Live.get(t.id, mat);
    if (!st) {
      const q = matQueue(nt, mat).filter(x => x.m.a && x.m.b && !x.m.w).slice(0, 3);
      app.innerHTML = `<div class="tb"><div class="tb-top"><span>ТАТАМИ <b>${mat}</b></span><span>${esc(nt.name)}</span></div>
        <div class="tb-wait"><h1>ТАТАМИ ${mat}</h1>${q.length ? `<div>Следующие бои:</div>${q.map(x => `<div><b style="color:#fff">${x.num}</b> · ${esc(athlete(nt, x.m.a)?.name)} — ${esc(athlete(nt, x.m.b)?.name)}</div>`).join('')}` : `<div>${matDone(nt, mat) ? 'Все бои на этом татами проведены ✓' : 'Ожидание боя'}</div>`}</div></div><a class="btn btn-xs tb-exit" href="#/t/${t.id}/live">✕</a>`;
      return;
    }
    const sd = (s, tag) => { const p = s === 'a' ? st.aka : st.shiro; return `<div class="tb-side ${s === 'a' ? 'aka' : 'shiro'}"><div><div class="tb-tag">${tag}</div><div class="tb-name">${esc(p.name)}</div><div class="tb-club">${esc(p.club)}</div></div><div class="tb-score">${st[s + 'w']}</div>${pen(st[s + 'c'])}</div>`; };
    app.innerHTML = `<div class="tb"><div class="tb-top"><span>ТАТАМИ <b>${mat}</b> · ${esc(st.num)}</span><span>${esc(st.cat)}</span><span><b>${esc(st.round)}</b></span></div>
      <div class="tb-main">${sd('a', 'АКА')}${sd('b', 'ШИРО')}<div class="tb-time" id="tbt">${fmtT(tRem(st.timer))}</div>
      ${st.winner ? `<div class="tb-win"><span>ПОБЕДА ${st.winner === 'a' ? 'АКА' : 'ШИРО'}</span></div>` : ''}</div></div><a class="btn btn-xs tb-exit" href="#/t/${t.id}/live">✕</a>`;
  }
  draw(); PAGE.onExt = draw;
  livePoll(t.id, 1000); Live.poll(t.id).then(ch => ch && draw());
  if (MODE === 'supa') timers.push(setInterval(async () => { if (!Live.get(t.id, mat) && await Store.refreshT(t.id).catch(() => null)) draw(); }, 20000));
  timers.push(setInterval(() => {
    const st = Live.get(t.id, mat), el = $('#tbt'); if (!st || !el) return;
    const r = tRem(st.timer); el.textContent = fmtT(r); el.classList.toggle('low', r <= 10000);
    if (lastRem > 0 && r <= 0) beep();
    lastRem = r;
  }, 200));
  document.onkeydown = e => { if (e.key === 'f' || e.key === 'F') document.documentElement.requestFullscreen?.(); };
}

/* ============================================================ */
$('#ftr-wa').href = `https://wa.me/${SITE.whatsapp}`;
(async () => {
  // вход и список турниров грузятся одновременно
  await Promise.all([
    API.me().then(m => ME = m).catch(() => ME = null),
    Store.ensure().catch(() => { }),
  ]);
  if (sb) sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { ME = null; renderNav(); } });
  route();
})();
