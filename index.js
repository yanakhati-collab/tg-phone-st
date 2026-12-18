/* Telegram Phone for SillyTavern — только Telegram: чаты, группы, каналы, несколько сообщений подряд */
(() => {
'use strict';
const MOD = 'tg_phone';
const VERSION = '1.5.0';
const DEF = { enabled: true, showFab: true, frame: true, theme: 'night', wallpaper: '', autoDelay: 5, minMsgs: 1, maxMsgs: 4,
  typing: true, ctxMode: 'quiet', inject: true, injectN: 8, lang: '', style: '', offset: 0, scope: 'chat', fabX: -1, fabY: -1, profile: '', autoImg: false, imgStyle: '', stickers: [], myName: '', myAvatar: '', cAcc: '', cOut: '', cIn: '', fs: 15.5, rad: 18, wallpreset: '', wallDim: 0, rpToPhone: 'tag', visionProfile: '', autoDescribe: true, imgFolder: '', imgProfile: '', imgAspect: '', imgSource: '', imgKeyOk: false, reactMode: 'rare', imgFrame: 'auto' };

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ctx = () => SillyTavern.getContext();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clip = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? f[2] : b > 1 && b < 5 ? f[1] : b === 1 ? f[0] : f[2]; };

/* ---------- icons ---------- */
const sv = (p, vb = '0 0 24 24') => `<svg viewBox="${vb}">${p}</svg>`;
const st = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  plane: sv('<path fill="currentColor" d="M2.5 11.2 21 3.5c.9-.4 1.7.3 1.5 1.2l-3 14.5c-.2 1-1.3 1.3-2 .7l-4.4-3.3-2.3 2.2c-.5.5-1.3.3-1.5-.4l-1-3.5-4.1-1.4c-.8-.3-.8-1.4-.2-1.5z"/>'),
  back: sv(`<path d="M15 5l-7 7 7 7" ${st} stroke-width="2.4"/>`),
  send: sv('<circle cx="16" cy="16" r="16" fill="currentColor"/><path d="M16 23V9m-6 6 6-6 6 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 32 32'),
  spark: sv(`<path d="M11 3l1.9 5.6L18.5 10.5l-5.6 1.9L11 18l-1.9-5.6L3.5 10.5l5.6-1.9z" ${st}/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" ${st} stroke-width="1.6"/>`),
  clip: sv(`<path d="M21 11.5l-8.6 8.6a5 5 0 0 1-7.1-7.1l8.9-8.9a3.3 3.3 0 0 1 4.7 4.7l-8.9 8.9a1.7 1.7 0 0 1-2.4-2.4l8.2-8.2" ${st}/>`),
  smile: sv(`<circle cx="12" cy="12" r="9.5" ${st}/><path d="M8 14.5c1 1.4 2.4 2 4 2s3-.6 4-2" ${st}/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="15" cy="10" r="1" fill="currentColor"/>`),
  dots: sv('<circle cx="12" cy="5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="19" r="1.8" fill="currentColor"/>'),
  check: sv(`<path d="M1.5 6l3.5 3.5L11.5 2" ${st} stroke-width="1.8"/>`, '0 0 16 12'),
  dcheck: sv(`<path d="M1 6l3.5 3.5L11 2M7 8.8l.7.7L14.5 2" ${st} stroke-width="1.7"/>`, '0 0 16 12'),
  compose: sv(`<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z" ${st}/><path d="M13.5 6.5l4 4" ${st}/>`),
  search: sv(`<circle cx="11" cy="11" r="6.5" ${st}/><path d="M16 16l4.5 4.5" ${st}/>`),
  close: sv(`<path d="M6 6l12 12M18 6L6 18" ${st} stroke-width="2.2"/>`),
  bookmark: sv('<path fill="#fff" d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"/>'),
  chats: sv(`<path d="M4 5h16v11H11l-4.5 4v-4H4z" ${st}/>`),
  contacts: sv(`<circle cx="12" cy="8" r="3.6" ${st}/><path d="M5 20c.6-3.6 3.3-5.6 7-5.6s6.4 2 7 5.6" ${st}/>`),
  gear: sv(`<circle cx="12" cy="12" r="3" ${st}/><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" ${st}/>`),
  eye: sv(`<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" ${st}/><circle cx="12" cy="12" r="2.8" ${st}/>`),
  plug: sv(`<path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3" ${st}/>`),
  play: sv('<path fill="currentColor" d="M8 5.5v13l11-6.5z"/>'),
};

