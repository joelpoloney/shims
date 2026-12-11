// Chat rooms on any site, backed by a Supabase project the group runs itself.
// Rooms can be pinned to a site or a page; live updates come from api.db subscribe.

const P = 'swc';
const CSS = `
.${P}-wrap{all:initial;position:fixed;right:20px;bottom:20px;z-index:2147483646;font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#e8e8ea;-webkit-font-smoothing:antialiased}
.${P}-wrap *{box-sizing:border-box;font:inherit;color:inherit;margin:0;padding:0;border:0;background:none;letter-spacing:normal;text-transform:none}
.${P}-bubble{display:flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 14px;border-radius:22px;background:#1c1c21;box-shadow:0 6px 24px rgba(0,0,0,.28),0 0 0 1px rgba(255,255,255,.08);cursor:pointer;font-weight:600}
.${P}-bubble:hover{background:#26262c}
.${P}-dot{width:8px;height:8px;border-radius:50%;background:#7c7c86}
.${P}-dot.${P}-live{background:#3ecf8e}
.${P}-count{min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#ff5a4f;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center}
.${P}-panel{width:340px;height:480px;display:flex;flex-direction:column;border-radius:14px;background:#16161a;box-shadow:0 12px 40px rgba(0,0,0,.35),0 0 0 1px rgba(255,255,255,.08);overflow:hidden}
.${P}-head{display:flex;align-items:center;gap:8px;padding:12px 12px 12px 14px;border-bottom:1px solid rgba(255,255,255,.07)}
.${P}-title{flex:1;min-width:0;font-weight:650;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${P}-sub{display:block;font-weight:400;font-size:11px;color:#8d8d97;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${P}-icon{width:28px;height:28px;border-radius:7px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#a9a9b3;font-size:15px}
.${P}-icon:hover{background:rgba(255,255,255,.08);color:#fff}
.${P}-body{flex:1;overflow-y:auto;padding:8px}
.${P}-section{padding:10px 6px 4px;font-size:11px;font-weight:600;color:#8d8d97}
.${P}-room{display:flex;align-items:center;gap:10px;padding:9px 8px;border-radius:9px;cursor:pointer}
.${P}-room:hover{background:rgba(255,255,255,.06)}
.${P}-room-name{flex:1;min-width:0;font-weight:600}
.${P}-empty{padding:28px 16px;text-align:center;color:#8d8d97}
.${P}-msg{padding:5px 6px}
.${P}-meta{font-size:11px;color:#8d8d97}
.${P}-author{font-weight:650;color:#e8e8ea;margin-right:6px}
.${P}-text{white-space:pre-wrap;word-wrap:break-word}
.${P}-pending{opacity:.55}
.${P}-link{display:block;margin-top:4px;padding:8px 10px;border-radius:9px;background:rgba(255,255,255,.06);text-decoration:none;cursor:pointer}
.${P}-link:hover{background:rgba(255,255,255,.1)}
.${P}-link-title{font-weight:600;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${P}-link-url{font-size:11px;color:#8d8d97;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${P}-wrap a.${P}-link,.${P}-wrap a.${P}-link:link,.${P}-wrap a.${P}-link:visited,.${P}-wrap a.${P}-link .${P}-link-title{color:#e8e8ea;text-decoration:none}
.${P}-wrap a.${P}-link .${P}-link-url{color:#8d8d97}
.${P}-iconbtn{display:flex;align-items:center;justify-content:center;width:36px;height:36px;flex:none;border-radius:9px;background:rgba(255,255,255,.08);color:#c9c9d1;cursor:pointer}
.${P}-iconbtn:hover{background:rgba(255,255,255,.14);color:#fff}
.${P}-iconbtn svg{width:18px;height:18px;display:block}
.${P}-foot{border-top:1px solid rgba(255,255,255,.07);padding:10px}
.${P}-row{display:flex;gap:8px;align-items:flex-end}
.${P}-input{flex:1;min-height:36px;max-height:110px;padding:8px 10px;border-radius:9px;background:#23232a;outline:none;resize:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.${P}-input:focus{box-shadow:inset 0 0 0 1px #3ecf8e}
.${P}-btn{display:flex;align-items:center;justify-content:center;height:36px;padding:0 14px;border-radius:9px;background:#3ecf8e;color:#0d1f17;font-weight:650;cursor:pointer;white-space:nowrap}
.${P}-btn:hover{background:#56dba0}
.${P}-btn2{display:flex;align-items:center;justify-content:center;height:36px;padding:0 12px;border-radius:9px;background:rgba(255,255,255,.08);font-weight:600;cursor:pointer;white-space:nowrap}
.${P}-btn2:hover{background:rgba(255,255,255,.14)}
.${P}-form{display:flex;flex-direction:column;gap:10px;padding:8px 6px}
.${P}-label{font-size:12px;font-weight:600;color:#b9b9c2}
.${P}-field{height:36px;padding:0 10px;border-radius:9px;background:#23232a;outline:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.${P}-field:focus{box-shadow:inset 0 0 0 1px #3ecf8e}
.${P}-choice{display:flex;align-items:center;gap:8px;padding:6px 2px;cursor:pointer}
.${P}-radio{width:14px;height:14px;border-radius:50%;box-shadow:inset 0 0 0 2px #6b6b75;flex:none}
.${P}-radio.${P}-on{box-shadow:inset 0 0 0 4px #3ecf8e}
.${P}-code{font-family:ui-monospace,Menlo,monospace;font-size:15px;letter-spacing:1px;padding:10px;border-radius:9px;background:#23232a;text-align:center;user-select:all}
.${P}-note{font-size:12px;color:#8d8d97}
.${P}-error{font-size:12px;color:#ff8a80}
.${P}-menu{position:absolute;right:12px;top:48px;min-width:190px;padding:6px;border-radius:10px;background:#23232a;box-shadow:0 8px 28px rgba(0,0,0,.4),0 0 0 1px rgba(255,255,255,.08)}
.${P}-item{padding:8px 10px;border-radius:7px;cursor:pointer}
.${P}-item:hover{background:rgba(255,255,255,.08)}
`;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls.split(' ').map((c) => `${P}-${c}`).join(' ');
  if (text !== undefined) n.textContent = text;
  return n;
}

function shareIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'].forEach((d) => {
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', d);
    svg.append(path);
  });
  return svg;
}

function inviteCode() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

function rowsOf(result) {
  if (!result || result.ok === false) return null;
  return Array.isArray(result.rows) ? result.rows : Array.isArray(result.data) ? result.data : [];
}

function hereUrl() {
  return location.origin + location.pathname + location.search;
}

function placeHere(place) {
  if (typeof place !== 'string') return false;
  if (place.startsWith('site:')) return location.hostname === place.slice(5);
  if (place.startsWith('page:')) return hereUrl().startsWith(place.slice(5));
  return false;
}

function placeLabel(place) {
  if (typeof place !== 'string') return 'Anywhere';
  if (place.startsWith('site:')) return place.slice(5);
  if (place.startsWith('page:')) {
    try {
      const u = new URL(place.slice(5));
      return u.hostname + u.pathname + u.search;
    } catch (e) {
      return place.slice(5);
    }
  }
  return 'Anywhere';
}

function clock(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return '';
  const now = new Date();
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toDateString() === now.toDateString() ? time : `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${time}`;
}

function errorText(error) {
  if (error === 'not-configured') return "Connect your chat server first: open this shim in Shim's sidebar and add the Supabase project under its settings.";
  if (error === 'live-unsupported') return 'This chat server does not support live updates.';
  if (error === 'approval-required') return 'Shim needs your approval for this chat server in its sidebar.';
  if (error === 'denied') return 'Access to the chat server was denied.';
  return `The chat server answered: ${error}`;
}

