// LO2MA quizzes — online rooms over WebRTC (PeerJS public broker, free)
import { COMP_BY_ID, COMPETITIONS, buildMatch } from './data.js';
import { t, getLang, pick } from './i18n.js';
import * as store from './store.js';

const PREFIX = 'ma102q-';
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const room = {
  active: false,
  isHost: false,
  code: '',
  id: '',
  name: '',
  players: [],
  chat: [],
  scores: {},       // id -> {name, correct, points, answered}
  peer: null,
  conns: [],
  hostConn: null,
  questionSet: [],
  comp: 'epl',
  status: 'idle',   // idle | connecting | lobby | playing | done | error
  error: '',
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function code5() {
  let out = '';
  for (let i = 0; i < 5; i++) out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return out;
}
function myName() {
  const u = store.currentUser();
  return (u && u.name) || 'Guest';
}

function broadcast(msg, exceptConn) {
  room.conns.forEach((c) => { if (c !== exceptConn && c.open) { try { c.send(msg); } catch (e) {} } });
}

function applyMessage(msg, fromConn) {
  if (!msg || !msg.type) return;
  if (msg.type === 'hello') {
    if (room.status !== 'lobby') { try { fromConn.send({ type: 'error', code: 'started' }); } catch (e) {} return; }
    if (room.players.length >= 10) { try { fromConn.send({ type: 'error', code: 'full' }); } catch (e) {} return; }
    const id = fromConn.peer;
    room.players.push({ id, name: String(msg.name || 'Player').slice(0, 18), host: false });
    room.scores[id] = { name: String(msg.name || 'Player').slice(0, 18), correct: 0, points: 0, answered: 0 };
    broadcastLobby();
  }
  if (msg.type === 'lobby') {
    room.players = msg.players || [];
    room.comp = msg.comp || room.comp;
    msg.players.forEach((p) => {
      if (!room.scores[p.id]) room.scores[p.id] = { name: p.name, correct: 0, points: 0, answered: 0 };
    });
    room.status = 'lobby';
    paint();
  }
  if (msg.type === 'start') {
    room.questionSet = msg.questions || [];
    room.comp = msg.comp || room.comp;
    room.status = 'playing';
    window.dispatchEvent(new CustomEvent('ma102:online-start', { detail: { questions: room.questionSet, comp: room.comp } }));
  }
  if (msg.type === 'answer') {
    const s = room.scores[msg.id] || (room.scores[msg.id] = { name: msg.name, correct: 0, points: 0, answered: 0 });
    s.correct = msg.correct;
    s.points = msg.points;
    s.answered = msg.answered;
    if (room.isHost) broadcast(msg);
    paintScores();
  }
  if (msg.type === 'chat') {
    room.chat.push({ name: msg.name, text: String(msg.text || '').slice(0, 240), ts: Date.now() });
    if (room.isHost) broadcast(msg, fromConn);
    paintChat();
  }
  if (msg.type === 'error') {
    room.status = 'error';
    room.error = msg.code;
    paint();
  }
}

function broadcastLobby() {
  const msg = { type: 'lobby', players: room.players, comp: room.comp };
  broadcast(msg);
  paint();
}

// ---------------------------------------------------------------- host / join
export function hostRoom() {
  if (!window.Peer) { room.status = 'error'; room.error = 'net'; paint(); return; }
  room.isHost = true;
  room.active = true;
  room.code = code5();
  room.id = 'host';
  room.name = myName();
  room.players = [{ id: 'host', name: room.name, host: true }];
  room.scores = { host: { name: room.name, correct: 0, points: 0, answered: 0 } };
  room.chat = [];
  room.status = 'connecting';
  room.comp = (window.__ma102comp || room.comp);
  paint();
  const peer = new Peer(PREFIX + room.code, { debug: 0 });
  room.peer = peer;
  peer.on('open', () => { room.status = 'lobby'; paint(); });
  peer.on('error', (err) => {
    if (err && err.type === 'unavailable-id') { try { peer.destroy(); } catch (e) {} hostRoom(); return; }
    room.status = 'error';
    room.error = 'net';
    paint();
  });
  peer.on('connection', (conn) => {
    room.conns.push(conn);
    conn.on('data', (data) => applyMessage(data, conn));
    conn.on('open', () => {});
    conn.on('close', () => {
      room.conns = room.conns.filter((c) => c !== conn);
      room.players = room.players.filter((p) => p.id !== conn.peer);
      broadcastLobby();
    });
  });
}

export function joinRoom(code) {
  const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  if (clean.length < 4) return;
  if (!window.Peer) { room.status = 'error'; room.error = 'net'; paint(); return; }
  room.isHost = false;
  room.active = true;
  room.code = clean;
  room.name = myName();
  room.players = [];
  room.chat = [];
  room.status = 'connecting';
  paint();
  const peer = new Peer({ debug: 0 });
  room.peer = peer;
  peer.on('open', () => {
    const conn = peer.connect(PREFIX + clean, { reliable: true });
    room.hostConn = conn;
    conn.on('open', () => {
      room.id = peer.id;
      room.status = 'lobby';
      conn.send({ type: 'hello', name: room.name });
      paint();
    });
    conn.on('data', (data) => applyMessage(data, conn));
    conn.on('close', () => { room.status = 'error'; room.error = 'net'; paint(); });
  });
  peer.on('error', (err) => {
    room.status = 'error';
    room.error = err && err.type === 'peer-unavailable' ? 'notfound' : 'net';
    paint();
  });
}

export function leaveRoom() {
  try { if (room.peer) room.peer.destroy(); } catch (e) {}
  room.active = false;
  room.isHost = false;
  room.code = '';
  room.players = [];
  room.chat = [];
  room.scores = {};
  room.conns = [];
  room.hostConn = null;
  room.status = 'idle';
  room.error = '';
  paint();
}

export function startRoomMatch() {
  if (!room.isHost) return;
  const comp = window.__ma102comp || room.comp || 'epl';
  const seen = store.seenQuestions();
  const questions = buildMatch(comp, 15, seen.set);
  seen.save(seen.set);
  room.questionSet = questions;
  room.comp = comp;
  room.status = 'playing';
  broadcast({ type: 'start', questions, comp });
  window.dispatchEvent(new CustomEvent('ma102:online-start', { detail: { questions, comp } }));
}

export function roomAnswer(qi, correct, points) {
  if (!room.active) return;
  const s = room.scores[room.id] || (room.scores[room.id] = { name: room.name, correct: 0, points: 0, answered: 0 });
  s.correct += correct ? 1 : 0;
  s.points += correct ? points : 0;
  s.answered += 1;
  const msg = { type: 'answer', id: room.id, name: room.name, correct: s.correct, points: s.points, answered: s.answered, qi };
  if (room.isHost) broadcast(msg);
  else if (room.hostConn && room.hostConn.open) { try { room.hostConn.send(msg); } catch (e) {} }
  paintScores();
}

export function roomScores() {
  return Object.keys(room.scores).map((id) => ({
    id, name: room.scores[id].name, correct: room.scores[id].correct, points: room.scores[id].points, answered: room.scores[id].answered,
  }));
}

export function sendChat(text) {
  const clean = String(text || '').trim();
  if (!clean || !room.active) return;
  const msg = { type: 'chat', name: room.name, text: clean };
  room.chat.push({ name: room.name, text: clean, ts: Date.now() });
  if (room.isHost) broadcast(msg);
  else if (room.hostConn && room.hostConn.open) { try { room.hostConn.send(msg); } catch (e) {} }
  paintChat();
}

// ---------------------------------------------------------------- view
let rootEl = null;

function paint() {
  if (!rootEl) return;
  rootEl.innerHTML = roomHTML();
  bind();
}

function paintChat() {
  if (!rootEl) return;
  const box = rootEl.querySelector('[data-chat]');
  if (box) {
    box.innerHTML = room.chat.map((m) => `<div class="msg"><b>${esc(m.name)}:</b> ${esc(m.text)}</div>`).join('');
    box.scrollTop = box.scrollHeight;
  }
}

function paintScores() {
  if (!rootEl) return;
  const box = rootEl.querySelector('[data-scores]');
  if (!box) return;
  const rows = roomScores().sort((a, b) => b.points - a.points);
  box.innerHTML = rows.map((r, i) => `<div class="rank-row"><span class="pos">${i + 1}</span>
    <span class="nm">${esc(r.name)}</span><span class="rt">${r.correct}</span><span class="pt">${r.points}</span></div>`).join('');
}

function roomHTML() {
  if (!room.active) {
    return `<div class="screen grow">
      <div class="row between"><b style="font-size:18px">${t('home.online')}</b>
        <button class="icon-btn" data-act="back" data-to="home">‹</button></div>
      <div class="card" style="display:flex;flex-direction:column;gap:12px">
        <button class="btn primary" data-create>${t('room.create')}</button>
        <div class="field"><label>${t('room.code')}</label>
          <div class="row">
            <input class="input" data-code placeholder="${t('room.codePh')}" maxlength="5" style="text-transform:uppercase" />
            <button class="btn sm blue" data-join>${t('room.join')}</button>
          </div>
        </div>
        <p class="muted" style="margin:0">${getLang() === 'ar' ? 'غرفة واحدة على نفس الشبكة أو أي مكان. الكود 5 حروف.' : 'One room, same network or anywhere. The code is 5 characters.'}</p>
      </div>
      <div class="credit">${t('credit')}</div>
    </div>`;
  }
  if (room.status === 'connecting') {
    return `<div class="screen grow"><div class="hero"><div class="muted">${t('room.connecting')}</div>
      <button class="btn ghost" data-leave>${t('room.leave')}</button></div></div>`;
  }
  if (room.status === 'error') {
    const map = { notfound: 'room.err.notfound', full: 'room.err.full', started: 'room.err.started', net: 'room.err.net' };
    return `<div class="screen grow"><div class="hero">
      <div class="err" style="font-size:15px">${t(map[room.error] || 'room.err.net')}</div>
      <button class="btn" data-leave>${t('common.back')}</button></div></div>`;
  }
  return `<div class="screen grow">
    <div class="row between"><b style="font-size:17px">${t('home.online')}</b>
      <button class="btn sm ghost" data-leave>${t('room.leave')}</button></div>
    <div class="code-box">${esc(room.code)}</div>
    <div class="muted center">${t('room.share')}</div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px">
      <div class="row between"><b>${t('room.players')} (${room.players.length})</b>
        <span class="badge">${esc((COMP_BY_ID[room.comp] || COMPETITIONS[0])[getLang() === 'ar' ? 'ar' : 'en'])}</span></div>
      ${room.players.map((p) => `<div class="pl"><span class="dot"></span>${esc(p.name)}
        ${p.host ? `<span class="badge" style="margin-inline-start:auto">${t('room.host')}</span>` : ''}</div>`).join('')}
    </div>
    <div class="card" style="display:flex;flex-direction:column;gap:8px">
      <b style="font-size:14px">${t('room.chat')}</b>
      <div class="chat" data-chat>${room.chat.map((m) => `<div class="msg"><b>${esc(m.name)}:</b> ${esc(m.text)}</div>`).join('')}</div>
      <div class="chat-bar">
        <input class="input" data-msg placeholder="${t('room.chat')}…" />
        <button class="btn sm primary" data-send>${t('room.send')}</button>
      </div>
    </div>
    ${room.isHost
      ? `<button class="btn primary" data-start ${room.players.length < 1 ? 'disabled' : ''}>${t('room.start')}</button>`
      : `<div class="muted center">${t('room.wait')}</div>`}
    <div class="credit">${t('credit')}</div>
  </div>`;
}

function bind() {
  if (!rootEl) return;
  const q = (s) => rootEl.querySelector(s);
  const back = q('[data-act="back"]');
  if (back) back.addEventListener('click', () => { window.location.hash = '#/' + (back.dataset.to || 'home'); window.dispatchEvent(new Event('hashchange')); });
  const create = q('[data-create]');
  if (create) create.addEventListener('click', () => hostRoom());
  const join = q('[data-join]');
  if (join) join.addEventListener('click', () => joinRoom(q('[data-code]').value));
  const leave = q('[data-leave]');
  if (leave) leave.addEventListener('click', () => leaveRoom());
  const start = q('[data-start]');
  if (start) start.addEventListener('click', () => startRoomMatch());
  const send = q('[data-send]');
  if (send) send.addEventListener('click', () => {
    const inp = q('[data-msg]');
    sendChat(inp.value);
    inp.value = '';
  });
}

export function roomView() {
  rootEl = document.createElement('section');
  rootEl.innerHTML = roomHTML();
  bind();
  return rootEl;
}