/* ---------- settings & data ---------- */
function S() {
  const es = ctx().extensionSettings;
  const s = (es[MOD] = es[MOD] || {});
  for (const k in DEF) if (!(k in s)) s[k] = Array.isArray(DEF[k]) ? [] : DEF[k];
  return s;
}
const saveS = () => ctx().saveSettingsDebounced();
function holder() {
  const c = ctx();
  const cid = c.getCurrentChatId ? c.getCurrentChatId() : c.chatId;
  if (S().scope === 'chat' && cid && c.chatMetadata) return { obj: c.chatMetadata, key: MOD, chat: true, cid };
  return { obj: S(), key: 'data', chat: false, cid: 'global' };
}
const curKey = () => { const h = holder(); return h.cid + '|' + h.chat; };
function D() {
  const h = holder();
  return h.obj[h.key] || (h.obj[h.key] = { contacts: {}, threads: {}, unread: {}, init: false });
}
let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    const c = ctx();
    if (holder().chat) { (c.saveMetadata || c.saveMetadataDebounced)?.call(c); } else c.saveSettingsDebounced();
    refreshInject();
  }, 500);
}
const now = () => Date.now() + (S().offset || 0);
const tm = ts => new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
function dayLabel(ts) {
  const d = new Date(ts), n = new Date(now());
  if (d.toDateString() === n.toDateString()) return 'Сегодня';
  const y = new Date(n); y.setDate(n.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'Вчера';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}
const userName = () => (S().myName || '').trim() || ctx().name1 || 'User';

function addCharContact(d, ch) {
  if (Object.values(d.contacts).some(x => x.charAvatar === ch.avatar)) return;
  const id = uid();
  d.contacts[id] = { id, type: 'dm', name: ch.name, bio: '', status: 'в сети', charAvatar: ch.avatar, created: now(),
    avatar: '/thumbnail?type=avatar&file=' + encodeURIComponent(ch.avatar) };
  d.threads[id] = [];
}
function ensureInit() {
  const d = D();
  if (d.init) return d;
  d.init = true;
  const c = ctx();
  d.contacts.saved = { id: 'saved', type: 'saved', name: 'Избранное', created: 0 };
  d.threads.saved = d.threads.saved || [];
  try {
    if (c.groupId) {
      const g = (c.groups || []).find(x => x.id === c.groupId);
      (g?.members || []).forEach(av => { const ch = c.characters.find(x => x.avatar === av); if (ch) addCharContact(d, ch); });
    } else if (c.characterId !== undefined && c.characters?.[c.characterId]) addCharContact(d, c.characters[c.characterId]);
  } catch (e) { console.warn('[tgp] init', e); }
  return d;
}

/* ---------- state ---------- */
const UI = { open: false, tab: 'chats', chat: null, replyTo: null, editing: null, search: '', voice: {} };
const typing = {}, busy = {}, timers = {}, pending = {}, descP = {};
let SHEET = [], SID = 0, FILECB = null, TMP = {}, SHEET_CANCEL = null;

/* ---------- prompts ---------- */
function cardOf(ct) {
  const ch = ct.charAvatar ? ctx().characters.find(x => x.avatar === ct.charAvatar) : null;
  return ch ? [ch.description, ch.personality, ch.scenario].filter(Boolean).join('\n') : '';
}
function curCharAvatar() { const c = ctx(); return c.characters?.[c.characterId]?.avatar; }
function whoText(ct) {
  const parts = [ct.bio];
  if (ct.charAvatar && (S().ctxMode === 'raw' || ct.charAvatar !== curCharAvatar())) parts.push(cardOf(ct));
  return parts.filter(Boolean).join('\n');
}
function fmt(m, d, chName) {
  const who = m.from === 'u' ? userName() : m.from === 'ch' ? chName : (d.contacts[m.from]?.name || '?');
  let b;
  switch (m.t) {
    case 'sticker': b = m.url ? `[sticker "${m.text}"${m.desc ? ': ' + clip(m.desc, 300) : ''}]` : `[sticker ${m.text}]`; break;
    case 'photo': b = `[photo: ${m.desc || 'image'}]${m.text ? ' ' + m.text : ''}`; break;
    case 'voice': b = `[voice message: "${m.text}"]`; break;
    default: b = m.text;
  }
  if (m.reply) b = `(reply to "${clip(m.reply.text, 50)}") ` + b;
  const rx = Object.keys(m.rx || {}); if (rx.length) b += ` [reactions: ${rx.join(' ')}]`;
  if (m.mine) b += ` [${userName()} reacted with ${m.mine} to this message]`;
  return `[${tm(m.ts)}] ${who}: ${b}`;
}
function rpContext() {
  const c = ctx(), ch = c.characters?.[c.characterId];
  const persona = c.powerUserSettings?.persona_description || '';
  const tail = (c.chat || []).slice(-6).map(m => `${m.name}: ${clip(m.mes, 400)}`).join('\n');
  return `[Roleplay background]\nCharacter card: ${ch ? ch.name + '\n' + [ch.description, ch.personality, ch.scenario].filter(Boolean).join('\n') : '(none)'}\nUser persona (${userName()}): ${persona}\nRecent roleplay:\n${tail}\n\n`;
}
function styleRules(un) {
  const s = S();
  return [
    `Every message is a short chat message: usually under 200 characters, at most 2-3 sentences. NEVER write a long roleplay post, scene description, inner thoughts or narration here; if there is a lot to say, split it into several short messages.`,
    `React to emoji, stickers and reactions from ${un} according to their meaning and the character's attitude (a 👎, 🖕 or 😡 can offend or irritate, ❤️ or 😘 can please or embarrass, 😂 can amuse); do not ignore them.`,
    'Plain chat text only: no narration, no *actions*, no quotation marks around messages, no timestamps.',
    'Texting style that fits the character; short lines are fine. Do not repeat earlier messages.',
    ...(S().stickers.length ? [`Custom meme stickers you may send with [sticker: exact name] (use sparingly, only when it fits): ${S().stickers.slice(0, 40).map(x => x.desc ? `"${x.name}" (${clip(x.desc, 140)})` : `"${x.name}"`).join('; ')}.`] : []),
    `Optional tags, each in its own line or at the end of a line: [sticker: emoji], [photo: description of the image], [voice: spoken words], [reply] at the line start to quote ${un}'s last message.`,
    ...(s.reactMode === 'off' ? [] : [`Reactions: [react: emoji] puts a reaction on ${un}'s last message instead of (or besides) words. It is RARE — ${{ rare: 'roughly once in five replies or less', some: 'about once in three replies', often: 'now and then' }[s.reactMode || 'rare']}; most replies must have NO reaction. Use it only when a reaction says more than words and this character would really do it. Never react if ${un} has sent nothing new since your last message.`]),
    s.lang.trim() ? `Write in: ${s.lang.trim()}.` : 'Write in the same language as the roleplay.',
    s.style.trim()
  ].filter(Boolean).map((r, i) => `${i + 3}. ${r}`).join('\n');
}
function buildReplyPrompt(ct, d) {
  const s = S(), un = userName();
  const hist = (d.threads[ct.id] || []).slice(-40).map(m => fmt(m, d, ct.name)).join('\n') || '(empty chat)';
  const lim = `${Math.min(s.minMsgs, s.maxMsgs)}-${Math.max(s.minMsgs, s.maxMsgs)}`;
  let p;
  if (ct.type === 'group') {
    const mem = ct.members.map(id => d.contacts[id]).filter(Boolean);
    p = `[OOC — Telegram simulation. Do not continue the roleplay scene. Write the messages that members of the Telegram group chat "${ct.name}" send right now.]\n` +
      `Members (use these exact names):\n${mem.map(x => `- ${x.name}${whoText(x) ? ': ' + clip(whoText(x), 600) : ''}`).join('\n')}\n` +
      `${un} is also in the group. Time in the story: ${tm(now())}.\nChat so far (oldest first):\n${hist}\n\nRules:\n` +
      `1. Output ${lim} messages in total, each on its own line, in the format "Name: text". Not every member has to speak.\n2. Members react to ${un}'s latest messages and to each other.\n${styleRules(un)}`;
  } else {
    p = `[OOC — Telegram simulation. Do not continue the roleplay scene. Write the messages that ${ct.name} sends to ${un} in a Telegram chat on their phones.]\n` +
      `${whoText(ct) ? `About ${ct.name}: ${whoText(ct)}\n` : ''}Time in the story: ${tm(now())}.\nTelegram chat with ${ct.name} (oldest first):\n${hist}\n\nRules:\n` +
      `1. Output only what ${ct.name} types right now: ${lim} separate messages, one per line, no "Name:" prefix.\n2. Answer everything ${un} wrote since ${ct.name}'s last message, taken as a whole.\n${styleRules(un)}`;
  }
  return p;
}
function buildPostPrompt(ct, d, topic) {
  const author = ct.owner && ct.owner !== 'u' ? (d.contacts[ct.owner]?.name || ct.name) : userName();
  const prev = (d.threads[ct.id] || []).slice(-6).map(m => `- ${clip(m.text, 200)}`).join('\n') || '(no posts yet)';
  const s = S();
  return `[OOC — Telegram simulation. Do not continue the roleplay scene.]\nWrite ONE new post for the Telegram channel "${ct.name}"${ct.desc ? ` (about: ${ct.desc})` : ''}. Channel author: ${author}${ct.owner && ct.owner !== 'u' ? ` (${clip(whoText(d.contacts[ct.owner] || {}), 500)})` : ''}.\n` +
    `${topic ? `Topic/idea: ${topic}` : 'Choose a topic that fits the current moment of the story.'}\nPrevious posts:\n${prev}\n\nRules:\n1. Output only the post text, in the channel's voice; emoji and hashtags are fine. No preface.\n2. If the post has a picture, start with a first line [photo: description of the image].\n3. ${s.lang.trim() ? 'Write in: ' + s.lang.trim() : 'Write in the same language as the roleplay.'}${s.style.trim() ? '\n4. ' + s.style.trim() : ''}`;
}
async function describeImage(dataUrl, short) {
  const c = ctx(), s = S();
  const q = short ? 'This image will be saved as a chat sticker or meme. Reply in exactly two lines. Line 1: a short title (2-6 words) to pick it by name. Line 2: a description in 1-3 sentences: what is shown, ALL text on it quoted exactly, and what the meme means or when people send it. Factual; do not guess who real people are. No other text.'
    : 'This image was sent in a chat. Describe it precisely, so that someone who cannot see it understands it fully. Cover: what is shown (people, characters, animals, objects; their appearance, clothing, pose, facial expression), the setting and the style (photo, drawing, anime, screenshot, meme template), colors and mood, and ALL text on the image, quoted exactly. If it is a meme or a joke, add one sentence on what it means. 3-6 sentences, factual; do not guess who real people are. Output only the description.';
  const pid = s.visionProfile || s.profile, prof = pid ? profiles().find(p => p.id === pid) : null;
  let out;
  if (prof) {
    const R = c.ConnectionManagerRequestService; if (!R) throw new Error('В этой версии ST нет API профилей подключения');
    const r = await R.sendRequest(prof.id, [{ role: 'user', content: [{ type: 'text', text: q }, { type: 'image_url', image_url: { url: dataUrl } }] }], short ? 300 : 500);
    out = typeof r === 'string' ? r : r?.content;
  } else {
    const f = c.generateQuietPrompt;
    out = f.length >= 2 ? await f(q, false, false, dataUrl) : await f({ quietPrompt: q, quietImage: dataUrl });
  }
  out = String(out || '').replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  if (!out) throw new Error('модель вернула пустое описание (она должна видеть картинки)');
  return out;
}
const SYS = 'You simulate a Telegram messenger for a roleplay. Follow the output rules strictly. Write only short chat messages, never roleplay posts.';
function profiles() { return ctx().extensionSettings?.connectionManager?.profiles || []; }
async function gen(prompt) {
  const c = ctx(), s = S();
  let out;
  const prof = s.profile ? profiles().find(p => p.id === s.profile) : null;
  if (s.profile && !prof) throw new Error('Профиль подключения не найден — выберите другой (кнопка 🔌 вверху)');
  if (prof) {
    const R = c.ConnectionManagerRequestService;
    if (!R) throw new Error('В этой версии ST нет API профилей подключения');
    const full = rpContext() + prompt;
    const r = await R.sendRequest(prof.id, prof.mode === 'tc' ? SYS + '\n\n' + full : [{ role: 'system', content: SYS }, { role: 'user', content: full }], 800);
    out = typeof r === 'string' ? r : r?.content;
  } else if (s.ctxMode === 'raw') {
    const f = c.generateRaw, full = rpContext() + prompt;
    out = f.length >= 2 ? await f(full, null, false, false, SYS) : await f({ prompt: full, systemPrompt: SYS });
  } else {
    const f = c.generateQuietPrompt;
    out = f.length >= 2 ? await f(prompt, false, false) : await f({ quietPrompt: prompt });
  }
  return String(out || '').replace(/<think>[\s\S]*?<\/think>/gi, '').replace(/```\w*/g, '').trim();
}
const findSticker = n => S().stickers.find(x => x.name.toLowerCase() === String(n).trim().toLowerCase());
function parseReply(raw, ct, d) {
  const items = [], reacts = [];
  const members = ct.type === 'group' ? ct.members.map(id => d.contacts[id]).filter(Boolean) : [];
  for (let line of raw.split(/\n+/)) {
    line = line.trim(); if (!line) continue;
    let from = ct.id, reply = false;
    if (ct.type === 'group') {
      const mm = line.match(/^\**([^:：\n]{1,40}?)\**\s*[:：]\s*(.*)$/);
      const mem = mm && members.find(x => x.name.toLowerCase() === mm[1].trim().toLowerCase());
      if (mem) { from = mem.id; line = mm[2].trim(); } else from = members[0]?.id || ct.id;
    } else line = line.replace(new RegExp('^\\**' + ct.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\**\\s*[:：]\\s*', 'i'), '');
    line = line.replace(/\*[^*\n]+\*/g, ' ').replace(/\s{2,}/g, ' ').trim();
    if (!line) continue;
    if (/^\[reply\]/i.test(line)) { reply = true; line = line.replace(/^\[reply\]\s*/i, ''); }
    line = line.replace(/^["“«](.*)["”»]$/, '$1');
    const re = /\[(sticker|photo|voice|react):\s*([^\]]+)\]/gi;
    let last = 0, mt, first = true;
    const flush = txt => { txt = txt.trim(); if (txt) { items.push({ from, t: 'text', text: txt, reply: reply && first }); first = false; } };
    while ((mt = re.exec(line))) {
      flush(line.slice(last, mt.index)); last = re.lastIndex;
      const k = mt[1].toLowerCase(), v = mt[2].trim();
      if (k === 'react') reacts.push(v);
      else if (k === 'sticker') { const cs = findSticker(v); items.push({ from, t: 'sticker', text: cs ? cs.name : v, url: cs?.url, desc: cs?.desc }); }
      else if (k === 'photo') items.push({ from, t: 'photo', desc: v, text: '' });
      else items.push({ from, t: 'voice', text: v });
    }
    flush(line.slice(last));
  }
  const split = [];
  for (const it of items) {
    if (it.t !== 'text' || it.text.length <= 240) { split.push(it); continue; }
    let buf = '', first = true;
    const flushB = () => { if (buf.trim()) { split.push({ ...it, text: buf.trim(), reply: it.reply && first }); first = false; } buf = ''; };
    for (const sent of it.text.split(/(?<=[.!?…])\s+/)) { if (buf && (buf + ' ' + sent).length > 200) flushB(); buf += (buf ? ' ' : '') + sent; }
    flushB();
  }
  return { items: split.slice(0, Math.max(S().maxMsgs + 1, 3)), reacts };
}

/* ---------- messaging core ---------- */
function msgPreview(m) {
  return m.t === 'sticker' ? m.text + ' Стикер' : m.t === 'photo' ? '📷 ' + (m.text || 'Фото') : m.t === 'voice' ? '🎤 Голосовое сообщение' : m.text;
}
function push(tid, m, opts = {}) {
  const d = D(), ct = d.contacts[tid];
  const arr = (d.threads[tid] = d.threads[tid] || []);
  m.id = uid(); m.ts = m.ts || now();
  if (ct?.type === 'channel') {
    const subs = ct.subs || 500;
    m.views = rnd(Math.round(subs * .15), Math.round(subs * .6));
    m.rx = {}; ['❤️', '🔥', '👍', '😁', '🤔'].sort(() => Math.random() - .5).slice(0, rnd(1, 3)).forEach(e => m.rx[e] = rnd(1, Math.max(2, Math.round(subs / 25))));
  }
  arr.push(m);
  const viewing = UI.open && UI.chat === tid;
  if (viewing) renderMsgs(true);
  if (opts.notify && !viewing) { d.unread[tid] = (d.unread[tid] || 0) + 1; banner(ct, m); }
  renderList(); updateBadge(); save();
  return m;
}
function markRead(tid) {
  (D().threads[tid] || []).forEach(m => { if (m.from === 'u') m.read = true; });
  if (UI.chat === tid) renderMsgs();
}
function setTyping(tid, v) { typing[tid] = v; if (UI.chat === tid) { renderMsgs(); renderHeaderStatus(); } renderList(); }
function armAuto(tid) {
  const s = S(); clearTimeout(timers[tid]); pending[tid] = false;
  if (!(s.autoDelay > 0)) return;
  pending[tid] = true;
  timers[tid] = setTimeout(() => { pending[tid] = false; requestReply(tid); }, s.autoDelay * 1000);
}
async function requestReply(tid) {
  const d = D(), ct = d.contacts[tid], key = curKey();
  if (!ct || busy[tid] || (ct.type !== 'dm' && ct.type !== 'group')) return;
  busy[tid] = true; clearTimeout(timers[tid]); pending[tid] = false;
  setTimeout(() => markRead(tid), 700);
  setTyping(tid, true);
  try {
    await Promise.all(Object.values(descP));
    const raw = await gen(buildReplyPrompt(ct, d));
    const { items, reacts } = parseReply(raw, ct, d);
    if (curKey() !== key) return;
    if (!items.length && !reacts.length) throw new Error('Пустой ответ модели');
    markRead(tid);
    const thr = d.threads[tid] || [], lastU = [...thr].reverse().find(m => m.from === 'u');
    const fresh = thr.length > 0 && thr[thr.length - 1].from === 'u'; // есть новое сообщение пользователя без ответа
    ct.sinceReact = (ct.sinceReact ?? 99) + 1;
    const COOL = { rare: 4, some: 2, often: 0 }, mode = S().reactMode || 'rare';
    let reacted = false;
    if (reacts.length && lastU && fresh && mode !== 'off' && ct.sinceReact > COOL[mode] && !Object.keys(lastU.rx || {}).length) {
      lastU.rx = lastU.rx || {}; lastU.rx[reacts[0]] = 1; ct.sinceReact = 0; reacted = true; renderMsgs();
    }
    if (!items.length && !reacted) { window.toastr?.info('Персонаж не стал отвечать текстом'); return; }
    for (const it of items) {
      if (S().typing) { setTyping(tid, true); await sleep(clamp((it.text || '').length * 28, 500, 2600)); }
      if (curKey() !== key) return;
      const m = { from: it.from, t: it.t, text: it.text, desc: it.desc, url: it.url };
      if (it.reply && lastU) m.reply = { id: lastU.id, name: userName(), text: msgPreview(lastU) };
      const pm = push(tid, m, { notify: true });
      if (pm.t === 'photo' && S().autoImg) makeImage(tid, pm.id);
      setTyping(tid, false); await sleep(160);
    }
  } catch (e) {
    console.error('[tgp]', e); window.toastr?.error('Telegram Phone: ' + (e.message || e));
  } finally { busy[tid] = false; setTyping(tid, false); }
}
async function generatePost(tid, topic) {
  const d = D(), ct = d.contacts[tid], key = curKey();
  if (!ct || busy[tid]) return;
  busy[tid] = true; window.toastr?.info('Пишу пост…');
  try {
    let raw = await gen(buildPostPrompt(ct, d, topic), true);
    if (curKey() !== key) return;
    const m = { from: 'ch', t: 'text', text: raw };
    const pm = raw.match(/^\[photo:\s*([^\]]+)\]\s*/i);
    if (pm) { m.t = 'photo'; m.desc = pm[1].trim(); m.text = raw.slice(pm[0].length).trim(); }
    if (!m.text && !m.desc) throw new Error('Пустой пост');
    const posted = push(tid, m, { notify: ct.owner !== 'u' });
    if (posted.t === 'photo' && S().autoImg) makeImage(tid, posted.id);
  } catch (e) { console.error('[tgp]', e); window.toastr?.error('Telegram Phone: ' + (e.message || e)); }
  finally { busy[tid] = false; }
}

/* ---------- image generation (через встроенное расширение ST Image Generation) ---------- */
// кто в кадре: по умолчанию фото от персонажа — он один; пользователь только если назван в описании
function defaultFrame(m) {
  const un = userName().toLowerCase(), d = String(m.desc || '').toLowerCase();
  const withUser = (un.length > 1 && d.includes(un)) || /\b(together|both of us|with you|selfie of us)\b|вместе|вдвоём|вдвоем|мы с тобой|с тобой/.test(d);
  return m.from === 'u' ? { char: false, user: true } : { char: true, user: !!withUser };
}
function framePrompt(prompt, f) {
  if (S().imgFrame === 'off' || !f) return prompt;
  if (f.char && !f.user) return prompt + '. Solo, only one person in the frame.';
  if (!f.char && !f.user) return prompt + '. No people in the frame.';
  return prompt;
}
let IMGX = null, IMGQ = Promise.resolve();
const IMG_MARKERS = ['aspectRatio', 'sendCharAvatar', 'sendUserAvatar', 'npcList', 'npcReferences', 'imageContextEnabled', 'imageSize', 'styles'];
function cfgModel(v) {
  if (!v) return '';
  if (v.apiType === 'novelai') return String(v.novelaiModel === '__custom__' ? (v.novelaiCustomModel || '') : (v.novelaiModel || v.model || '')).trim();
  if (v.apiType === 'naistera') return String(v.naisteraModel || v.model || '').trim();
  return String(v.model || v.naisteraModel || '').trim();
}
// расширения картинок, которые оставили свои настройки в ST (только форма настроек; ключ не читается и не показывается)
function imgBuckets() {
  const es = ctx().extensionSettings || {};
  return Object.keys(es).filter(k => { const v = es[k]; return v && typeof v === 'object' && typeof v.endpoint === 'string' && typeof v.apiKey === 'string' && IMG_MARKERS.some(m => m in v); })
    .map(k => ({ key: k, model: cfgModel(es[k]), apiType: es[k].apiType || '', ready: !!(es[k].apiKey && cfgModel(es[k]) && (es[k].endpoint || es[k].apiType === 'naistera')) }));
}
const bucketLabel = b => `${b.key} — ${b.model || b.apiType || '?'}`;
async function findImageMods() {
  const s = S(), man = String(s.imgFolder || '').replace(/[^\w\-.]/g, '');
  if (IMGX && IMGX.man === man && (IMGX.mods.length || Date.now() - IMGX.t < 30000)) return IMGX.mods;
  const probe = async f => {
    const base = `/scripts/extensions/third-party/${f}`;
    try {
      const pipeline = await import(base + '/src/pipeline.js');
      if (typeof pipeline.generateImageWithRetry !== 'function') return null;
      let settings = null; try { settings = await import(base + '/src/settings.js'); } catch (e) { /* нет */ }
      return { pipeline, settings, folder: f };
    } catch (e) { return null; }
  };
  const mods = [];
  if (man) { const m = await probe(man); if (m) mods.push(m); }
  else {
    let list = [];
    try {
      const r = await fetch('/api/extensions/discover');
      if (r.ok) list = (await r.json()).map(x => String(x.name || '')).filter(n => n.startsWith('third-party/')).map(n => n.slice(12));
    } catch (e) { /* нет */ }
    const rel = f => /imag|gen|draw|pic|art|iig/i.test(f) ? 1 : 0;
    list = list.filter(f => !/tg-phone|telegram/i.test(f)).sort((a, b) => rel(b) - rel(a));
    for (const f of list) { const m = await probe(f); if (m) mods.push(m); }
  }
  IMGX = { man, mods, t: Date.now() };
  return mods;
}
async function pickEngine() {
  const s = S(), es = ctx().extensionSettings || {}, mods = await findImageMods(), key = s.imgSource;
  if (key) {
    const bucket = es[key];
    if (!bucket || typeof bucket !== 'object') throw new Error('Выбранное картинко-расширение не найдено в настройках ST — выберите другое (кнопка 🔌)');
    const mod = mods.find(m => { try { return m.settings?.getSettings?.() === bucket; } catch (e) { return false; } });
    return mod ? { kind: 'module', mod, key } : { kind: 'builtin', bucket, key };
  }
  if (mods.length) return { kind: 'module', mod: mods[0], key: '' };
  const ready = imgBuckets().find(b => b.ready);
  return ready ? { kind: 'builtin', bucket: es[ready.key], key: ready.key } : null;
}
function iigBucket() {
  const es = ctx().extensionSettings || {}, k = S().imgSource;
  if (k && es[k] && typeof es[k] === 'object') return es[k];
  if (Array.isArray(es.inline_image_gen?.connectionProfiles)) return es.inline_image_gen;
  for (const kk of Object.keys(es)) { const v = es[kk]; if (v && typeof v === 'object' && Array.isArray(v.connectionProfiles) && typeof v.apiType === 'string') return v; }
  return null;
}
const iigProfiles = () => (iigBucket()?.connectionProfiles || []).filter(p => p && p.id).map(p => ({ id: p.id, name: p.name || p.id }));
const dataExt = u => { const m = /^data:image\/(\w+)/.exec(u); const e = (m ? m[1] : 'png').toLowerCase(); return e === 'jpeg' ? 'jpg' : e; };
function iigGenerate(mod, prompt, frame) {
  const run = async () => {
    const s = S(), live = mod.settings?.getSettings?.(), bucket = iigBucket();
    const prof = s.imgProfile ? (bucket?.connectionProfiles || []).find(p => p.id === s.imgProfile) : null;
    const saved = {};
    if (prof && live) for (const k of Object.keys(prof)) if (k !== 'id' && k !== 'name' && k in live && prof[k] !== undefined) { saved[k] = live[k]; live[k] = prof[k]; }
    // только ограничиваем: выключаем лишние аватарки-референсы, но не включаем то, что вы отключили в расширении
    if (live && frame && s.imgFrame !== 'off') {
      const fk = { sendCharAvatar: !!frame.char, naisteraSendCharAvatar: !!frame.char, sendUserAvatar: !!frame.user, naisteraSendUserAvatar: !!frame.user };
      for (const k in fk) if (k in live) { if (!(k in saved)) saved[k] = live[k]; live[k] = !!live[k] && fk[k]; }
    }
    try {
      const opts = {}; if (s.imgAspect) opts.aspectRatio = s.imgAspect;
      const out = await mod.pipeline.generateImageWithRetry(prompt, s.imgStyle || '', () => {}, opts);
      if (out && typeof out === 'object') { if (out.kind === 'video') throw new Error('Провайдер вернул видео — отключите видео в настройках картинок'); throw new Error('Неожиданный ответ расширения картинок'); }
      const str = String(out || '').trim();
      if (!str) throw new Error('Расширение картинок вернуло пустой результат');
      return str.startsWith('data:') ? await uploadImg(str, 'gen', dataExt(str)) : (/^(https?:|\/)/.test(str) ? str : '/' + str);
    } finally { for (const k in saved) live[k] = saved[k]; }
  };
  const p = IMGQ.then(run, run); IMGQ = p.catch(() => {});
  return p;
}
function askKeyConsent(key) {
  return new Promise(res => {
    sheet({ title: `Разрешить использовать «${key}»?`, html: '<p style="font-size:14px;line-height:1.5;color:var(--sub)">У этого расширения нет модуля, который можно вызвать. Поэтому телефон возьмёт адрес, модель и API-ключ из его настроек (они уже лежат в вашем ST) и отправит запрос на рисование прямо на тот адрес, что там указан. Ключ не копируется, не сохраняется и никуда больше не отправляется. Разрешение можно отозвать в Настройках.</p>',
      actions: [{ label: 'Разрешить', cls: 'pri', fn: () => { SHEET_CANCEL = null; S().imgKeyOk = true; saveS(); res(true); } }, { label: 'Отмена' }] });
    SHEET_CANCEL = () => res(false);
  });
}
// встроенный драйвер: только протокол Naistera (POST /api/generate → data_url)
async function builtinGenerate(eng, prompt) {
  const s = S();
  if (!s.imgKeyOk && !(await askKeyConsent(eng.key))) throw new Error('Без разрешения использовать настройки расширения рисовать нельзя');
  const base = eng.bucket, prof = s.imgProfile ? (base.connectionProfiles || []).find(p => p.id === s.imgProfile) : null;
  const cfg = prof ? { ...base, ...Object.fromEntries(Object.entries(prof).filter(([k, v]) => k !== 'id' && k !== 'name' && v !== undefined && v !== '')) } : base;
  if (cfg.apiType !== 'naistera') throw new Error(`Встроенный драйвер умеет только Naistera, а в «${eng.key}» выбран тип «${cfg.apiType || '?'}». Выберите расширение с модулем (например sillyimages) или профиль Naistera`);
  if (!cfg.apiKey) throw new Error(`В настройках «${eng.key}» нет API-ключа`);
  const model = String(cfg.naisteraModel || cfg.model || '').trim();
  const endpoint = String(cfg.endpoint || '').trim().replace(/\/$/, '') || 'https://naistera.org';
  const url = endpoint.endsWith('/api/generate') ? endpoint : endpoint + '/api/generate';
  let style = s.imgStyle || '';
  if (!style) { const st = (cfg.styles || []).find(x => x && x.id === cfg.activeStyleId); style = String(st?.value ?? st?.style ?? '').trim(); }
  let aspect = s.imgAspect || cfg.aspectRatio || '1:1';
  if (/novelai/i.test(model) && !['1:1', '2:3', '3:2', '9:16', '16:9'].includes(aspect)) aspect = '1:1'; // novelai принимает не все пропорции
  const body = { prompt: style ? `[STYLE: ${style}]\n\n${prompt}` : prompt, aspect_ratio: aspect, model: model || undefined };
  if (cfg.naisteraPreset) body.preset = cfg.naisteraPreset;
  const resp = await fetch(url, { method: 'POST', headers: { 'Authorization': 'Bearer ' + cfg.apiKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!resp.ok) throw new Error(`Naistera ${resp.status}: ${(await resp.text()).slice(0, 150)}`);
  const j = await resp.json();
  if (!j?.data_url) throw new Error('Naistera не вернула картинку');
  const u = String(j.data_url);
  return u.startsWith('data:') ? await uploadImg(u, 'gen', dataExt(u)) : u;
}
async function sdGenerate(prompt) {
  const c = ctx();
  if (!c.executeSlashCommandsWithOptions) throw new Error('Расширение для картинок не найдено, а встроенное /sd здесь недоступно');
  const p = ((S().imgStyle ? S().imgStyle + ', ' : '') + prompt).replace(/[|\n\r]+/g, ' ').replace(/\{\{|\}\}/g, '').trim();
  const r = await c.executeSlashCommandsWithOptions('/sd quiet=true ' + p, { handleParserErrors: false, handleExecutionErrors: false });
  let url = String(r?.pipe || '').trim();
  if (!url) throw new Error('Картинка не вернулась. Установите расширение для картинок (например sillyimages) или настройте Extensions → Image Generation');
  return /^(https?:|\/|data:)/.test(url) ? url : '/' + url;
}
async function makeImage(tid, mid) {
  const d = D(), m = (d.threads[tid] || []).find(x => x.id === mid), key = curKey();
  if (!m || m.gen || !m.desc) return;
  m.gen = true; if (UI.chat === tid) renderMsgs();
  try {
    const eng = await pickEngine();
    const frame = m.frame || defaultFrame(m), text = framePrompt(m.desc, frame);
    const url = !eng ? await sdGenerate(text) : eng.kind === 'module' ? await iigGenerate(eng.mod, text, frame) : await builtinGenerate(eng, text);
    if (curKey() === key) m.url = url;
  } catch (e) { console.error('[tgp]', e); window.toastr?.error('Telegram Phone: ' + (e.message || e)); }
  finally { m.gen = false; if (UI.chat === tid) renderMsgs(); save(); }
}

/* ---------- inject into main RP ---------- */
function refreshInject() {
  try {
    const c = ctx(), s = S();
    if (!c.setExtensionPrompt) return;
    const rule = s.enabled && s.rpToPhone === 'tag'
      ? `[Phone rule: if ${c.name2 || 'the character'} sends ${userName()} a Telegram text message during the scene (they are apart, or just texting), write the exact text of that message inside [tg: message text] right in the narration, e.g. He typed: [tg: Where are you?]. Use it only for NEW Telegram messages that are not already listed in the phone log; never re-send or repeat messages that are already there. One tag per message, keep them short.]` : '';
    c.setExtensionPrompt(MOD + '_rule', rule, 1, 1, false, 0);
    if (!s.enabled || !s.inject) return c.setExtensionPrompt(MOD, '', 1, 1);
    const d = D(), all = [];
    for (const id of Object.keys(d.threads)) {
      const ct = d.contacts[id]; if (!ct || ct.type === 'saved') continue;
      d.threads[id].slice(-s.injectN).forEach(m => all.push({ m, ct }));
    }
    all.sort((a, b) => a.m.ts - b.m.ts);
    const last = all.slice(-s.injectN);
    if (!last.length) return c.setExtensionPrompt(MOD, '', 1, 1);
    const text = `[${userName()}'s Telegram — latest messages on the phone. These messages are ALREADY delivered. Characters may know about them and refer to them naturally, but must not repeat, retell or re-send them, and must not wrap them in [tg: ...] again.\n` +
      last.map(({ m, ct }) => `(${ct.name}) ${fmt(m, d, ct.name)}`).join('\n') + ']';
    c.setExtensionPrompt(MOD, text, 1, 1, false, 0);
  } catch (e) { console.warn('[tgp] inject', e); }
}
const TG_RE = /\[tg:\s*((?:[^\[\]]|\[[^\]]*\])+?)\s*\]/gi;
const norm = t => String(t || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
function isDupText(arr, text) {
  const n = norm(text); if (!n) return false;
  return arr.slice(-14).some(m => { if (m.t !== 'text') return false; const o = norm(m.text); return o === n || (n.length > 12 && o.length > 12 && (o.includes(n) || n.includes(o))); });
}
const rpKeyOf = c => (c.send_date || '') + '|' + (c.swipe_id ?? 0);
function reconcileRp() {
  try {
    const h = holder(); if (!h.chat) return;
    const chat = ctx().chat || []; if (!chat.length) return;
    const d = D(), by = new Map(chat.map(c => [rpKeyOf(c), String(c.mes || '')]));
    let changed = false;
    for (const id of Object.keys(d.threads)) {
      const arr = d.threads[id], keep = arr.filter(m => !m.rp || m.rpc !== h.cid || (by.has(m.rp) && by.get(m.rp).includes(m.rpText)));
      if (keep.length !== arr.length) { d.threads[id] = keep; d.unread[id] = Math.min(d.unread[id] || 0, keep.length); changed = true; }
    }
    if (changed) { renderMsgs(); renderList(); updateBadge(); save(); }
  } catch (e) { console.warn('[tgp] reconcile', e); }
}
function onRpMessage(mesId) {
  try {
    reconcileRp();
    const s = S(); if (!s.enabled || s.rpToPhone !== 'tag') return;
    const c = ctx(), msg = c.chat?.[mesId];
    if (!msg || msg.is_user || msg.is_system || !msg.mes) return;
    const found = [...msg.mes.matchAll(TG_RE)]; if (!found.length) return;
    msg.extra = msg.extra || {};
    const hash = msg.mes.length + msg.mes.slice(0, 40);
    if (msg.extra.tgp_hash === hash) return;
    const d = ensureInit(), nm = (msg.name || '').toLowerCase(), dms = Object.values(d.contacts).filter(x => x.type === 'dm');
    const ct = dms.find(x => x.name.toLowerCase() === nm) || dms.find(x => x.charAvatar && x.charAvatar === curCharAvatar()) || dms[0];
    if (!ct) return;
    const h = holder(), rp = msg.send_date ? rpKeyOf(msg) : '';
    for (const f of found) {
      const raw = f[1].trim(), { items } = parseReply(raw, ct, d);
      (items.length ? items : [{ from: ct.id, t: 'text', text: raw }]).forEach(it => {
        const arr = d.threads[ct.id] || [];
        if (it.t === 'text' && isDupText(arr, it.text)) return;
        if (it.t === 'sticker' && arr.length && arr[arr.length - 1].t === 'sticker' && arr[arr.length - 1].text === it.text) return;
        const m = { from: ct.id, t: it.t, text: it.text, desc: it.desc, url: it.url };
        if (rp && h.chat) { m.rp = rp; m.rpText = raw; m.rpc = h.cid; }
        push(ct.id, m, { notify: true });
      });
    }
    if (c.updateMessageBlock) {
      msg.mes = msg.mes.replace(TG_RE, '📱 «$1»'); c.updateMessageBlock(mesId, msg); c.saveChat?.();
    } else msg.extra.tgp_hash = hash;
  } catch (e) { console.warn('[tgp] rp->phone', e); }
}
/* ---------- avatars & html helpers ---------- */
const PAL = [['#ff885e', '#ff516a'], ['#ffcd6a', '#ffa85c'], ['#82b1ff', '#665fff'], ['#a0de7e', '#54cb68'], ['#53edd6', '#28c9b7'], ['#72d5fd', '#2a9ef1'], ['#e0a2f3', '#d669ed']];
function avatar(ct, sz = 50) {
  const base = `width:${sz}px;height:${sz}px;font-size:${Math.round(sz * .42)}px`;
  if (ct.type === 'saved') return `<div class="tgp-av" style="${base};background:linear-gradient(#59b1ff,#2a8cf0)">${I.bookmark}</div>`;
  const h = [...(ct.name || '?')].reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length, [a, b] = PAL[h];
  const letter = esc([...(ct.name || '?')][0] || '?');
  const im = ct.avatar ? `<img src="${esc(ct.avatar)}" onerror="this.remove()">` : '';
  return `<div class="tgp-av" style="${base};background-image:linear-gradient(${a},${b})"><span>${letter}</span>${im}</div>`;
}
function rich(t) {
  return esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
}
function statusText(ct) {
  if (typing[ct.id]) return ct.type === 'group' ? 'печатают…' : 'печатает…';
  if (ct.type === 'dm') return ct.status || 'в сети';
  if (ct.type === 'group') return `${ct.members.length + 1} ${plural(ct.members.length + 1, ['участник', 'участника', 'участников'])}`;
  if (ct.type === 'channel') return `${(ct.subs || 0).toLocaleString('ru-RU')} ${plural(ct.subs || 0, ['подписчик', 'подписчика', 'подписчиков'])}`;
  return '';
}

/* ---------- DOM: skeleton ---------- */
function buildDom() {
  if ($('#tgp-overlay')) return;
  const el = document.createElement('div');
  el.id = 'tgp-overlay';
  el.innerHTML = `<div id="tgp-phone"><div id="tgp-status"><span id="tgp-clock"></span><span class="tgp-st-r"><span class="tgp-sig"><i></i><i></i><i></i><i></i></span><span class="tgp-bat"></span><button class="tgp-x" data-act="close" title="Закрыть">${I.close}</button></span></div>
  <div id="tgp-app"><section id="tgp-main"></section><section id="tgp-chat"></section><div id="tgp-sheet"></div></div></div>
  <input type="file" id="tgp-file" accept="image/*" hidden>`;
  document.documentElement.appendChild(el);
  const fab = document.createElement('div');
  fab.id = 'tgp-fab'; fab.innerHTML = I.plane + '<span id="tgp-badge"></span>';
  document.documentElement.appendChild(fab);
  const bn = document.createElement('div'); bn.id = 'tgp-banner'; document.documentElement.appendChild(bn);
  bindEvents(el, fab, bn);
  applyLook();
}
const WALLS = { dusk: 'linear-gradient(160deg,#1b1530,#3b2a5a 55%,#7a4a6e)', forest: 'linear-gradient(160deg,#0b1f1a,#14402f 60%,#2c6b4c)', rose: 'linear-gradient(160deg,#2a0f1c,#5a1d37 60%,#b04a63)', ink: 'linear-gradient(160deg,#050505,#15151a)', sand: 'linear-gradient(160deg,#cdbf9f,#e8dcc0)' };
function applyLook() {
  const s = S(), o = $('#tgp-overlay'), f = $('#tgp-fab'); if (!o) return;
  o.className = (UI.open ? 'open ' : '') + 'tgp-t-' + s.theme + (s.frame ? ' framed' : '');
  const set = (k, v) => v ? o.style.setProperty(k, v) : o.style.removeProperty(k);
  set('--acc', s.cAcc); set('--out', s.cOut); set('--in', s.cIn);
  o.style.setProperty('--fs', (s.fs || 15.5) + 'px'); o.style.setProperty('--rad', (s.rad ?? 18) + 'px');
  const dim = (s.wallDim || 0) / 100;
  o.style.setProperty('--wall', s.wallpaper ? `linear-gradient(rgba(0,0,0,${dim}),rgba(0,0,0,${dim})),url('${s.wallpaper}')` : (WALLS[s.wallpreset] || 'none'));
  f.style.display = s.enabled && s.showFab ? 'flex' : 'none';
  if (s.fabX < 0) { s.fabX = innerWidth - 70; s.fabY = innerHeight - 170; }
  f.style.left = clamp(s.fabX, 4, innerWidth - 60) + 'px'; f.style.top = clamp(s.fabY, 4, innerHeight - 60) + 'px';
}
function updateBadge() {
  const n = Object.values(D().unread).reduce((a, b) => a + (b || 0), 0), b = $('#tgp-badge');
  if (b) { b.textContent = n > 99 ? '99+' : n; b.style.display = n ? 'block' : 'none'; }
}
function banner(ct, m) {
  const bn = $('#tgp-banner'); if (!bn || !ct) return;
  const who = ct.type === 'group' ? (D().contacts[m.from]?.name || '') + ' · ' + ct.name : ct.name;
  bn.innerHTML = `${avatar(ct, 38)}<div><b>${esc(who)}</b><span>${esc(clip(msgPreview(m), 70))}</span></div>`;
  bn.dataset.id = ct.id; bn.classList.add('show');
  clearTimeout(bn._t); bn._t = setTimeout(() => bn.classList.remove('show'), 4200);
}
function openPhone(id) {
  if (!S().enabled) return;
  ensureInit(); UI.open = true; applyLook(); renderMain();
  if (id && D().contacts[id]) openChat(id); else if (UI.chat && D().contacts[UI.chat]) openChat(UI.chat); else closeChatView();
  tickClock(); refreshInject();
}
function closePhone() { UI.open = false; applyLook(); closeSheet(); }
function tickClock() { const c = $('#tgp-clock'); if (c) c.textContent = tm(now()); if (UI.open) setTimeout(tickClock, 20000); }

/* ---------- main screens ---------- */
function renderMain() {
  const el = $('#tgp-main'); if (!el) return;
  const t = UI.tab;
  const title = { chats: 'Чаты', contacts: 'Контакты', settings: 'Настройки' }[t];
  const plus = t !== 'settings' ? `<button class="tgp-ib" data-act="newmenu">${I.compose}</button>` : '<span class="tgp-ib"></span>';
  const plug = `<button class="tgp-ib" data-act="plug" title="Подключение к API">${I.plug}</button>`;
  el.innerHTML = `<header class="tgp-head">${plug}<h1>${title}</h1>${plus}</header>
    ${t !== 'settings' ? `<div class="tgp-search">${I.search}<input id="tgp-q" placeholder="Поиск" value="${esc(UI.search)}"></div>` : ''}
    <div id="tgp-list" class="tgp-scroll"></div>
    <nav class="tgp-tabs">${['contacts', 'chats', 'settings'].map(k => `<button data-act="tab" data-v="${k}" class="${t === k ? 'on' : ''}">${{ contacts: I.contacts, chats: I.chats, settings: I.gear }[k]}<span>${{ contacts: 'Контакты', chats: 'Чаты', settings: 'Настройки' }[k]}</span></button>`).join('')}</nav>`;
  renderList();
}
function renderList() {
  const box = $('#tgp-list'); if (!box) return;
  const d = D(), q = UI.search.toLowerCase();
  box.classList.toggle('set', UI.tab === 'settings');
  if (UI.tab === 'settings') { box.innerHTML = settingsHTML(); return; }
  let rows = Object.values(d.contacts).filter(ct => (UI.tab === 'contacts' ? ct.type === 'dm' : true) && ct.name.toLowerCase().includes(q));
  const lastOf = ct => (d.threads[ct.id] || []).slice(-1)[0];
  rows.sort((a, b) => (lastOf(b)?.ts || b.created || 0) - (lastOf(a)?.ts || a.created || 0));
  if (!rows.length) { box.innerHTML = `<div class="tgp-empty">${UI.tab === 'contacts' ? 'Контактов пока нет' : 'Чатов пока нет'}<br><button class="tgp-link" data-act="newmenu">Создать</button></div>`; return; }
  box.innerHTML = rows.map(ct => {
    const l = lastOf(ct), un = d.unread[ct.id] || 0;
    let prev;
    if (UI.tab === 'contacts') prev = esc(ct.status || 'в сети');
    else if (typing[ct.id]) prev = `<span class="acc">${ct.type === 'group' ? 'печатают…' : 'печатает…'}</span>`;
    else if (!l) prev = 'Нет сообщений';
    else prev = (l.from === 'u' ? '<span class="acc">Вы: </span>' : ct.type === 'group' ? esc((d.contacts[l.from]?.name || '') + ': ') : '') + esc(clip(msgPreview(l), 60));
    return `<div class="tgp-item" data-act="open" data-id="${ct.id}">${avatar(ct)}<div class="tgp-it-b"><div class="tgp-it-top"><span class="tgp-it-name">${ct.type === 'channel' ? '📢 ' : ct.type === 'group' ? '👥 ' : ''}${esc(ct.name)}</span><span class="tgp-it-time">${l ? tm(l.ts) : ''}</span></div><div class="tgp-it-bot"><span class="tgp-it-last">${prev}</span>${un ? `<span class="tgp-unread">${un}</span>` : ''}</div></div></div>`;
  }).join('');
}

/* ---------- chat screen ---------- */
function closeChatView() { UI.chat = null; $('#tgp-chat')?.classList.remove('on'); $('#tgp-main')?.classList.remove('away'); renderList(); }
function openChat(id) {
  const d = D(), ct = d.contacts[id]; if (!ct) return;
  UI.chat = id; UI.replyTo = null; UI.editing = null; d.unread[id] = 0;
  const own = ct.type !== 'channel' || ct.owner === 'u';
  $('#tgp-chat').innerHTML = `<header class="tgp-chead"><button class="tgp-ib" data-act="back">${I.back}</button>
    <div class="tgp-ct" data-act="editct">${avatar(ct, 38)}<div><div class="tgp-ct-n">${esc(ct.name)}</div><div class="tgp-ct-s" id="tgp-hs"></div></div></div>
    <button class="tgp-ib" data-act="chatmenu">${I.dots}</button></header>
    <div id="tgp-msgs" class="tgp-scroll"></div><div id="tgp-reply" hidden></div>
    ${own ? `<footer class="tgp-comp"><button class="tgp-ib" data-act="attach">${I.clip}</button><textarea id="tgp-input" rows="1" spellcheck="false" placeholder="${ct.type === 'channel' ? 'Опубликовать…' : 'Сообщение'}"></textarea><button class="tgp-ib" data-act="emoji">${I.smile}</button><button class="tgp-ib tgp-go" id="tgp-go" data-act="go">${I.spark}</button></footer>`
      : `<footer class="tgp-comp bar"><button class="tgp-btn" data-act="newpost">✨ Новый пост от ИИ</button></footer>`}
    <div id="tgp-emoji" hidden></div>`;
  $('#tgp-chat').classList.add('on'); $('#tgp-main').classList.add('away');
  renderHeaderStatus(); renderMsgs(true); updateBadge(); renderList();
}
function renderHeaderStatus() { const h = $('#tgp-hs'), ct = D().contacts[UI.chat]; if (h && ct) { h.textContent = statusText(ct); h.classList.toggle('acc', !!typing[ct.id]); } }
const sameRun = (a, b) => a && b && a.from === b.from && Math.abs(b.ts - a.ts) < 300000 && a.t !== 'sys';
function bars(id) { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997; return Array.from({ length: 24 }, (_, i) => 4 + ((h * (i + 3) * 7) % 15)).map(v => `<i style="height:${v}px"></i>`).join(''); }
function rxHTML(m, ch) {
  const all = { ...(m.rx || {}) }; if (m.mine) all[m.mine] = (all[m.mine] || 0) + 1;
  const ks = Object.keys(all); if (!ks.length) return '';
  return `<div class="tgp-rx">${ks.map(e => `<span class="${m.mine === e ? 'me' : ''}" data-act="react" data-id="${m.id}" data-e="${e}">${e}${all[e] > 1 || ch ? ' ' + all[e] : ''}</span>`).join('')}</div>`;
}
function msgHTML(m, p, n, ct, d) {
  const out = m.from === 'u', ch = ct.type === 'channel', first = !sameRun(p, m) || ch, last = !sameRun(m, n) || ch;
  const meta = `<span class="tgp-meta">${ch ? I.eye + ' ' + (m.views || 0).toLocaleString('ru-RU') + ' · ' : ''}${m.edited ? 'изм. ' : ''}${tm(m.ts)}${out ? `<b class="tgp-ck ${m.read ? 'rd' : ''}">${m.read ? I.dcheck : I.check}</b>` : ''}</span>`;
  let body = '';
  if (m.reply) body += `<div class="tgp-quote" data-act="jump" data-id="${m.reply.id}"><b>${esc(m.reply.name)}</b><span>${esc(clip(m.reply.text, 70))}</span></div>`;
  if (m.t === 'sticker') return `<div class="tgp-row ${out ? 'out' : 'in'} stk ${first ? 'first' : ''} ${last ? 'last' : ''}" data-id="${m.id}"><div class="tgp-bubble">${m.url ? `<img class="tgp-stkimg" src="${esc(m.url)}" alt="${esc(m.text)}">` : `<div class="tgp-sticker">${esc(m.text)}</div>`}${meta}${rxHTML(m, ch)}</div></div>`;
  if (m.t === 'photo') { const canDraw = m.desc && !m.ai && (m.from !== 'u' || m.dr); body += `<div class="tgp-photo">${m.url ? `<img src="${esc(m.url)}" data-act="zoom">` : `<div class="ph" data-act="img" data-id="${m.id}">${m.gen ? '<div class="spin"></div><span>Рисую…</span>' : `📷<span>${esc(m.desc)}</span>${canDraw ? '<em>Нажмите, чтобы нарисовать</em>' : ''}`}</div>`}${canDraw && !m.gen ? `<button class="tgp-repaint" data-act="repaint" data-id="${m.id}">🔄 Перерисовать</button>` : ''}</div>`; }
      body += `${m.ai && (m.aiok || descP[m.id]) ? `<div class="tgp-aidesc">${descP[m.id] ? '👁 ИИ смотрит на картинку…' : '👁 ' + esc(clip(m.desc, 600))}</div>` : ''}`;
  if (m.t === 'voice') {
    const open = UI.voice[m.id];
    body += `<div class="tgp-voice" data-act="voice" data-id="${m.id}"><span class="pl">${I.play}</span><span class="wv">${bars(m.id)}</span><span class="du">0:${String(clamp(Math.round(m.text.length / 14), 2, 59)).padStart(2, '0')}</span></div>${open ? `<div class="tgp-vtxt">${esc(m.text)}</div>` : ''}`;
  } else if (m.text) body += `<span class="tgp-tx">${rich(m.text)}</span>`;
  const name = !out && first && ct.type === 'group' ? `<div class="tgp-name" style="color:${PAL[[...(d.contacts[m.from]?.name || '?')].reduce((a, c) => a + c.charCodeAt(0), 0) % PAL.length][0]}">${esc(d.contacts[m.from]?.name || '')}</div>` : '';
  const av = ct.type === 'group' && !out ? (last ? avatar(d.contacts[m.from] || { name: '?' }, 30) : '<div class="tgp-av-sp"></div>') : '';
  const chHead = ch ? `<div class="tgp-name" style="color:var(--acc)">${esc(ct.name)}</div>` : '';
  return `<div class="tgp-row ${ch ? 'ch' : out ? 'out' : 'in'} ${first ? 'first' : ''} ${last ? 'last' : ''}" data-id="${m.id}">${av}<div class="tgp-bubble">${chHead}${name}${body}${meta}${rxHTML(m, ch)}</div></div>`;
}
function renderMsgs(bottom) {
  const box = $('#tgp-msgs'), d = D(), ct = d.contacts[UI.chat]; if (!box || !ct) return;
  const near = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  const arr = d.threads[ct.id] || [], start = Math.max(0, arr.length - 200);
  let html = '', ld = '';
  if (!arr.length) html = `<div class="tgp-empty">${ct.type === 'channel' ? 'В канале пока нет постов' : 'Сообщений пока нет'}</div>`;
  for (let i = start; i < arr.length; i++) {
    const dl = dayLabel(arr[i].ts);
    if (dl !== ld) { html += `<div class="tgp-day"><span>${dl}</span></div>`; ld = dl; }
    html += msgHTML(arr[i], arr[i - 1], arr[i + 1], ct, d);
  }
  if (typing[ct.id] && S().typing !== undefined) html += `<div class="tgp-row in first last"><div class="tgp-bubble tgp-typing"><i></i><i></i><i></i></div></div>`;
  box.innerHTML = html;
  if (bottom || near) box.scrollTop = box.scrollHeight;
}
function updateGo() {
  const ta = $('#tgp-input'), go = $('#tgp-go'); if (!ta || !go) return;
  const has = !!ta.value.trim(), ct = D().contacts[UI.chat];
  go.innerHTML = has ? I.send : I.spark; go.classList.toggle('has', has);
  go.title = has ? 'Отправить' : ct?.type === 'channel' ? 'Сгенерировать пост' : 'Получить ответ';
  ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
}
function renderReplyBar() {
  const b = $('#tgp-reply'); if (!b) return;
  const r = UI.replyTo, e = UI.editing;
  b.hidden = !(r || e);
  if (r || e) b.innerHTML = `<div class="bar-l"></div><div class="bar-t"><b>${e ? 'Редактирование' : 'Ответ ' + esc(r.name)}</b><span>${esc(clip(e ? e.text : r.text, 80))}</span></div><button class="tgp-ib" data-act="replyclear">${I.close}</button>`;
}
function sendText() {
  const ta = $('#tgp-input'), d = D(), ct = d.contacts[UI.chat]; if (!ta || !ct) return;
  const txt = ta.value.trim(); if (!txt) return;
  if (UI.editing) { const m = (d.threads[ct.id] || []).find(x => x.id === UI.editing.id); if (m) { m.text = txt; m.edited = true; } UI.editing = null; renderMsgs(); save(); }
  else {
    const m = { t: 'text', text: txt, from: ct.type === 'channel' ? 'ch' : 'u' };
    if (UI.replyTo) m.reply = UI.replyTo;
    push(ct.id, m);
    if (ct.type === 'dm' || ct.type === 'group') armAuto(ct.id);
  }
  UI.replyTo = null; ta.value = ''; renderReplyBar(); updateGo(); ta.focus();
}
function goAction() {
  const ta = $('#tgp-input'), ct = D().contacts[UI.chat]; if (!ct) return;
  if (ta && ta.value.trim()) return sendText();
  if (ct.type === 'channel') return askTopic();
  if (ct.type === 'saved') return;
  requestReply(ct.id);
}
function askTopic() {
  const ct = D().contacts[UI.chat];
  sheet({ title: 'Новый пост', html: `<div class="tgp-fld"><label>Тема или идея (необязательно)</label><textarea id="f-topic" rows="3" placeholder="О чём написать?"></textarea></div>`,
    actions: [{ label: 'Сгенерировать', cls: 'pri', fn: sh => { generatePost(ct.id, $('#f-topic', sh).value.trim()); } }, { label: 'Отмена' }] });
}

/* ---------- sheets ---------- */
function sheet({ title, html = '', actions = [], menu = false }) {
  if (SHEET_CANCEL) { const f = SHEET_CANCEL; SHEET_CANCEL = null; f(); }
  const sh = $('#tgp-sheet'); SHEET = actions; SID++; sh.className = 'on';
  const btn = (a, i) => `<button class="tgp-btn ${a.cls || ''}" data-sa="${i}">${esc(a.label)}</button>`, L = actions.map((a, i) => [a, i]);
  const foot = menu ? `<div class="tgp-sh-a menu">${L.filter(([a]) => a.cls !== 'cancel').map(([a, i]) => btn(a, i)).join('')}</div><div class="tgp-sh-c">${L.filter(([a]) => a.cls === 'cancel').map(([a, i]) => btn(a, i)).join('')}</div>`
    : `<div class="tgp-sh-a">${L.map(([a, i]) => btn(a, i)).join('')}</div>`;
  sh.innerHTML = `<div class="tgp-shbg" data-act="sheetclose"></div><div class="tgp-card"><div class="tgp-grab"></div>${title ? `<div class="tgp-sh-t">${esc(title)}</div>` : ''}<div class="tgp-sh-b">${html}</div>${foot}</div>`;
}
function closeSheet() { if (SHEET_CANCEL) { const f = SHEET_CANCEL; SHEET_CANCEL = null; f(); } const sh = $('#tgp-sheet'); if (sh) { sh.className = ''; sh.innerHTML = ''; } SHEET = []; }
function menuSheet(items) { sheet({ menu: true, actions: [...items, { label: 'Отмена', cls: 'cancel' }] }); }

function msgMenu(mid) {
  const d = D(), ct = d.contacts[UI.chat], m = (d.threads[ct.id] || []).find(x => x.id === mid); if (!m) return;
  const rx = ['👍', '❤️', '😂', '😮', '😢', '🔥', '👎', '😡', '🙄', '💔', '🤡', '🤮', '💩', '🥱', '😒', '🤨', '🖕', '💀'];
  sheet({ html: `<div class="tgp-rxbar">${rx.map(e => `<button data-act="react" data-id="${mid}" data-e="${e}">${e}</button>`).join('')}</div>`, menu: true, actions: [
    ...(ct.type !== 'channel' ? [{ label: 'Ответить', fn: () => { UI.replyTo = { id: m.id, name: m.from === 'u' ? userName() : (d.contacts[m.from]?.name || ct.name), text: msgPreview(m) }; UI.editing = null; renderReplyBar(); $('#tgp-input')?.focus(); } }] : []),
    ...(m.t === 'photo' && m.desc && !m.ai && (m.from !== 'u' || m.dr) ? [{ label: '🔄 Перерисовать / изменить описание', fn: () => photoSheet(ct.id, m.id) }] : []),
    { label: 'Копировать', fn: () => navigator.clipboard?.writeText(m.text || m.desc || '') },
    ...((m.from === 'u' || ct.type === 'channel') && m.t === 'text' ? [{ label: 'Изменить', fn: () => { UI.editing = m; UI.replyTo = null; renderReplyBar(); const ta = $('#tgp-input'); if (ta) { ta.value = m.text; updateGo(); ta.focus(); } } }] : []),
    { label: 'Удалить', cls: 'danger', fn: () => { d.threads[ct.id] = d.threads[ct.id].filter(x => x.id !== mid); renderMsgs(); renderList(); save(); } },
    { label: 'Отмена', cls: 'cancel' }] });
}
function react(mid, e) {
  const d = D(), arr = d.threads[UI.chat] || [], m = arr.find(x => x.id === mid); if (!m) return;
  m.mine = m.mine === e ? null : e; closeSheet(); renderMsgs(); save();
  const ct = d.contacts[UI.chat];
  if (m.mine && m.from !== 'u' && ct && (ct.type === 'dm' || ct.type === 'group')) armAuto(ct.id);
}
function chatMenu() {
  const d = D(), ct = d.contacts[UI.chat], id = ct.id;
  const it = [];
  if (ct.type === 'dm' || ct.type === 'group') { it.push({ label: '✨ Запросить ответ', fn: () => requestReply(id) }); it.push({ label: '🔄 Перегенерировать ответ', fn: () => { const a = d.threads[id]; while (a.length && a[a.length - 1].from !== 'u') a.pop(); renderMsgs(); requestReply(id); } }); }
  if (ct.type === 'channel') it.push({ label: '✨ Сгенерировать пост', fn: () => askTopic() });
  if (ct.type !== 'saved') it.push({ label: '✏️ Изменить имя и фото', fn: () => formSheet(ct.type, ct) });
  it.push({ label: '🧹 Очистить историю', cls: 'danger', fn: () => { d.threads[id] = []; renderMsgs(); renderList(); save(); } });
  if (ct.type !== 'saved') it.push({ label: '🗑 Удалить чат', cls: 'danger', fn: () => delContact(id) });
  menuSheet(it);
}
function itemMenu(id) {
  const d = D(), ct = d.contacts[id]; if (!ct) return;
  const it = [];
  if (ct.type !== 'saved') it.push({ label: '✏️ Изменить имя и фото', fn: () => formSheet(ct.type, ct) });
  it.push({ label: '🧹 Очистить историю', cls: 'danger', fn: () => { d.threads[id] = []; renderList(); save(); } });
  if (ct.type !== 'saved') it.push({ label: '🗑 Удалить чат', cls: 'danger', fn: () => delContact(id) });
  menuSheet(it);
}
function delContact(id) {
  const d = D(); delete d.contacts[id]; delete d.threads[id]; delete d.unread[id];
  Object.values(d.contacts).forEach(c => { if (c.type === 'group') c.members = c.members.filter(x => x !== id); });
  closeChatView(); renderList(); updateBadge(); save();
}

/* ---------- images ---------- */
function pickImage(cb) { FILECB = cb; const f = $('#tgp-file'); f.value = ''; f.click(); }
function resizeImg(file, max, q = .82, mime = 'image/jpeg') {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res(cv.toDataURL(mime, q)); }; im.onerror = rej; im.src = r.result; };
    r.onerror = rej; r.readAsDataURL(file);
  });
}
async function uploadImg(dataUrl, tag, ext = 'jpg') {
  try {
    const c = ctx(), r = await fetch('/api/files/upload', { method: 'POST', headers: c.getRequestHeaders(), body: JSON.stringify({ name: `tgp_${tag}_${Date.now()}.${ext}`, data: dataUrl.split(',')[1] }) });
    if (r.ok) { const j = await r.json(); if (j.path) return /^(https?:|\/)/.test(j.path) ? j.path : '/' + j.path; }
  } catch (e) { console.warn('[tgp] upload', e); }
  return dataUrl;
}
function attachPhoto() {
  pickImage(async file => {
    const url = await resizeImg(file, 1024);
    sheet({ title: 'Отправить фото', html: `<img class="tgp-prev" src="${url}"><div class="tgp-fld"><label>Подпись (необязательно)</label><textarea id="f-cap" rows="2"></textarea></div>
      <label class="tgp-chk"><input type="checkbox" id="f-ai" ${S().autoDescribe ? 'checked' : ''}> Пусть ИИ опишет картинку для персонажа</label>`,
      actions: [{ label: 'Отправить', cls: 'pri', fn: async sh => {
        const cap = $('#f-cap', sh).value.trim(), ai = $('#f-ai', sh).checked, ct = D().contacts[UI.chat], tid = ct.id;
        S().autoDescribe = ai; saveS();
        const path = await uploadImg(url, 'ph');
        const m = push(tid, { from: ct.type === 'channel' ? 'ch' : 'u', t: 'photo', url: path, text: cap, desc: cap || 'фото от пользователя' });
        if (ai) {
          m.ai = true;
          descP[m.id] = describeImage(url).then(t => { m.desc = t; m.aiok = true; })
            .catch(e => { console.warn('[tgp]', e); window.toastr?.warning('Не удалось описать картинку: ' + (e.message || e)); })
            .finally(() => { delete descP[m.id]; if (UI.chat === tid) renderMsgs(); save(); });
          if (UI.chat === tid) renderMsgs();
        }
        if (ct.type === 'dm' || ct.type === 'group') armAuto(tid);
      } }, { label: 'Отмена' }] });
  });
}
function frameBoxes(f) {
  return `<label class="tgp-chk"><input type="checkbox" id="f-fc" ${f.char ? 'checked' : ''}> Персонаж в кадре</label><label class="tgp-chk"><input type="checkbox" id="f-fu" ${f.user ? 'checked' : ''}> Я в кадре</label>
    <p style="font-size:12px;color:var(--sub);margin:4px 2px 0;line-height:1.4">Лишних людей в кадре не будет: если «Я в кадре» выключено, аватарка юзера для этого фото не отправляется.</p>`;
}
function photoSheet(tid, mid) {
  const m = (D().threads[tid] || []).find(x => x.id === mid); if (!m) return;
  const f = m.frame || defaultFrame(m);
  sheet({ title: 'Перерисовать фото', html: `<div class="tgp-fld"><label>Описание (промпт) — что нарисовать</label><textarea id="f-pp" rows="5">${esc(m.desc || '')}</textarea></div>${frameBoxes(f)}`,
    actions: [{ label: 'Нарисовать', cls: 'pri', fn: sh => {
      const desc = $('#f-pp', sh).value.trim(); if (!desc) { window.toastr?.warning('Введите описание'); return false; }
      m.desc = desc; m.frame = { char: $('#f-fc', sh).checked, user: $('#f-fu', sh).checked }; m.url = '';
      makeImage(tid, mid);
    } }, { label: 'Отмена' }] });
}
function drawNew() {
  const ct = D().contacts[UI.chat]; if (!ct) return;
  sheet({ title: 'Нарисовать фото по описанию', html: `<div class="tgp-fld"><label>Что на фото (персонаж увидит это описание)</label><textarea id="f-pp" rows="5" placeholder="например: я на кухне с чашкой кофе, утренний свет, селфи"></textarea></div>${frameBoxes({ char: false, user: true })}`,
    actions: [{ label: 'Нарисовать и отправить', cls: 'pri', fn: sh => {
      const desc = $('#f-pp', sh).value.trim(); if (!desc) { window.toastr?.warning('Введите описание'); return false; }
      const m = push(ct.id, { from: ct.type === 'channel' ? 'ch' : 'u', t: 'photo', desc, text: '', dr: true, frame: { char: $('#f-fc', sh).checked, user: $('#f-fu', sh).checked } });
      makeImage(ct.id, m.id);
      if (ct.type === 'dm' || ct.type === 'group') armAuto(ct.id);
    } }, { label: 'Отмена' }] });
}
function emojiPanel() {
  const p = $('#tgp-emoji'); if (!p) return;
  if (!p.hidden) { p.hidden = true; return; }
  p.hidden = false; renderEmoji();
}
function renderEmoji() {
  const p = $('#tgp-emoji'); if (!p) return;
  const tab = UI.etab || 'e';
  const head = `<div class="etabs"><button data-act="etab" data-v="e" class="${tab === 'e' ? 'on' : ''}">Эмодзи</button><button data-act="etab" data-v="s" class="${tab === 's' ? 'on' : ''}">Мои стикеры и мемы</button></div>`;
  if (tab === 'e') {
    const E = '😀😂🥹😍🥰😘😎🤔😏😒😢😭😡🤬🥺😴🤗🙄😱😳😐🙃😤😔😞😰🤢🤮🤡💩🤝👍👎👏🙏💪🔥❤️💔💋✨🎉🌹🍷☕🌙⭐🐱🐶👀💀🫶😌🥲😬🖕'.match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*/gu) || [];
    p.innerHTML = head + `<div class="grid">${E.map(e => `<button data-act="stk" data-e="${e}">${e}</button>`).join('')}</div>`;
  } else {
    const L = S().stickers;
    p.innerHTML = head + `<div class="grid s">${L.map(x => `<button data-act="cstk" data-id="${x.id}" class="${UI.stkMode || ''}" title="${esc(x.name)}"><img src="${esc(x.url)}"></button>`).join('')}<button data-act="addstk" class="add">＋</button></div>
      <div class="hint">${L.length ? ({ del: 'Режим удаления: нажмите на стикер', edit: 'Режим правки: нажмите на стикер' }[UI.stkMode] || 'Нажмите — отправить') + ' · <a data-act="editstk">' + (UI.stkMode === 'edit' ? 'готово' : 'изменить') + '</a> · <a data-act="delstk">' + (UI.stkMode === 'del' ? 'готово' : 'удалить') + '</a>' : 'Добавьте картинки, гифки, мемы. Персонаж увидит название и описание — ИИ может написать их за вас'}</div>`;
  }
}
async function addSticker(file) {
  if (file.size > 6e6) return window.toastr?.warning('Файл больше 6 МБ');
  const isGif = /gif$/i.test(file.type);
  let url, ext = 'png';
  if (isGif) { url = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(file); }); ext = 'gif'; }
  else { url = await resizeImg(file, 512, .9, 'image/png'); }
  stickerForm(url, ext);
}
function stickerForm(url, ext, ex) {
  TMP.stk = url;
  sheet({ title: ex ? 'Изменить стикер' : 'Новый стикер', html: `<img class="tgp-prev" style="max-height:26vh" src="${esc(url)}">
    <div class="tgp-fld"><label>Название (коротко — по нему персонаж выбирает стикер)</label><input id="f-sn" value="${esc(ex?.name || '')}" placeholder="например: открытка «Отличного дня»"></div>
    <div class="tgp-fld"><label>Описание для персонажа (что на картинке, какой текст, что значит)</label><textarea id="f-sd" rows="4">${esc(ex?.desc || '')}</textarea></div>
    <button class="tgp-link" data-act="descstk">✨ Описать с помощью ИИ</button>`,
    actions: [{ label: ex ? 'Сохранить' : 'Добавить', cls: 'pri', fn: async sh => {
      const name = $('#f-sn', sh).value.trim(), desc = $('#f-sd', sh).value.trim();
      if (!name) { window.toastr?.warning('Введите название'); return false; }
      if (ex) { ex.name = name; ex.desc = desc; } else S().stickers.push({ id: uid(), name, desc, url: await uploadImg(url, 'stk', ext) });
      saveS(); UI.etab = 's'; renderEmoji();
    } }, { label: 'Отмена' }] });
}
async function toDataUrl(u) {
  if (String(u).startsWith('data:')) return u;
  const b = await (await fetch(u)).blob();
  return await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b); });
}
function plugMenu() {
  const s = S(), P = profiles(), IP = iigProfiles(), B = imgBuckets();
  const nm = (id, list, def) => list.find(p => p.id === id)?.name || def;
  const cur = B.find(b => b.key === s.imgSource);
  const row = (t, curv, act, extra = '') => `<div class="tgp-sr"><div><b>${t}</b><small>${esc(curv)}</small>${extra}</div><button class="tgp-link" data-act="${act}">Изменить</button></div>`;
  sheet({ title: 'Подключения', html: `<div class="tgp-grp" style="margin:0">` +
      row('Ответы персонажей', nm(s.profile, P, 'Текущее подключение ST'), 'plug-text') +
      row('ИИ, который смотрит на картинки', nm(s.visionProfile, P, 'Тот же, что отвечает в переписке'), 'plug-vision') +
      row('Картинко-расширение', cur ? bucketLabel(cur) : (s.imgSource ? s.imgSource : 'Определять автоматически'), 'plug-src', '<small id="tgp-imgstat">ищу расширение картинок…</small>') +
      row('Профиль картинко-расширения', nm(s.imgProfile, IP, 'Как в основном чате'), 'plug-draw') +
    `</div><p style="font-size:12px;color:var(--sub);margin:10px 4px 0;line-height:1.4">Телефон ключи не хранит. Для расширений без модуля (например SLAY) он берёт ключ из их настроек на время запроса, только с вашего разрешения.</p>`,
    actions: [{ label: 'Проверить расширение картинок', fn: async () => { IMGX = null; plugMenu(); return false; } }, { label: 'Готово' }] });
  const mark = eng => { const e = $('#tgp-imgstat'); if (!e) return; e.textContent = !eng ? '⚠️ Не найдено — рисую через /sd' : eng.kind === 'module' ? '✅ Модуль: ' + (eng.mod.folder) : '✅ Встроенный драйвер' + (s.imgKeyOk ? '' : ' — спросит разрешение при первом рисовании'); };
  pickEngine().then(mark).catch(err => { const e = $('#tgp-imgstat'); if (e) e.textContent = '⚠️ ' + (err.message || err); });
}
function srcMenu() {
  const s = S(), B = imgBuckets();
  if (!B.length) return sheet({ title: 'Картинко-расширение', html: '<p style="font-size:14px;line-height:1.5;color:var(--sub)">Расширения картинок со своими настройками не найдены. Установите и настройте его (например sillyimages), потом нажмите «Проверить расширение картинок».</p>', actions: [{ label: 'Назад', fn: () => { plugMenu(); } }] });
  menuSheet([{ label: (s.imgSource ? '' : '● ') + 'Определять автоматически', fn: () => { s.imgSource = ''; s.imgProfile = ''; saveS(); plugMenu(); } },
    ...B.map(b => ({ label: (s.imgSource === b.key ? '● ' : '') + bucketLabel(b), fn: () => { s.imgSource = b.key; s.imgProfile = ''; saveS(); plugMenu(); } }))]);
}
function textMenu() {
  const s = S(), P = profiles();
  if (!P.length) return sheet({ title: 'Ответы персонажей', html: '<p style="font-size:14px;line-height:1.5;color:var(--sub)">Профилей текста пока нет. Настройте API в ST, затем в Extensions → Connection Profiles нажмите «Create». Профиль сохранит ключ и модель и появится здесь — телефон сможет писать через другую модель, не трогая основной чат.</p>', actions: [{ label: 'Назад', fn: () => { plugMenu(); } }] });
  menuSheet([{ label: (s.profile ? '' : '● ') + 'Текущее подключение ST', fn: () => { s.profile = ''; saveS(); plugMenu(); } },
    ...P.map(p => ({ label: (s.profile === p.id ? '● ' : '') + p.name + (p.model ? ' · ' + p.model : ''), fn: () => { s.profile = p.id; saveS(); plugMenu(); } }))]);
}
function visionMenu() {
  const s = S(), P = profiles();
  menuSheet([{ label: (s.visionProfile ? '' : '● ') + 'Тот же, что отвечает в переписке', fn: () => { s.visionProfile = ''; saveS(); plugMenu(); } },
    ...P.map(p => ({ label: (s.visionProfile === p.id ? '● ' : '') + p.name + (p.model ? ' · ' + p.model : ''), fn: () => { s.visionProfile = p.id; saveS(); plugMenu(); } }))]);
}
function imgPlugMenu() {
  const s = S(), P = iigProfiles();
  if (!P.length) return sheet({ title: 'Рисование фото', html: '<p style="font-size:14px;line-height:1.5;color:var(--sub)">Профили расширения для картинок (например sillyimages) не найдены. Если оно установлено, создайте профиль в его настройках (Extensions → Генерация картинок), и он появится здесь. Пока телефон рисует через то, что выбрано там сейчас.</p>', actions: [{ label: 'Назад', fn: () => { plugMenu(); } }] });
  menuSheet([{ label: (s.imgProfile ? '' : '● ') + 'Как в основном чате', fn: () => { s.imgProfile = ''; saveS(); plugMenu(); } },
    ...P.map(p => ({ label: (s.imgProfile === p.id ? '● ' : '') + p.name, fn: () => { s.imgProfile = p.id; saveS(); plugMenu(); } }))]);
}