module.exports = function chatWidget({ api }) {
  const host = el('div');
  const style = document.createElement('style');
  style.textContent = CSS;
  const wrap = el('div', 'wrap');
  host.append(style, wrap);

  const store = (api.storage && api.storage.global) || api.storage;
  const db = api.db && typeof api.db.connection === 'function' ? api.db.connection('chat') : null;
  const liveOk = !!db && typeof db.from === 'function' && typeof db.from('rooms').select('id').subscribe === 'function';

  const s = {
    open: false, view: 'list', menu: false,
    name: '', joined: [], lastRead: {}, hidden: [],
    rooms: [], latest: {}, recentRows: [],
    roomId: null, messages: [], pending: [],
    error: '', formError: '', created: null,
    createPlace: 'site',
  };
  let dead = false;
  const stops = { rooms: null, recent: null, room: null };
  const stop = (k) => { if (stops[k]) { try { stops[k](); } catch (e) {} stops[k] = null; } };
  api.cleanup(() => { dead = true; Object.keys(stops).forEach(stop); });

  const get = async (k, d) => { try { const v = await store.get(`${P}:${k}`); return v === null || v === undefined ? d : v; } catch (e) { return d; } };
  const put = (k, v) => { try { store.set(`${P}:${k}`, v).catch(() => {}); } catch (e) {} };

  // ---- live data ----
  function watchRooms() {
    stop('rooms'); stop('recent');
    if (!liveOk || !s.joined.length) { s.rooms = []; s.recentRows = []; render(); return; }
    stops.rooms = db.from('rooms').select('id,name,place,invite_code').in('id', s.joined).subscribe((r) => {
      if (dead) return;
      const rows = rowsOf(r);
      if (!rows) { s.error = errorText(r && r.error); render(); return; }
      s.error = '';
      s.rooms = rows;
      render();
    });
    stops.recent = db.from('messages').select('id,room_id').in('room_id', s.joined)
      .order('id', { ascending: false }).limit(300).subscribe((r) => {
        if (dead) return;
        const rows = rowsOf(r);
        if (!rows) return;
        s.recentRows = rows;
        if (s.open && s.view === 'room' && s.roomId) markRead(s.roomId);
        render();
      });
  }

  function watchRoom(id) {
    stop('room');
    s.messages = []; s.pending = [];
    if (!liveOk || !id) return;
    stops.room = db.from('messages').select('id,room_id,author,body,link_url,link_title,created_at')
      .eq('room_id', id).order('id', { ascending: false }).limit(100).subscribe((r) => {
        if (dead || s.roomId !== id) return;
        const rows = rowsOf(r);
        if (!rows) { s.error = errorText(r && r.error); render(); return; }
        s.error = '';
        s.messages = rows.slice().reverse();
        const seen = new Set(s.messages.map((m) => `${m.author}\u0000${m.body || ''}\u0000${m.link_url || ''}`));
        s.pending = s.pending.filter((p) => !seen.has(`${p.author}\u0000${p.body || ''}\u0000${p.link_url || ''}`));
        markRead(id);
        renderMessages(true);
      });
  }

  function unread(roomId) {
    const last = s.lastRead[roomId] || 0;
    return s.recentRows.filter((m) => m.room_id === roomId && m.id > last && !(s.open && s.view === 'room' && s.roomId === roomId)).length;
  }

  function markRead(roomId) {
    const top = s.recentRows.concat(s.messages).filter((m) => m.room_id === roomId).reduce((a, m) => Math.max(a, m.id || 0), 0);
    if (top > (s.lastRead[roomId] || 0)) { s.lastRead[roomId] = top; put('lastRead', s.lastRead); }
  }

  // ---- actions ----
  async function send(body, link) {
    const row = { room_id: s.roomId, author: s.name, body: body || null, link_url: link ? link.url : null, link_title: link ? link.title : null };
    s.pending.push({ ...row, created_at: new Date().toISOString() });
    renderMessages(true);
    const r = await db.from('messages').insert(row);
    if (dead) return;
    if (!r || r.ok === false || r.changes === 0) {
      s.pending = s.pending.filter((p) => p.body !== row.body || p.link_url !== row.link_url);
      s.error = r && r.ok === false ? errorText(r.error) : 'The message was not saved.';
      render();
    }
  }

  async function createRoom(name, placeKind) {
    const place = placeKind === 'site' ? `site:${location.hostname}` : placeKind === 'page' ? `page:${hereUrl()}` : null;
    const code = inviteCode();
    const r = await db.from('rooms').insert({ name, place, invite_code: code, created_by: s.name }).select('id,name,place,invite_code');
    if (dead) return;
    const rows = rowsOf(r);
    if (!rows || !rows.length) { s.formError = r && r.ok === false ? errorText(r.error) : 'The room was not created.'; render(); return; }
    s.joined = s.joined.concat(rows[0].id);
    put('joined', s.joined);
    s.created = rows[0];
    s.view = 'created';
    watchRooms();
  }

  async function joinRoom(code) {
    const r = await db.from('rooms').select('id,name').eq('invite_code', code.trim().toLowerCase()).limit(1);
    if (dead) return;
    const rows = rowsOf(r);
    if (!rows) { s.formError = errorText(r && r.error); render(); return; }
    if (!rows.length) { s.formError = 'No room has that invite code.'; render(); return; }
    if (!s.joined.includes(rows[0].id)) { s.joined = s.joined.concat(rows[0].id); put('joined', s.joined); }
    openRoom(rows[0].id);
    watchRooms();
  }

  function leaveRoom(id) {
    s.joined = s.joined.filter((x) => x !== id);
    put('joined', s.joined);
    s.view = 'list'; s.roomId = null; stop('room');
    watchRooms();
  }

  function openRoom(id) {
    s.roomId = id; s.view = 'room'; s.menu = false; s.error = '';
    watchRoom(id);
    render();
  }

  function go(view) { s.view = view; s.menu = false; s.formError = ''; if (view !== 'room') { stop('room'); s.roomId = null; } render(); }

  // ---- rendering ----
  let msgBox = null;
  let composer = null;

  function head(title, sub, back, extra) {
    const h = el('div', 'head');
    if (back) { const b = el('div', 'icon', '‹'); b.style.fontSize = '22px'; b.onclick = back; h.append(b); }
    const t = el('div', 'title', title);
    if (sub) t.append(el('span', 'sub', sub));
    h.append(t);
    (extra || []).forEach((x) => h.append(x));
    const close = el('div', 'icon', '✕');
    close.title = 'Close';
    close.onclick = () => { s.open = false; s.menu = false; render(); };
    h.append(close);
    return h;
  }

  function roomRow(room) {
    const r = el('div', 'room');
    const n = el('div', 'room-name', room.name);
    n.append(el('span', 'sub', placeLabel(room.place)));
    r.append(n);
    const u = unread(room.id);
    if (u) r.append(el('span', 'count', String(u > 99 ? '99+' : u)));
    r.onclick = () => openRoom(room.id);
    return r;
  }

  function viewList(panel) {
    const add = el('div', 'icon', '+');
    add.title = 'New room';
    add.style.fontSize = '20px';
    add.onclick = () => go('new');
    const more = el('div', 'icon', '⋯');
    more.title = 'More';
    more.onclick = () => { s.menu = !s.menu; render(); };
    panel.append(head('Chat', s.name ? `You're ${s.name}` : '', null, [add, more]));
    const body = el('div', 'body');
    if (s.error) body.append(el('div', 'error', s.error));
    const here = s.rooms.filter((r) => placeHere(r.place));
    const rest = s.rooms.filter((r) => !placeHere(r.place));
    if (!s.rooms.length && !s.error) {
      const e = el('div', 'empty', s.joined.length ? 'Loading your rooms…' : 'No rooms yet. Start one, or join with an invite code.');
      body.append(e);
    }
    if (here.length) { body.append(el('div', 'section', 'On this page')); here.forEach((r) => body.append(roomRow(r))); }
    if (rest.length) { body.append(el('div', 'section', here.length ? 'Your other rooms' : 'Your rooms')); rest.forEach((r) => body.append(roomRow(r))); }
    panel.append(body);
    const foot = el('div', 'foot');
    const row = el('div', 'row');
    const nb = el('div', 'btn', 'New room'); nb.onclick = () => go('new');
    const jb = el('div', 'btn2', 'Join with code'); jb.onclick = () => go('join');
    row.append(nb, jb);
    foot.append(row);
    panel.append(foot);
    if (s.menu) {
      const m = el('div', 'menu');
      const rename = el('div', 'item', 'Change your name'); rename.onclick = () => go('name');
      const hide = el('div', 'item', `Hide on ${location.hostname}`);
      hide.onclick = () => { s.hidden = s.hidden.concat(location.hostname); put('hidden', s.hidden); s.menu = false; s.open = false; render(); };
      m.append(rename, hide);
      panel.append(m);
    }
  }

  function messageNode(m, pending) {
    const n = el('div', pending ? 'msg pending' : 'msg');
    const meta = el('div', 'meta');
    meta.append(el('span', 'author', m.author || '?'), document.createTextNode(pending ? 'sending…' : clock(m.created_at)));
    n.append(meta);
    if (m.body) n.append(el('div', 'text', m.body));
    if (m.link_url && /^https?:\/\//i.test(m.link_url)) {
      const a = el('a', 'link');
      a.href = m.link_url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.append(el('span', 'link-title', m.link_title || m.link_url), el('span', 'link-url', m.link_url));
      n.append(a);
    }
    return n;
  }

  function renderMessages(scroll) {
    if (!msgBox || s.view !== 'room') return;
    const atBottom = msgBox.scrollHeight - msgBox.scrollTop - msgBox.clientHeight < 40;
    msgBox.textContent = '';
    if (s.error) msgBox.append(el('div', 'error', s.error));
    if (!s.messages.length && !s.pending.length && !s.error) msgBox.append(el('div', 'empty', 'No messages yet. Say hi, or share the page you’re on.'));
    s.messages.forEach((m) => msgBox.append(messageNode(m, false)));
    s.pending.forEach((m) => msgBox.append(messageNode(m, true)));
    if (scroll || atBottom) msgBox.scrollTop = msgBox.scrollHeight;
  }

  function viewRoom(panel) {
    const room = s.rooms.find((r) => r.id === s.roomId);
    const more = el('div', 'icon', '⋯');
    more.title = 'More';
    more.onclick = () => { s.menu = !s.menu; render(); };
    panel.append(head(room ? room.name : 'Room', room ? placeLabel(room.place) : '', () => go('list'), [more]));
    msgBox = el('div', 'body');
    panel.append(msgBox);
    renderMessages(true);
    const foot = el('div', 'foot');
    const row = el('div', 'row');
    if (!composer) {
      composer = el('textarea', 'input');
      composer.rows = 1;
      composer.placeholder = 'Message';
      composer.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); submit(); }
      });
      composer.addEventListener('keyup', (e) => e.stopPropagation());
      composer.addEventListener('keypress', (e) => e.stopPropagation());
    }
    const submit = () => { const v = composer.value.trim(); if (!v) return; composer.value = ''; send(v.slice(0, 4000)); };
    const share = el('div', 'iconbtn');
    share.title = 'Share this page';
    share.setAttribute('aria-label', 'Share this page');
    share.append(shareIcon());
    share.onclick = () => send(null, { url: location.href.slice(0, 2000), title: (document.title || location.hostname).slice(0, 300) });
    const sendBtn = el('div', 'btn', 'Send');
    sendBtn.onclick = submit;
    row.append(share, composer, sendBtn);
    foot.append(row);
    panel.append(foot);
    if (s.menu) {
      const m = el('div', 'menu');
      const invite = el('div', 'item', 'Show invite code');
      invite.onclick = () => { s.created = room || null; s.view = 'created'; s.menu = false; render(); };
      const leave = el('div', 'item', 'Leave room');
      leave.onclick = () => leaveRoom(s.roomId);
      m.append(invite, leave);
      panel.append(m);
    }
  }

  function field(label, value, placeholder) {
    const wrapF = el('div');
    const l = el('div', 'label', label);
    const i = el('input', 'field');
    i.value = value || ''; i.placeholder = placeholder || '';
    i.addEventListener('keydown', (e) => e.stopPropagation());
    i.addEventListener('keyup', (e) => e.stopPropagation());
    i.addEventListener('keypress', (e) => e.stopPropagation());
    wrapF.append(l, i);
    wrapF.style.display = 'flex'; wrapF.style.flexDirection = 'column'; wrapF.style.gap = '6px';
    return { node: wrapF, input: i };
  }

  function viewName(panel) {
    panel.append(head('Your name', 'Shown next to your messages', s.name ? () => go('list') : null));
    const body = el('div', 'body');
    const form = el('div', 'form');
    const f = field('Name', s.name, 'e.g. Joel');
    const save = el('div', 'btn', 'Continue');
    const done = () => { const v = f.input.value.trim().slice(0, 40); if (!v) return; s.name = v; put('name', v); go('list'); };
    save.onclick = done;
    f.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') done(); });
    form.append(f.node, save);
    body.append(form);
    panel.append(body);
    setTimeout(() => f.input.focus(), 0);
  }

  function viewNew(panel) {
    panel.append(head('New room', '', () => go('list')));
    const body = el('div', 'body');
    const form = el('div', 'form');
    const f = field('Room name', '', 'e.g. Sunday league');
    form.append(f.node, el('div', 'label', 'Where it shows first'));
    const opts = [['site', `On ${location.hostname}`], ['page', 'On this page'], ['none', 'Anywhere']];
    opts.forEach(([k, label]) => {
      const c = el('div', 'choice');
      c.append(el('span', s.createPlace === k ? 'radio on' : 'radio'), document.createTextNode(label));
      c.onclick = () => { s.createPlace = k; render(); };
      form.append(c);
    });
    if (s.formError) form.append(el('div', 'error', s.formError));
    const go2 = el('div', 'btn', 'Create room');
    go2.onclick = () => { const v = f.input.value.trim().slice(0, 80); if (!v) return; s.formError = ''; createRoom(v, s.createPlace); };
    form.append(go2);
    body.append(form);
    panel.append(body);
    setTimeout(() => f.input.focus(), 0);
  }

  function viewJoin(panel) {
    panel.append(head('Join a room', '', () => go('list')));
    const body = el('div', 'body');
    const form = el('div', 'form');
    const f = field('Invite code', '', 'Paste the code a friend sent you');
    if (s.formError) form.append(el('div', 'error', s.formError));
    const j = el('div', 'btn', 'Join');
    const doJoin = () => { const v = f.input.value.trim(); if (v) { s.formError = ''; joinRoom(v); } };
    j.onclick = doJoin;
    f.input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doJoin(); });
    form.prepend(f.node);
    form.append(j);
    body.append(form);
    panel.append(body);
    setTimeout(() => f.input.focus(), 0);
  }

  function viewCreated(panel) {
    const room = s.created;
    panel.append(head(room ? room.name : 'Invite', 'Invite your friends', () => (room ? openRoom(room.id) : go('list'))));
    const body = el('div', 'body');
    const form = el('div', 'form');
    form.append(el('div', 'note', 'Send this code to friends who use the same chat server. They paste it under "Join with code".'));
    form.append(el('div', 'code', room ? room.invite_code : ''));
    const open = el('div', 'btn', 'Open room');
    open.onclick = () => room && openRoom(room.id);
    form.append(open);
    body.append(form);
    panel.append(body);
  }

  function render() {
    if (dead) return;
    const hiddenHere = s.hidden.includes(location.hostname);
    const signIn = !!document.querySelector('input[type="password"]');
    wrap.style.display = hiddenHere || signIn ? 'none' : '';
    wrap.textContent = '';
    msgBox = null;
    if (!s.open) {
      const b = el('div', 'bubble');
      b.title = 'Chat';
      const dot = el('span', liveOk && !s.error ? 'dot live' : 'dot');
      b.append(dot, document.createTextNode('Chat'));
      const total = s.rooms.reduce((a, r) => a + unread(r.id), 0);
      if (total) b.append(el('span', 'count', String(total > 99 ? '99+' : total)));
      b.onclick = () => { s.open = true; if (!s.name) s.view = 'name'; render(); };
      wrap.append(b);
      return;
    }
    const panel = el('div', 'panel');
    panel.style.position = 'relative';
    if (!liveOk) {
      panel.append(head('Chat', ''));
      const body = el('div', 'body');
      body.append(el('div', 'empty', db
        ? 'This version of Shim can’t keep the chat live yet.'
        : 'The chat server becomes available once this shim is saved. Then connect your Supabase project in its settings.'));
      panel.append(body);
    } else if (s.view === 'name' || !s.name) viewName(panel);
    else if (s.view === 'new') viewNew(panel);
    else if (s.view === 'join') viewJoin(panel);
    else if (s.view === 'created') viewCreated(panel);
    else if (s.view === 'room' && s.roomId) viewRoom(panel);
    else viewList(panel);
    wrap.append(panel);
  }

  // Alt+Shift+C brings the chat back on a site where it was hidden.
  const onKey = (e) => {
    if (e.altKey && e.shiftKey && (e.code === 'KeyC')) {
      if (s.hidden.includes(location.hostname)) { s.hidden = s.hidden.filter((h) => h !== location.hostname); put('hidden', s.hidden); }
      s.open = true; render();
    }
  };
  document.addEventListener('keydown', onKey, true);
  api.cleanup(() => document.removeEventListener('keydown', onKey, true));

  // A sign-in form can appear after load; re-check visibility now and then.
  let lastSignIn = null;
  const tick = setInterval(() => {
    const signIn = !!document.querySelector('input[type="password"]');
    if (signIn !== lastSignIn) { lastSignIn = signIn; render(); }
  }, 2000);
  api.cleanup(() => clearInterval(tick));

  render();
  // A shim made global keeps its data in a store shared by every site. The first
  // time it runs on a site that still holds the old per-site values, copy them.
  async function carryOver() {
    if (!(api.storage && api.storage.global)) return;
    try {
      if (await api.storage.global.get(`${P}:name`)) return;
      for (const k of ['name', 'joined', 'lastRead', 'hidden']) {
        const v = await api.storage.get(`${P}:${k}`);
        if (v !== null && v !== undefined) await api.storage.global.set(`${P}:${k}`, v);
      }
    } catch (e) {}
  }

  (async () => {
    await carryOver();
    const [name, joined, lastRead, hidden] = await Promise.all([get('name', ''), get('joined', []), get('lastRead', {}), get('hidden', [])]);
    if (dead) return;
    s.name = typeof name === 'string' ? name : '';
    s.joined = Array.isArray(joined) ? joined.filter((x) => typeof x === 'string') : [];
    s.lastRead = lastRead && typeof lastRead === 'object' ? lastRead : {};
    s.hidden = Array.isArray(hidden) ? hidden : [];
    watchRooms();
    render();
  })();

  return host;
};