/* ---------- forms ---------- */
function formSheet(type, ct) {
  const d = D(), edit = !!ct;
  const f = Object.assign({ avatar: '', name: '', bio: '', desc: '', members: [], owner: 'u', subs: rnd(800, 5000), status: 'в сети', charAvatar: '' }, ct || {});
  TMP = { avatar: f.avatar };
  const dms = Object.values(d.contacts).filter(c => c.type === 'dm');
  const chars = (ctx().characters || []).slice(0, 400);
  const fld = (l, h) => `<div class="tgp-fld"><label>${l}</label>${h}</div>`;
  let h = `<div class="tgp-avrow"><div id="tgp-avprev">${avatar({ ...f, name: f.name || '?', type: 'x' }, 64)}</div><span><button class="tgp-link" data-act="pickav">Выбрать фото</button><button class="tgp-link" data-act="avclear">Убрать</button></span></div>` +
    fld('Название', `<input id="f-name" value="${esc(f.name)}" placeholder="${type === 'dm' ? 'Имя' : 'Название'}">`);
  if (type === 'dm') h += fld('Кто это и как пишет (для ИИ)', `<textarea id="f-bio" rows="4" placeholder="Описание, стиль переписки…">${esc(f.bio)}</textarea>`) +
    fld('Карточка персонажа из ST', `<select id="f-char"><option value="">— нет —</option>${chars.map(c => `<option value="${esc(c.avatar)}" ${c.avatar === f.charAvatar ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`) +
    fld('Статус', `<input id="f-status" value="${esc(f.status)}">`);
  if (type === 'group') h += fld('Участники', dms.length ? dms.map(c => `<label class="tgp-chk"><input type="checkbox" class="f-mem" value="${c.id}" ${f.members.includes(c.id) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('') : '<small>Сначала создайте контакты</small>');
  if (type === 'channel') h += fld('Описание', `<textarea id="f-desc" rows="3" placeholder="О чём канал">${esc(f.desc)}</textarea>`) +
    fld('Автор', `<select id="f-owner"><option value="u">Я (публикую сам)</option>${dms.map(c => `<option value="${c.id}" ${f.owner === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`) +
    fld('Подписчиков', `<input id="f-subs" type="number" min="0" value="${f.subs}">`);
  sheet({ title: (edit ? 'Изменить ' : 'Новый ') + { dm: 'контакт', group: 'группу', channel: 'канал' }[type], html: h, actions: [
    { label: edit ? 'Сохранить' : 'Создать', cls: 'pri', fn: sh => {
      const name = $('#f-name', sh).value.trim(); if (!name) { window.toastr?.warning('Введите название'); return false; }
      const id = edit ? ct.id : uid(), o = Object.assign(ct || { id, type, created: now() }, { name, avatar: TMP.avatar });
      if (type === 'dm') { o.bio = $('#f-bio', sh).value.trim(); o.status = $('#f-status', sh).value.trim() || 'в сети'; o.charAvatar = $('#f-char', sh).value;
        if (o.charAvatar && !o.avatar) o.avatar = '/thumbnail?type=avatar&file=' + encodeURIComponent(o.charAvatar); }
      if (type === 'group') o.members = [...sh.querySelectorAll('.f-mem:checked')].map(x => x.value);
      if (type === 'group' && !o.members.length) { window.toastr?.warning('Выберите участников'); return false; }
      if (type === 'channel') { o.desc = $('#f-desc', sh).value.trim(); o.owner = $('#f-owner', sh).value; o.subs = Number($('#f-subs', sh).value) || 0; }
      d.contacts[id] = o; d.threads[id] = d.threads[id] || []; save(); renderList();
      if (edit && UI.chat === id) openChat(id); else if (!edit) openChat(id);
    } }, ...(edit ? [{ label: 'Удалить', cls: 'danger', fn: () => delContact(ct.id) }] : []), { label: 'Отмена' }] });
}
function newMenu() { menuSheet([{ label: '👤 Новый контакт', fn: () => formSheet('dm') }, { label: '👥 Новая группа', fn: () => formSheet('group') }, { label: '📢 Новый канал', fn: () => formSheet('channel') }]); }

/* ---------- settings tab ---------- */
function settingsHTML() {
  const s = S(), P = profiles();
  const sel = (k, o) => `<select data-set="${k}">${o.map(([v, l]) => `<option value="${v}" ${s[k] === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const chk = k => `<input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''}>`;
  const num = (k, a, b) => `<input type="number" data-set="${k}" min="${a}" max="${b}" value="${s[k]}">`;
  const rng = (k, a, b, st) => `<input type="range" data-set="${k}" min="${a}" max="${b}" step="${st}" value="${s[k]}">`;
  const col = (k, def) => `<input type="color" data-set="${k}" value="${s[k] || def}">`;
  const prof = (k, first) => `<select data-set="${k}"><option value="">${first}</option>${P.map(p => `<option value="${esc(p.id)}" ${s[k] === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`;
  const r = (l, c, sub) => `<div class="tgp-sr"><div><b>${l}</b>${sub ? `<small>${sub}</small>` : ''}</div>${c}</div>`;
  const grp = (t, rows) => `<div class="tgp-sg">${t}</div><div class="tgp-grp">${rows}</div>`;
  return `<div class="tgp-me"><div id="tgp-meav">${avatar({ name: userName(), avatar: s.myAvatar, type: 'x' }, 64)}</div><div class="tgp-me-b"><input data-set="myName" value="${esc(s.myName)}" placeholder="${esc(ctx().name1 || 'Ваше имя')}"><div><button class="tgp-link" data-act="myav">Сменить фото</button><button class="tgp-link" data-act="myavclear">Убрать</button></div></div></div>` +
    grp('Оформление', r('Тема', sel('theme', [['night', 'Ночная синяя'], ['graphite', 'Графит'], ['light', 'Светлая']])) +
      r('Цвет акцента', col('cAcc', '#5eb5f7')) + r('Мои сообщения', col('cOut', '#2b5278')) + r('Сообщения собеседника', col('cIn', '#182533')) +
      r('Размер текста', rng('fs', 13, 20, .5)) + r('Скругление', rng('rad', 6, 24, 1)) +
      r('Фон чата', sel('wallpreset', [['', 'Однотонный'], ['dusk', 'Сумерки'], ['forest', 'Лес'], ['rose', 'Роза'], ['ink', 'Чернила'], ['sand', 'Песок']])) +
      r('Своё фото на фон', `<span><button class="tgp-link" data-act="wall">Загрузить</button><button class="tgp-link" data-act="wallclear">Убрать</button></span>`) +
      r('Затемнение своего фона', rng('wallDim', 0, 80, 5)) + r('Рамка телефона (ПК)', chk('frame')) + r('Плавающая кнопка', chk('showFab')) +
      `<div class="tgp-sr"><button class="tgp-link" data-act="lookreset">Сбросить оформление</button></div>`) +
    grp('ИИ для переписки и описания картинок', r('Все подключения в одном окне', `<button class="tgp-link" data-act="plug">Открыть</button>`, 'То же, что кнопка 🔌 вверху') +
      r('ИИ для ответов в переписке', prof('profile', 'Текущее подключение ST'), 'Профили — Extensions → Connection Profiles') +
      r('ИИ, который описывает присланные вами картинки', prof('visionProfile', 'Тот же, что отвечает в переписке'), 'Нужна модель, которая видит изображения. Это не рисование') +
      r('Описывать мои картинки', chk('autoDescribe'), 'Персонаж узнает, что на фото или меме')) +
    grp('Рисование фото', r('Картинко-расширение', `<select data-set="imgSource"><option value="">Определять автоматически</option>${imgBuckets().map(b => `<option value="${esc(b.key)}" ${s.imgSource === b.key ? 'selected' : ''}>${esc(bucketLabel(b))}</option>`).join('')}</select>`, 'Если установлено несколько — выберите нужное') +
      r('Профиль картинко-расширения', `<select data-set="imgProfile"><option value="">Как в основном чате</option>${iigProfiles().map(p => `<option value="${esc(p.id)}" ${s.imgProfile === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`, 'Профили выбранного расширения. Ключи остаются в нём') +
      r('Разрешить брать ключ из настроек расширения', chk('imgKeyOk'), 'Нужно только для расширений без модуля (например SLAY): телефон отправит запрос на их адрес с их ключом') +
      r('Сразу рисовать фото персонажа', chk('autoImg'), 'Иначе фото рисуется по нажатию на заглушку') +
      r('Кто в кадре', sel('imgFrame', [['auto', 'Решать по описанию'], ['off', 'Не вмешиваться']]), 'По умолчанию на фото персонажа только он; юзер — если назван в описании. Можно менять для каждого фото кнопкой «Перерисовать»') +
      r('Соотношение сторон фото', sel('imgAspect', [['', 'По умолчанию'], ['1:1', '1:1'], ['3:4', '3:4'], ['4:3', '4:3'], ['2:3', '2:3'], ['9:16', '9:16'], ['16:9', '16:9']])) +
      r('Папка расширения картинок', `<input data-set="imgFolder" value="${esc(s.imgFolder)}" placeholder="авто">`, 'Заполнять только если авто не нашло') +
      r('Стиль картинок', `<input data-set="imgStyle" value="${esc(s.imgStyle)}" placeholder="например: anime">`)) +
    grp('Ответы персонажей', r('Автоответ через, сек', num('autoDelay', 0, 120), '0 — только по кнопке ✨. Пока пишете, таймер ждёт') +
      r('Сообщений в ответе: от', num('minMsgs', 1, 10)) + r('до', num('maxMsgs', 1, 12)) + r('Эффект «печатает…»', chk('typing')) +
      r('Реакции персонажей', sel('reactMode', [['rare', 'Редко'], ['some', 'Иногда'], ['often', 'Часто'], ['off', 'Выключены']]), 'Ставят по ситуации, а не на каждое сообщение') +
      r('Контекст', sel('ctxMode', [['quiet', 'Карточка + чат ST'], ['raw', 'Только карточка и хвост RP']]), 'Второй вариант не тянет стиль основного промпта') +
      r('Язык сообщений', `<input data-set="lang" value="${esc(s.lang)}" placeholder="как в RP">`) +
      `<div class="tgp-fld pad"><label>Доп. инструкция по стилю</label><textarea data-set="style" rows="3" placeholder="например: пишут без заглавных букв, редко ставят точки">${esc(s.style)}</textarea></div>`) +
    grp('Связь с ролевой', r('Передавать переписку в RP', chk('inject'), 'Последние сообщения видны основному чату') + r('Сколько сообщений', num('injectN', 1, 30)) +
      r('Сообщения из РП → в телефон', sel('rpToPhone', [['tag', 'Включено'], ['off', 'Выключено']]), 'Если персонаж в РП пишет [tg: текст], это придёт сюда') +
      r('Время в сюжете', `<input type="time" id="tgp-clk" value="${tm(now())}"> <button class="tgp-link" data-act="clkreset">Реальное</button>`) +
      r('Хранение', sel('scope', [['chat', 'Отдельно для каждого чата ST'], ['global', 'Общее для всех']]))) +
    grp('Данные', r('Версия расширения', `<span>${VERSION}</span>`) + `<div class="tgp-sr"><button class="tgp-link" data-act="export">Экспорт</button><button class="tgp-link" data-act="import">Импорт</button><button class="tgp-link dng" data-act="wipe">Стереть всё</button></div>`) + '<div style="height:30px"></div>';
}
function setField(el) {
  const k = el.dataset.set; if (!k) return;
  const v = el.type === 'checkbox' ? el.checked : (el.type === 'number' || el.type === 'range') ? Number(el.value) : el.value;
  S()[k] = v; saveS(); applyLook();
  if (k === 'scope') { ensureInit(); closeChatView(); renderMain(); refreshInject(); }
  if (k === 'inject' || k === 'injectN' || k === 'rpToPhone') refreshInject();
  if (k === 'imgFolder') IMGX = null;
  if (k === 'imgSource') { S().imgProfile = ''; saveS(); renderList(); }
}
function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

/* ---------- events ---------- */
function act(name, el, ev) {
  const id = el.dataset.id, v = el.dataset.v;
  switch (name) {
    case 'close': return closePhone();
    case 'tab': UI.tab = v; UI.search = ''; return renderMain();
    case 'open': return openChat(id);
    case 'back': return closeChatView();
    case 'newmenu': return newMenu();
    case 'chatmenu': return chatMenu();
    case 'editct': { const ct = D().contacts[UI.chat]; if (ct && ct.type !== 'saved') formSheet(ct.type, ct); return; }
    case 'go': return goAction();
    case 'newpost': return askTopic();
    case 'attach': return menuSheet([{ label: '🖼 Фото с устройства', fn: () => attachPhoto() }, { label: '🎨 Нарисовать фото по описанию', fn: () => drawNew() }]);
    case 'repaint': return photoSheet(UI.chat, id);
    case 'emoji': return emojiPanel();
    case 'etab': UI.etab = v; return renderEmoji();
    case 'addstk': return pickImage(addSticker);
    case 'delstk': UI.stkMode = UI.stkMode === 'del' ? '' : 'del'; return renderEmoji();
    case 'editstk': UI.stkMode = UI.stkMode === 'edit' ? '' : 'edit'; return renderEmoji();
    case 'cstk': {
      const x = S().stickers.find(q => q.id === id); if (!x) return;
      if (UI.stkMode === 'del') { S().stickers = S().stickers.filter(q => q.id !== id); saveS(); return renderEmoji(); }
      if (UI.stkMode === 'edit') return stickerForm(x.url, 'png', x);
      const ct = D().contacts[UI.chat]; push(ct.id, { from: ct.type === 'channel' ? 'ch' : 'u', t: 'sticker', text: x.name, url: x.url, desc: x.desc }); if (ct.type === 'dm' || ct.type === 'group') armAuto(ct.id); return;
    }
    case 'img': return makeImage(UI.chat, id);
    case 'plug': return plugMenu();
    case 'plug-text': return textMenu();
    case 'plug-vision': return visionMenu();
    case 'plug-draw': return imgPlugMenu();
    case 'plug-src': return srcMenu();
    case 'avclear': TMP.avatar = ''; $('#tgp-avprev').innerHTML = avatar({ name: $('#f-name')?.value || '?', avatar: '', type: 'x' }, 64); return;
    case 'myav': return pickImage(async f => { S().myAvatar = await uploadImg(await resizeImg(f, 256), 'me'); saveS(); const e = $('#tgp-meav'); if (e) e.innerHTML = avatar({ name: userName(), avatar: S().myAvatar, type: 'x' }, 64); });
    case 'myavclear': S().myAvatar = ''; saveS(); { const e = $('#tgp-meav'); if (e) e.innerHTML = avatar({ name: userName(), avatar: '', type: 'x' }, 64); } return;
    case 'lookreset': Object.assign(S(), { cAcc: '', cOut: '', cIn: '', fs: 15.5, rad: 18, wallpreset: '', wallDim: 0 }); saveS(); applyLook(); return renderList();
    case 'descstk': {
      const inp = $('#f-sn'), ta = $('#f-sd'); if (!inp || !ta || !TMP.stk) return;
      ta.placeholder = 'смотрю на картинку…';
      return toDataUrl(TMP.stk).then(u => describeImage(u, true)).then(t => {
        const L = t.split(/\n+/).map(x => x.replace(/^(title|название|description|описание|line \d)\s*[:：.-]\s*/i, '').replace(/^(["«“])(.*)(["»”])$/, '$2').trim()).filter(Boolean);
        if (!L.length) return;
        inp.value = clip(L[0], 60); ta.value = L.length > 1 ? L.slice(1).join(' ') : L[0];
      }).catch(e => window.toastr?.error('Не удалось описать: ' + (e.message || e))).finally(() => { ta.placeholder = ''; });
    }
    case 'stk': { const ct = D().contacts[UI.chat]; push(ct.id, { from: ct.type === 'channel' ? 'ch' : 'u', t: 'sticker', text: el.dataset.e }); if (ct.type === 'dm' || ct.type === 'group') armAuto(ct.id); return; }
    case 'replyclear': UI.replyTo = null; UI.editing = null; renderReplyBar(); { const ta = $('#tgp-input'); if (ta) { ta.value = ''; updateGo(); } } return;
    case 'react': return react(id, el.dataset.e);
    case 'voice': UI.voice[id] = !UI.voice[id]; return renderMsgs();
    case 'jump': { const t = $(`.tgp-row[data-id="${id}"]`); if (t) { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1200); } return; }
    case 'zoom': return sheet({ html: `<img class="tgp-prev" src="${esc(el.getAttribute('src'))}">`, actions: [{ label: 'Закрыть' }] });
    case 'sheetclose': return closeSheet();
    case 'pickav': return pickImage(async f => { TMP.avatar = await uploadImg(await resizeImg(f, 256), 'av'); $('#tgp-avprev').innerHTML = avatar({ name: $('#f-name')?.value || '?', avatar: TMP.avatar, type: 'x' }, 64); });
    case 'wall': return pickImage(async f => { S().wallpaper = await uploadImg(await resizeImg(f, 1600, .8), 'wall'); saveS(); applyLook(); });
    case 'wallclear': S().wallpaper = ''; saveS(); return applyLook();
    case 'clkreset': S().offset = 0; saveS(); return renderList();
    case 'export': return download('tg-phone-data.json', JSON.stringify(D(), null, 1));
    case 'import': return importData();
    case 'wipe': return sheet({ title: 'Стереть все чаты телефона?', actions: [{ label: 'Стереть', cls: 'danger', fn: () => { const h = holder(); delete h.obj[h.key]; ensureInit(); closeChatView(); renderMain(); updateBadge(); save(); } }, { label: 'Отмена' }] });
  }
}
function bindEvents(el, fab, bn) {
  let lpFired = false;
  el.addEventListener('click', ev => {
    if (lpFired) { lpFired = false; return; }
    if (ev.target === el) return closePhone();
    const sa = ev.target.closest('[data-sa]');
    if (sa) { const a = SHEET[+sa.dataset.sa], id0 = SID; Promise.resolve(a?.fn?.($('#tgp-sheet .tgp-card'))).then(r => { if (r !== false && SID === id0) closeSheet(); }); return; }
    const t = ev.target.closest('[data-act]'); if (t) act(t.dataset.act, t, ev);
  });
  el.addEventListener('input', ev => {
    const t = ev.target;
    if (t.id === 'tgp-input') { updateGo(); if (UI.chat && pending[UI.chat] && t.value.trim()) armAuto(UI.chat); }
    else if (t.id === 'tgp-q') { UI.search = t.value; renderList(); }
  });
  el.addEventListener('change', ev => {
    const t = ev.target;
    if (t.dataset.set) setField(t);
    else if (t.id === 'tgp-clk' && t.value) { const [h, m] = t.value.split(':').map(Number), n = new Date(), g = new Date(n); g.setHours(h, m, 0, 0); S().offset = g - n; saveS(); tickClock(); }
    else if (t.id === 'tgp-file' && t.files[0]) { const cb = FILECB; FILECB = null; cb?.(t.files[0]); }
  });
  el.addEventListener('keydown', ev => {
    if (ev.target.id === 'tgp-input' && ev.key === 'Enter' && !ev.shiftKey && !matchMedia('(pointer: coarse)').matches) { ev.preventDefault(); sendText(); }
  });
  let lp, moved;
  el.addEventListener('pointerdown', ev => {
    lpFired = false;
    const r = ev.target.closest('.tgp-row'), it = ev.target.closest('.tgp-item'); if (!r && !it) return; moved = false;
    lp = setTimeout(() => { if (!moved) { lpFired = true; r ? msgMenu(r.dataset.id) : itemMenu(it.dataset.id); } }, 450);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(e => el.addEventListener(e, () => clearTimeout(lp)));
  el.addEventListener('pointermove', () => { moved = true; });
  el.addEventListener('contextmenu', ev => { const r = ev.target.closest('.tgp-row'), it = ev.target.closest('.tgp-item'); if (r) { ev.preventDefault(); msgMenu(r.dataset.id); } else if (it) { ev.preventDefault(); itemMenu(it.dataset.id); } });
  el.addEventListener('dblclick', ev => { const r = ev.target.closest('.tgp-row'); if (r) react(r.dataset.id, '❤️'); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && UI.open) { if ($('#tgp-sheet.on')) closeSheet(); else closePhone(); } });
  bn.addEventListener('click', () => { bn.classList.remove('show'); openPhone(bn.dataset.id); });
  let sx, sy, ox, oy, drag;
  fab.addEventListener('pointerdown', ev => { fab.setPointerCapture(ev.pointerId); sx = ev.clientX; sy = ev.clientY; ox = fab.offsetLeft; oy = fab.offsetTop; drag = false; });
  fab.addEventListener('pointermove', ev => {
    if (!fab.hasPointerCapture(ev.pointerId)) return;
    if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) drag = true;
    if (drag) { fab.style.left = clamp(ox + ev.clientX - sx, 4, innerWidth - 60) + 'px'; fab.style.top = clamp(oy + ev.clientY - sy, 4, innerHeight - 60) + 'px'; }
  });
  fab.addEventListener('pointerup', ev => {
    if (drag) { S().fabX = fab.offsetLeft; S().fabY = fab.offsetTop; saveS(); } else if (UI.open) closePhone(); else openPhone();
  });
  addEventListener('resize', applyLook);
}
// импорт JSON — отдельным input, чтобы не путать с картинками
function importData() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json';
  i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (!j.contacts) throw 0; const h = holder(); h.obj[h.key] = j; closeChatView(); renderMain(); updateBadge(); save(); } catch { window.toastr?.error('Не удалось прочитать файл'); } };
  i.click();
}

/* ---------- ST settings panel & boot ---------- */
function mountPanel(tries = 0) {
  const host = $('#extensions_settings2') || $('#extensions_settings');
  if (!host) return tries < 40 ? setTimeout(() => mountPanel(tries + 1), 1000) : 0;
  if ($('#tgp_ext')) return;
  const w = document.createElement('div'); w.id = 'tgp_ext'; w.className = 'extension_container';
  w.innerHTML = `<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>Telegram Phone</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div>
    <div class="inline-drawer-content"><label class="checkbox_label"><input type="checkbox" id="tgp_enabled"><span>Включено</span></label>
    <div class="menu_button" id="tgp_open">Открыть телефон</div><small>Остальные настройки — внутри телефона, вкладка «Настройки».</small></div></div>`;
  host.appendChild(w);
  const cb = $('#tgp_enabled'); cb.checked = S().enabled;
  cb.onchange = () => { S().enabled = cb.checked; saveS(); if (!cb.checked) closePhone(); applyLook(); refreshInject(); };
  $('#tgp_open').onclick = () => openPhone();
}
function onChat() {
  try { ensureInit(); } catch (e) { console.warn(e); }
  for (const k in typing) delete typing[k];
  UI.chat = null; $('#tgp-chat')?.classList.remove('on'); $('#tgp-main')?.classList.remove('away');
  if (UI.open) renderMain(); updateBadge(); refreshInject();
}
function boot() {
  if (!window.SillyTavern?.getContext) return setTimeout(boot, 500);
  buildDom(); mountPanel(); ensureInit(); updateBadge(); refreshInject();
  const c = ctx();
  c.eventSource?.on(c.eventTypes.CHAT_CHANGED, onChat);
  c.eventSource?.on(c.eventTypes.CHARACTER_MESSAGE_RENDERED || c.eventTypes.MESSAGE_RECEIVED, onRpMessage);
  ['MESSAGE_DELETED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED'].forEach(n => { if (c.eventTypes[n]) c.eventSource?.on(c.eventTypes[n], () => setTimeout(reconcileRp, 350)); });
  window.tgPhone = { open: openPhone, close: closePhone, importData };
}
boot();
})();
