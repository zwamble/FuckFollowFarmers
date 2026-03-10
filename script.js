(function () {

'use strict';

if (!location.hostname.includes('instagram.com')) {

alert('Run this script on instagram.com');

return;

}

document.getElementById('__igu2')?.remove();

const wlKey = 'igu2_whitelist';

const cfKey = 'igu2_config';

const perPg = 48;

const sleep = ms => new Promise(r => setTimeout(r, ms));

const rnGss = (mean, spread) => {

let u = 0, v = 0;

while (u === 0) u = Math.random();

while (v === 0) v = Math.random();

return Math.max(mean * 0.4, mean + spread * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v));

};

const cookie = name => {

const s = `; ${document.cookie}`.split(`; ${name}=`);

return s.length === 2 ? s.pop().split(';')[0] : null;

};

const fmtMs = ms => {

if (ms < 60000) return `${Math.round(ms / 1000)}s`;

if (ms < 3600000) return `${Math.round(ms / 60000)}m`;

return `${(ms / 3600000).toFixed(1)}h`;

};

const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

const dfCfg = {

sdMn: 800,

sdMx: 2500,

sbSz: 6,

sbWt: 10000,

udMn: 3500,

udMx: 7000,

ubSz: 5,

ubWt: 300000,

};

let cfg = { ...dfCfg };

try { Object.assign(cfg, JSON.parse(localStorage.getItem(cfKey) || '{}')); } catch(e) {}

let wlMap = new Map();

try { (JSON.parse(localStorage.getItem(wlKey) || '[]')).forEach(u => wlMap.set(u.id, u)); } catch(e) {}

const savWL = () => localStorage.setItem(wlKey, JSON.stringify([...wlMap.values()]));

const savCF = () => localStorage.setItem(cfKey, JSON.stringify(cfg));

let S = {

phse: 'idle',

usrs: [],

seld: new Set(),

logs: [],

spct: 0,

paus: false,

fltr: { q: '', nonFollow: true, follow: false, verified: true, priv: true, noPic: true },

sort: 'az',

page: 1,

view: 'grid',

tabn: 'results',

rlHit: false,

rlEnd: 0,

};

const ftchF = async (cursr) => {

const id = cookie('ds_user_id');

const vars = { id, include_reel: 'true', fetch_mutual: 'false', first: '24' };

if (cursr) vars.after = cursr;

const url = `https://www.instagram.com/graphql/query/?query_hash=3dec7e2c57367ef3da3d987d89f9dbc8&variables=${encodeURIComponent(JSON.stringify(vars))}`;

const res = await fetch(url, { credentials: 'include' });

if (res.status === 429) { S.rlHit = true; throw new Error('RATE_LIMIT'); }

const json = await res.json();

return json.data.user.edge_follow;

};

const unfUr = async (userId) => {

const csrf = cookie('csrftoken');

const res = await fetch(`https://www.instagram.com/web/friendships/${userId}/unfollow/`, {

method: 'POST',

headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-csrftoken': csrf },

credentials: 'include', mode: 'cors',

});

if (res.status === 429) { S.rlHit = true; throw new Error('RATE_LIMIT'); }

return res.ok;

};

const refUr = async (userId) => {

const csrf = cookie('csrftoken');

const res = await fetch(`https://www.instagram.com/web/friendships/${userId}/follow/`, {

method: 'POST',

headers: { 'content-type': 'application/x-www-form-urlencoded', 'x-csrftoken': csrf },

credentials: 'include', mode: 'cors',

});

return res.ok;

};

const npIds = ['44884218_345707102882519_2446069589734326272_n', '464760996_1254146839119862_3605321457742435801_n'];

const getDU = () => {

const { q, nonFollow, follow, verified, priv, noPic } = S.fltr;

const ql = q.toLowerCase();

return S.usrs.filter(u => {

const isWL = wlMap.has(u.id);

if (S.tabn === 'results' && isWL) return false;

if (S.tabn === 'whitelisted' && !isWL) return false;

if (!priv && u.is_private) return false;

if (!verified && u.is_verified) return false;

if (!follow && u.follows_viewer) return false;

if (!nonFollow && !u.follows_viewer) return false;

if (!noPic && npIds.some(id => u.profile_pic_url?.includes(id))) return false;

if (ql && !u.username.toLowerCase().includes(ql) && !u.full_name?.toLowerCase().includes(ql)) return false;

return true;

}).sort((a, b) => {

if (S.sort === 'az') return a.username.localeCompare(b.username);

if (S.sort === 'za') return b.username.localeCompare(a.username);

if (S.sort === 'verified') return (b.is_verified ? 1 : 0) - (a.is_verified ? 1 : 0);

if (S.sort === 'private') return (b.is_private ? 1 : 0) - (a.is_private ? 1 : 0);

return 0;

});

};

const mxPag = (users) => Math.max(1, Math.ceil(users.length / perPg));

const pgUsr = (users) => users.slice((S.page - 1) * perPg, S.page * perPg);

const safLv = () => {

const d = cfg.udMn, b = cfg.ubWt;

if (d >= 4000 && b >= 240000) return { level: 'safe', color: '#008000', label: 'SAFE' };

if (d >= 2000 && b >= 120000) return { level: 'caution', color: '#996600', label: 'CAUTION' };

return { level: 'risky', color: '#cc0000', label: 'RISKY' };

};

const calET = (remaining) => {

if (remaining === 0) return 'N/A';

const perUser = (cfg.udMn + cfg.udMx) / 2;

const batches = Math.floor(remaining / cfg.ubSz);

return fmtMs(remaining * perUser + batches * cfg.ubWt);

};

const STYLES = `

#__igu2 * {

box-sizing: border-box;

font-family: "Comic Sans MS", "Comic Sans", cursive;

margin: 0; padding: 0;

}

#__igu2 {

position: fixed; inset: 0; z-index: 999999;

background: #c0c0c0;

color: #000000;

display: flex; flex-direction: column;

overflow: hidden;

}

#igu-titlebar {

background: linear-gradient(to right, #000080, #1084d0);

display: flex; align-items: center; gap: 4px;

padding: 2px 4px; flex-shrink: 0; user-select: none;

}

#igu-titlebar-text {

flex: 1; color: #fff; font-weight: bold; font-size: 12px; padding: 0 4px;

}

.win-close {

background: #c0c0c0; color: #000; font-weight: bold;

font-size: 11px; width: 16px; height: 14px;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #404040; border-bottom: 2px solid #404040;

cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0;

}

.win-close:active {

border-top: 2px solid #404040; border-left: 2px solid #404040;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

#igu-menubar {

background: #c0c0c0;

border-bottom: 1px solid #808080;

padding: 2px 6px;

display: flex; align-items: center; gap: 2px; flex-wrap: wrap;

flex-shrink: 0;

}

.igu-menuitem {

padding: 2px 8px; font-size: 12px; cursor: pointer;

background: #c0c0c0; border: 1px solid transparent;

}

.igu-menuitem:hover {

border: 1px solid #000080; background: #000080; color: #fff;

}

#igu-toolbar {

background: #c0c0c0;

border-bottom: 2px solid #808080;

padding: 3px 6px;

display: flex; align-items: center; gap: 6px; flex-wrap: wrap;

flex-shrink: 0;

}

.igu-statfield {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

background: #c0c0c0; padding: 1px 6px;

font-size: 11px; white-space: nowrap;

}

.igu-statfield b { color: #000080; }

#igu-safety-display { font-size: 11px; font-weight: bold; padding: 2px 6px; }

.igu-btn {

background: #c0c0c0;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 3px 10px; font-size: 12px; font-weight: bold;

cursor: pointer; color: #000; white-space: nowrap;

font-family: "Comic Sans MS", "Comic Sans", cursive;

}

.igu-btn:active {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.igu-btn:disabled { color: #808080; cursor: default; }

#igu-rl-banner {

display: none; background: #ffff00;

border-bottom: 2px solid #808080;

padding: 3px 8px; font-size: 12px; font-weight: bold; color: #cc0000;

flex-shrink: 0;

}

#igu-rl-banner.visible { display: block; }

#igu-body { display: flex; flex: 1; overflow: hidden; }

#igu-sidebar {

width: 200px; flex-shrink: 0;

background: #c0c0c0;

border-right: 2px solid #808080;

padding: 6px;

display: flex; flex-direction: column; gap: 6px;

overflow-y: auto;

}

.igu-group {

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

background: #c0c0c0; padding: 4px;

display: flex; flex-direction: column; gap: 3px;

}

.igu-group-title {

font-size: 11px; font-weight: bold; color: #000080;

border-bottom: 1px solid #808080; margin-bottom: 2px; padding-bottom: 2px;

}

.igu-chk-label {

display: flex; align-items: center; gap: 4px;

font-size: 11px; cursor: pointer;

}

.igu-chk-label input { cursor: pointer; }

.igu-textfield {

width: 100%;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

background: #fff; padding: 2px 4px; font-size: 11px;

font-family: "Comic Sans MS", "Comic Sans", cursive;

outline: none;

}

.igu-select {

width: 100%;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

background: #fff; padding: 2px 4px; font-size: 11px;

font-family: "Comic Sans MS", "Comic Sans", cursive;

outline: none; cursor: pointer;

}

.igu-view-row { display: flex; gap: 4px; }

.igu-view-btn {

flex: 1;

background: #c0c0c0;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 2px; font-size: 11px; cursor: pointer; text-align: center;

font-family: "Comic Sans MS", "Comic Sans", cursive;

}

.igu-view-btn.active {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

background: #a0a0a0;

}

.igu-pager-row { display: flex; align-items: center; gap: 4px; }

.igu-page-lbl { flex: 1; text-align: center; font-size: 11px; }

#igu-unfollow-cta { margin-top: auto; display: flex; flex-direction: column; gap: 4px; }

.igu-sel-display { font-size: 11px; text-align: center; }

.igu-sel-display b { color: #000080; }

.igu-eta-display { font-size: 10px; text-align: center; color: #444; font-family: "Courier New", monospace; }

.btn-unfollow {

width: 100%; background: #c0c0c0; font-weight: bold; font-size: 13px;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 5px; cursor: pointer; color: #cc0000;

font-family: "Comic Sans MS", "Comic Sans", cursive;

}

.btn-unfollow:active {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.btn-unfollow:disabled { color: #808080; cursor: default; }

.btn-pause-resume {

width: 100%; background: #c0c0c0; font-size: 11px;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 3px; cursor: pointer;

font-family: "Comic Sans MS", "Comic Sans", cursive;

display: none;

}

.btn-pause-resume:active {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

#igu-main {

flex: 1; overflow-y: auto; padding: 6px;

background: #c0c0c0;

}

#igu-main::-webkit-scrollbar { width: 16px; }

#igu-main::-webkit-scrollbar-track { background: #c0c0c0; border-left: 1px solid #808080; }

#igu-main::-webkit-scrollbar-thumb {

background: #c0c0c0;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

}

#igu-idle {

display: flex; flex-direction: column; align-items: center; justify-content: center;

height: 100%; gap: 10px;

}

.igu-idle-title { font-size: 18px; font-weight: bold; color: #000080; text-align: center; }

.igu-idle-sub { font-size: 12px; color: #444; text-align: center; max-width: 300px; }

.btn-scan {

background: #c0c0c0; font-weight: bold; font-size: 14px; color: #000080;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 8px 24px; cursor: pointer;

font-family: "Comic Sans MS", "Comic Sans", cursive;

}

.btn-scan:active {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

#igu-tabs { display: flex; gap: 0; margin-bottom: 6px; border-bottom: 2px solid #808080; }

.igu-tab {

padding: 3px 12px; font-size: 12px; font-weight: bold; cursor: pointer;

background: #a0a0a0; color: #000;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: none;

margin-right: 2px;

font-family: "Comic Sans MS", "Comic Sans", cursive;

}

.igu-tab.active {

background: #c0c0c0; color: #000080;

border-bottom: 2px solid #c0c0c0;

position: relative; z-index: 1;

}

.igu-tab-count {

display: inline-block; background: #000080; color: #fff;

border-radius: 0; padding: 0 4px; font-size: 10px; margin-left: 4px;

}

#igu-progress-wrap {

height: 14px; background: #fff;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

margin-bottom: 4px; overflow: hidden;

}

#igu-progress-bar {

height: 100%; width: 0%; background: #000080; transition: width .4s;

}

#igu-scan-status {

font-size: 11px; color: #000; margin-bottom: 6px;

font-family: "Courier New", monospace;

}

#igu-scan-status .hl { color: #000080; font-weight: bold; }

#igu-scan-status .wn { color: #cc0000; font-weight: bold; }

#igu-grid {

display: grid;

grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));

gap: 4px;

}

.igu-card {

background: #c0c0c0;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 6px 4px;

display: flex; flex-direction: column; align-items: center; gap: 3px;

cursor: pointer; position: relative; user-select: none;

}

.igu-card:hover { background: #d0d0d0; }

.igu-card.selected {

background: #000080;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.igu-card.selected .igu-card-name,

.igu-card.selected .igu-card-full { color: #fff; }

.igu-card.selected .igu-follows-badge { background: #fff; color: #000080; }

.igu-wl-btn {

position: absolute; top: 2px; left: 3px;

font-size: 10px; cursor: pointer; color: #808080; line-height: 1;

background: none; border: none; padding: 0;

font-family: "Comic Sans MS", cursive;

}

.igu-wl-btn.wl { color: #000080; font-weight: bold; }

.igu-avatar-wrap { position: relative; }

.igu-avatar {

width: 48px; height: 48px; border-radius: 0;

object-fit: cover;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.igu-verified-badge {

position: absolute; bottom: 0; right: 0;

background: #000080; color: #fff;

font-size: 8px; font-weight: bold; padding: 0 2px;

}

.igu-private-badge {

position: absolute; bottom: 0; left: 0;

background: #808000; color: #fff;

font-size: 8px; padding: 0 2px;

}

.igu-card-name {

font-size: 11px; font-weight: bold; color: #000;

text-align: center; word-break: break-word;

max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;

}

.igu-card-full {

font-size: 10px; color: #444;

max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;

text-align: center;

}

.igu-follows-badge {

font-size: 9px; background: #000080; color: #fff; padding: 0 4px;

}

#igu-list { display: flex; flex-direction: column; gap: 2px; }

.igu-list-row {

display: flex; align-items: center; gap: 6px;

background: #c0c0c0;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 4px 6px; cursor: pointer; position: relative;

}

.igu-list-row:hover { background: #d0d0d0; }

.igu-list-row.selected {

background: #000080;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.igu-list-row.selected .igu-list-uname,

.igu-list-row.selected .igu-list-fname { color: #fff; }

.igu-list-row .igu-avatar { width: 32px; height: 32px; flex-shrink: 0; }

.igu-list-info { flex: 1; min-width: 0; }

.igu-list-uname { font-size: 12px; font-weight: bold; color: #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.igu-list-fname { font-size: 10px; color: #444; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.igu-list-badges { display: flex; gap: 2px; align-items: center; flex-shrink: 0; }

.igu-badge {

font-size: 9px; background: #000080; color: #fff; padding: 0 3px;

}

.igu-badge.priv { background: #808000; }

#igu-log { display: flex; flex-direction: column; gap: 2px; }

.igu-log-row {

display: flex; align-items: center; gap: 6px;

background: #c0c0c0;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 4px 6px;

}

.igu-log-avatar { width: 28px; height: 28px; flex-shrink: 0;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.igu-log-info { flex: 1; min-width: 0; }

.igu-log-uname { font-size: 12px; font-weight: bold; }

.igu-log-uname a { color: #000080; }

.igu-log-uname a:hover { color: #cc0000; }

.igu-log-status { font-size: 10px; font-family: "Courier New", monospace; }

.igu-log-status.ok { color: #008000; }

.igu-log-status.err { color: #cc0000; }

.igu-log-status.pending { color: #996600; }

.btn-refollow {

background: #c0c0c0; font-size: 10px;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 1px 5px; cursor: pointer; flex-shrink: 0;

font-family: "Comic Sans MS", cursive;

}

.btn-refollow:active {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.btn-refollow:disabled { color: #808080; cursor: default; }

.igu-empty { text-align: center; padding: 24px; font-size: 13px; color: #444; }

.igu-modal-backdrop {

position: fixed; inset: 0; z-index: 10;

background: rgba(0,0,0,.4);

display: flex; align-items: center; justify-content: center;

}

.igu-modal {

background: #c0c0c0; width: 90%; max-width: 500px; max-height: 80vh;

overflow-y: auto; display: flex; flex-direction: column;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

}

.igu-modal-titlebar {

background: linear-gradient(to right, #000080, #1084d0);

color: #fff; font-weight: bold; font-size: 12px;

padding: 2px 6px; flex-shrink: 0;

}

.igu-modal-body { padding: 10px; display: flex; flex-direction: column; gap: 8px; }

.igu-modal-section { display: flex; flex-direction: column; gap: 4px; }

.igu-modal-sec-title { font-size: 11px; font-weight: bold; color: #000080; border-bottom: 1px solid #808080; }

.igu-cfg-row { display: flex; align-items: center; gap: 6px; }

.igu-cfg-label { flex: 1; font-size: 11px; }

.igu-cfg-input {

width: 80px;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

background: #fff; padding: 1px 4px; font-size: 11px; text-align: right;

font-family: "Courier New", monospace; outline: none;

}

.igu-cfg-unit { font-size: 10px; color: #444; width: 25px; }

.igu-warn-box {

background: #ffff00; border: 2px solid #808080;

padding: 6px; font-size: 11px; color: #cc0000;

}

.igu-modal-btns { display: flex; gap: 6px; justify-content: flex-end; padding-top: 6px; border-top: 2px solid #808080; }

.btn-modal {

background: #c0c0c0; font-size: 12px; font-weight: bold;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 3px 14px; cursor: pointer;

font-family: "Comic Sans MS", cursive;

}

.btn-modal:active {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.btn-modal.danger { color: #cc0000; }

.igu-wl-row {

display: flex; align-items: center; gap: 6px;

border-bottom: 1px solid #808080; padding: 3px 0;

}

.igu-wl-row img { width: 24px; height: 24px;

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

.igu-wl-row .wl-name { flex: 1; font-size: 11px; }

.btn-rm {

background: #c0c0c0; font-size: 10px; color: #cc0000;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 1px 5px; cursor: pointer;

font-family: "Comic Sans MS", cursive;

}

.btn-rm:active {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

}

#igu-ctx {

position: fixed; z-index: 200;

background: #c0c0c0;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #404040; border-bottom: 2px solid #404040;

min-width: 150px;

}

.igu-ctx-item {

padding: 4px 16px; font-size: 12px; cursor: pointer; color: #000;

}

.igu-ctx-item:hover { background: #000080; color: #fff; }

.igu-ctx-item.danger:hover { background: #cc0000; color: #fff; }

.igu-ctx-sep { height: 1px; background: #808080; margin: 2px 4px; }

#igu-toast {

position: fixed; bottom: 10px; right: 10px; z-index: 300;

display: flex; flex-direction: column; gap: 4px;

pointer-events: none;

}

.igu-toast-item {

background: #ffff00; color: #000; font-size: 12px; font-weight: bold;

border-top: 2px solid #fff; border-left: 2px solid #fff;

border-right: 2px solid #808080; border-bottom: 2px solid #808080;

padding: 5px 10px;

pointer-events: auto;

}

.igu-toast-item.ok { background: #c0ffc0; }

.igu-toast-item.error { background: #ffc0c0; color: #cc0000; }

.igu-toast-item.warn { background: #ffff99; }

#igu-statusbar {

background: #c0c0c0;

border-top: 2px solid #808080;

padding: 2px 6px; font-size: 11px; color: #000;

display: flex; gap: 8px; flex-shrink: 0;

font-family: "Courier New", monospace;

}

.igu-status-panel {

border-top: 2px solid #808080; border-left: 2px solid #808080;

border-right: 2px solid #fff; border-bottom: 2px solid #fff;

padding: 0 6px;

}

@media (max-width: 600px) {

#igu-sidebar { width: 160px; }

#igu-grid { grid-template-columns: repeat(auto-fill, minmax(110px, 1fr)); }

}

`;

const root = document.createElement('div');

root.id = '__igu2';

const styleEl = document.createElement('style');

styleEl.textContent = STYLES;

root.appendChild(styleEl);

root.innerHTML += `

<div id="igu-titlebar">

<span id="igu-titlebar-textâ€>FuckFollowFarmers v1.0 (created by <a href=â€œhttps://splitcore.ccâ€>zwamble</a>)</span>

<button class="win-close" id="igu-btn-close">X</button>

</div>

<div id="igu-menubar">

<span class="igu-menuitem" id="igu-btn-cfg">Settings</span>

<span class="igu-menuitem" id="igu-btn-wl">Whitelist</span>

<span class="igu-menuitem" id="igu-btn-csv">Export CSV</span>

</div>

<div id="igu-toolbar">

<div class="igu-statfield">Following: <b id="stat-total">0</b></div>

<div class="igu-statfield">Not following back: <b id="stat-nonfollower">0</b></div>

<div class="igu-statfield">Rate: <b id="stat-pct">0%</b></div>

<div class="igu-statfield">Whitelisted: <b id="stat-wl">0</b></div>

<div id="igu-safety-display"></div>

</div>

<div id="igu-rl-banner">!! RATE LIMIT DETECTED - Pausing for <span id="igu-rl-cd">...</span> !!</div>

<div id="igu-body">

<div id="igu-sidebar">

<div class="igu-group">

<div class="igu-group-title">Search</div>

<input class="igu-textfield" id="igu-search" placeholder="username or name..." />

</div>

<div class="igu-group">

<div class="igu-group-title">Filters</div>

<label class="igu-chk-label"><input type="checkbox" id="f-nonfollow" checked> Non-Followers</label>

<label class="igu-chk-label"><input type="checkbox" id="f-follow"> Followers</label>

<label class="igu-chk-label"><input type="checkbox" id="f-verified" checked> Verified</label>

<label class="igu-chk-label"><input type="checkbox" id="f-private" checked> Private</label>

<label class="igu-chk-label"><input type="checkbox" id="f-nopic" checked> No Profile Pic</label>

</div>

<div class="igu-group">

<div class="igu-group-title">Sort By</div>

<select class="igu-select" id="igu-sort">

<option value="az">A to Z</option>

<option value="za">Z to A</option>

<option value="verified">Verified last</option>

<option value="private">Private first</option>

</select>

</div>

<div class="igu-group">

<div class="igu-group-title">View</div>

<div class="igu-view-row">

<button class="igu-view-btn active" id="btn-view-grid">Grid</button>

<button class="igu-view-btn" id="btn-view-list">List</button>

</div>

</div>

<div class="igu-group">

<div class="igu-group-title">Pages</div>

<div class="igu-pager-row">

<button class="igu-btn" id="igu-prev" style="padding:2px 8px">&lt;</button>

<span class="igu-page-lbl" id="igu-page-label">-/-</span>

<button class="igu-btn" id="igu-next" style="padding:2px 8px">&gt;</button>

</div>

</div>

<div id="igu-unfollow-cta">

<div class="igu-sel-display" id="igu-sel-count"><b>0</b> selected</div>

<div class="igu-eta-display" id="igu-eta">ETA: N/A</div>

<button class="btn-unfollow" id="igu-btn-unfollow" disabled>UNFOLLOW</button>

<button class="btn-pause-resume" id="igu-btn-pause">Pause</button>

</div>

</div>

<div id="igu-main">

<div id="igu-idle">

<div class="igu-idle-titleâ€>Fuck FollowFarmers v1.0</div>

<div class="igu-idle-sub">Scans your following list and helps you clean house safely.</div>

<br>

<button class="btn-scan" id="igu-btn-scan">[ SCAN ]</button>

</div>

</div>

</div>

<div id="igu-statusbar">

<span class="igu-status-panel" id="igu-status-text">Ready.</span>

</div>

<div id="igu-toast"></div>

`;

document.body.appendChild(root);

const $ = id => document.getElementById(id);

const mnEle = $('igu-main');

const rlBan = $('igu-rl-banner');

const rlCd = $('igu-rl-cd');

const pgLbl = $('igu-page-label');

const btnUf = $('igu-btn-unfollow');

const btnPs= $('igu-btn-pause');

const tsBx= $('igu-toast');

const stTxt= $('igu-status-text');

const toast = (msg, type = 'info', dur = 3500) => {

const el = document.createElement('div');

el.className = `igu-toast-item ${type}`;

el.textContent = msg;

tsBx.appendChild(el);

setTimeout(() => el.remove(), dur);

};

const setSt = (txt) => { stTxt.textContent = txt; };

const updSt = () => {

const total = S.usrs.length;

const nf = S.usrs.filter(u => !u.follows_viewer).length;

const pct = total ? Math.round(nf / total * 100) : 0;

const sel = S.seld.size;

const { label, color } = safLv();

$('stat-total').textContent = total;

$('stat-nonfollower').textContent = nf;

$('stat-pct').textContent = pct + '%';

$('stat-wl').textContent = wlMap.size;

$('igu-safety-display').innerHTML = `<span style="font-weight:bold;color:${color};">[${label}]</span>`;

$('igu-sel-count').innerHTML = `<b>${sel}</b> selected`;

$('igu-eta').textContent = `ETA: ${calET(sel)}`;

btnUf.disabled = sel === 0 || S.phse !== 'ready';

};

const rndUs = () => {

if (S.phse === 'idle') return;

if (S.phse === 'unfollowing' || S.phse === 'done') { rndLg(); return; }

const users = getDU();

const pg = pgUsr(users);

const mp = mxPag(users);

if (S.page > mp) S.page = mp;

pgLbl.textContent = `${S.page}/${mp}`;

$('igu-prev').disabled = S.page <= 1;

$('igu-next').disabled = S.page >= mp;

const nwlCount = S.usrs.filter(u => !wlMap.has(u.id)).length;

const progHtml = `

<div id="igu-progress-wrap"><div id="igu-progress-bar" style="width:${S.spct}%"></div></div>

<div id="igu-scan-status">${S.phse === 'scanning'

? `Scanning... <span class="hl">${S.spct}%</span> (${S.usrs.length} found${S.paus ? ' | <span class="wn">PAUSED</span>' : ''})`

: `Scan complete -- <span class="hl">${S.usrs.length}</span> accounts loadd`

}</div>`;

const tabsHtml = `

<div id="igu-tabs">

<div class="igu-tab ${S.tabn === 'results' ? 'active' : ''}" data-tab="results">Non-Whitelisted<span class="igu-tab-count">${nwlCount}</span></div>

<div class="igu-tab ${S.tabn === 'whitelisted' ? 'active' : ''}" data-tab="whitelisted">Whitelisted<span class="igu-tab-count">${wlMap.size}</span></div>

</div>`;

let content = '';

if (pg.length === 0) {

content = `<div class="igu-empty">No users match your filters.</div>`;

} else if (S.view === 'grid') {

content = `<div id="igu-grid">${pg.map(userCard).join('')}</div>`;

} else {

content = `<div id="igu-list">${pg.map(userListRow).join('')}</div>`;

}

mnEle.innerHTML = progHtml + tabsHtml + content;

updSt();

attUE();

};

const userCard = (u) => {

const sel = S.seld.has(u.id);

const wl = wlMap.has(u.id);

return `

<div class="igu-card ${sel ? 'selected' : ''}" data-id="${u.id}" data-username="${esc(u.username)}">

<button class="igu-wl-btn ${wl ? 'wl' : ''}" data-wl="${u.id}" title="${wl ? 'Remove from whitelist' : 'Whitelist'}">${wl ? '[WL]' : '[+]'}</button>

<div class="igu-avatar-wrap">

<img class="igu-avatar" src="${esc(u.profile_pic_url)}" alt="" loading="lazy" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 48 48%22><rect width=%2248%22 height=%2248%22 fill=%22%23808080%22/></svg>'">

${u.is_verified ? '<div class="igu-verified-badge">VER</div>' : ''}

${u.is_private ? '<div class="igu-private-badge">PVT</div>' : ''}

</div>

<div class="igu-card-name">${esc(u.username)}</div>

${u.full_name ? `<div class="igu-card-full">${esc(u.full_name)}</div>` : ''}

${u.follows_viewer ? '<div class="igu-follows-badge">follows you</div>' : ''}

</div>`;

};

const userListRow = (u) => {

const sel = S.seld.has(u.id);

const wl = wlMap.has(u.id);

return `

<div class="igu-list-row ${sel ? 'selected' : ''}" data-id="${u.id}" data-username="${esc(u.username)}">

<button class="igu-wl-btn ${wl ? 'wl' : ''}" data-wl="${u.id}">${wl ? '[WL]' : '[+]'}</button>

<img class="igu-avatar" src="${esc(u.profile_pic_url)}" alt="" loading="lazy" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22><rect width=%2232%22 height=%2232%22 fill=%22%23808080%22/></svg>'">

<div class="igu-list-info">

<div class="igu-list-uname">${esc(u.username)}</div>

<div class="igu-list-fname">${esc(u.full_name || '')}</div>

</div>

<div class="igu-list-badges">

${u.is_verified ? '<span class="igu-badge">VER</span>' : ''}

${u.is_private ? '<span class="igu-badge priv">PVT</span>' : ''}

${u.follows_viewer ? '<span class="igu-badge">Follows You</span>' : ''}

</div>

</div>`;

};

const rndLg = () => {

const done = S.phse === 'done';

const rows = S.logs.map((entry, i) => `

<div class="igu-log-row">

<img class="igu-log-avatar" src="${esc(entry.user.profile_pic_url)}" alt="" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 28 28%22><rect width=%2228%22 height=%2228%22 fill=%22%23808080%22/></svg>'">

<div class="igu-log-info">

<div class="igu-log-uname"><a href="/${esc(entry.user.username)}" target="_blank">${esc(entry.user.username)}</a></div>

<div class="igu-log-status ${entry.status === 'ok' ? 'ok' : entry.status === 'pending' ? 'pending' : 'err'}">

${entry.status === 'ok' ? 'OK - unfollowed' : entry.status === 'pending' ? '... processing' : 'FAILED'}

</div>

</div>

${entry.status === 'ok' ? `<button class="btn-refollow" data-refollow="${entry.user.id}" data-log="${i}">Re-follow</button>` : ''}

</div>`).join('');

const header = done

? `<div style="text-align:center;padding:8px;font-weight:bold;color:green;border-bottom:2px solid #808080;margin-bottom:6px;">

DONE! Unfollowed ${S.logs.filter(e => e.status === 'ok').length} / ${S.logs.length}

</div>`

: `<div id="igu-progress-wrap" style="margin-bottom:4px"><div id="igu-progress-bar" style="width:${S.spct}%"></div></div>

<div id="igu-scan-status" style="margin-bottom:6px">Unfollowing... <span class="hl">${S.logs.filter(e => e.status !== 'pending').length} / ${S.seld.size}</span>${S.paus ? ' | <span class="wn">PAUSED</span>' : ''}</div>`;

mnEle.innerHTML = header + `<div id="igu-log">${rows || '<div class="igu-empty">Starting...</div>'}</div>`;

mnEle.querySelectorAll('[data-refollow]').forEach(btn => {

btn.addEventListener('click', async () => {

const uid = btn.dataset.refollow;

const idx = parseInt(btn.dataset.log);

btn.disabled = true; btn.textContent = '...';

const ok = await refUr(uid).catch(() => false);

if (ok) {

toast(`Re-followed ${S.logs[idx].user.username}`, 'ok');

btn.textContent = 'Done';

} else {

toast('Re-follow failed', 'error');

btn.disabled = false; btn.textContent = 'Re-follow';

}

});

});

};

const attUE = () => {

mnEle.querySelectorAll('[data-id]').forEach(el => {

el.addEventListener('click', (e) => {

if (e.target.dataset.wl) return;

const id = el.dataset.id;

if (S.seld.has(id)) S.seld.delete(id);

else S.seld.add(id);

el.classList.toggle('selected', S.seld.has(id));

updSt();

});

el.addEventListener('contextmenu', (e) => {

e.preventDefault();

shCtx(e.clientX, e.clientY, el.dataset.id, el.dataset.username);

});

});

mnEle.querySelectorAll('[data-wl]').forEach(el => {

el.addEventListener('click', (e) => {

e.stopPropagation();

const id = el.dataset.wl;

const user = S.usrs.find(u => u.id === id);

if (!user) return;

if (wlMap.has(id)) { wlMap.delete(id); toast(`Removed ${user.username} from whitelist`); }

else { wlMap.set(id, user); S.seld.delete(id); toast(`Whitelisted ${user.username}`, 'ok'); }

savWL(); rndUs();

});

});

mnEle.querySelectorAll('[data-tab]').forEach(el => {

el.addEventListener('click', () => {

S.tabn = el.dataset.tab; S.page = 1; S.seld.clear(); rndUs();

});

});

};

let ctxEl = null;

const clCtx = () => { ctxEl?.remove(); ctxEl = null; };

const shCtx = (x, y, id, username) => {

clCtx();

const user = S.usrs.find(u => u.id === id);

const inWL = wlMap.has(id);

const inSel = S.seld.has(id);

ctxEl = document.createElement('div');

ctxEl.id = 'igu-ctx';

ctxEl.innerHTML = `

<div class="igu-ctx-item" data-action="profile">Open Profile</div>

<div class="igu-ctx-item" data-action="select">${inSel ? 'Deselect' : 'Select'}</div>

<div class="igu-ctx-sep"></div>

<div class="igu-ctx-item" data-action="whitelist">${inWL ? 'Remove from Whitelist' : 'Add to Whitelist'}</div>

<div class="igu-ctx-sep"></div>

<div class="igu-ctx-item danger" data-action="unfollow-now">Unfollow Now</div>

`;

ctxEl.style.left = `${Math.min(x, window.innerWidth - 170)}px`;

ctxEl.style.top = `${Math.min(y, window.innerHeight - 130)}px`;

root.appendChild(ctxEl);

ctxEl.querySelectorAll('[data-action]').forEach(item => {

item.addEventListener('click', async () => {

clCtx();

switch (item.dataset.action) {

case 'profile':

window.open(`https://www.instagram.com/${username}/`, '_blank');

break;

case 'select':

if (inSel) S.seld.delete(id); else S.seld.add(id);

updSt(); rndUs();

break;

case 'whitelist':

if (inWL) { wlMap.delete(id); toast('Removed from whitelist'); }

else { wlMap.set(id, user); S.seld.delete(id); toast(`Whitelisted ${username}`, 'ok'); }

savWL(); rndUs();

break;

case 'unfollow-now':

if (!confirm(`Unfollow @${username}?`)) break;

const ok = await unfUr(id).catch(() => false);

if (ok) { S.usrs = S.usrs.filter(u => u.id !== id); S.seld.delete(id); toast(`Unfollowed @${username}`, 'ok'); rndUs(); }

else toast('Failed to unfollow', 'error');

break;

}

});

});

};

document.addEventListener('click', clCtx);

document.addEventListener('keydown', e => {

if (e.key === 'Escape') clCtx();

if (!root.contains(document.activeElement) && document.activeElement !== document.body) return;

if (e.key === ' ' && (S.phse === 'scanning' || S.phse === 'unfollowing')) { e.preventDefault(); tglPs(); }

if ((e.ctrlKey || e.metaKey) && e.key === 'a' && S.phse === 'ready') {

e.preventDefault();

const users = getDU();

if (S.seld.size === users.length) S.seld.clear();

else users.forEach(u => S.seld.add(u.id));

updSt(); rndUs();

}

});

const shSet = () => {

const m = document.createElement('div');

m.className = 'igu-modal-backdrop';

m.innerHTML = `

<div class="igu-modal">

<div class="igu-modal-titlebar">Settings</div>

<div class="igu-modal-body">

<div class="igu-modal-section">

<div class="igu-modal-sec-title">Scan Delays</div>

<div class="igu-cfg-row"><div class="igu-cfg-label">Min delay between requests</div><input class="igu-cfg-input" id="cfg-sdmin" type="number" value="${cfg.sdMn}" min="300" max="9999"><div class="igu-cfg-unit">ms</div></div>

<div class="igu-cfg-row"><div class="igu-cfg-label">Max delay between requests</div><input class="igu-cfg-input" id="cfg-sdmax" type="number" value="${cfg.sdMx}" min="300" max="9999"><div class="igu-cfg-unit">ms</div></div>

<div class="igu-cfg-row"><div class="igu-cfg-label">Requests before cooldown</div><input class="igu-cfg-input" id="cfg-sbatch" type="number" value="${cfg.sbSz}" min="1" max="20"><div class="igu-cfg-unit">#</div></div>

<div class="igu-cfg-row"><div class="igu-cfg-label">Scan batch cooldown</div><input class="igu-cfg-input" id="cfg-sbwait" type="number" value="${cfg.sbWt}" min="2000"><div class="igu-cfg-unit">ms</div></div>

</div>

<div class="igu-modal-section">

<div class="igu-modal-sec-title">Unfollow Delays</div>

<div class="igu-cfg-row"><div class="igu-cfg-label">Min delay between unfollows</div><input class="igu-cfg-input" id="cfg-udmin" type="number" value="${cfg.udMn}" min="1000"><div class="igu-cfg-unit">ms</div></div>

<div class="igu-cfg-row"><div class="igu-cfg-label">Max delay between unfollows</div><input class="igu-cfg-input" id="cfg-udmax" type="number" value="${cfg.udMx}" min="1000"><div class="igu-cfg-unit">ms</div></div>

<div class="igu-cfg-row"><div class="igu-cfg-label">Unfollows before cooldown</div><input class="igu-cfg-input" id="cfg-ubatch" type="number" value="${cfg.ubSz}" min="1" max="20"><div class="igu-cfg-unit">#</div></div>

<div class="igu-cfg-row"><div class="igu-cfg-label">Unfollow batch cooldown</div><input class="igu-cfg-input" id="cfg-ubwait" type="number" value="${cfg.ubWt}" min="30000"><div class="igu-cfg-unit">ms</div></div>

</div>

<div class="igu-warn-box">WARNING: Lowering these values increases ban risk. Default values simulate human behavior. USE AT YOUR OWN RISK.</div>

<div class="igu-modal-btns">

<button class="btn-modal" id="cfg-cancel">Cancel</button>

<button class="btn-modal danger" id="cfg-reset">Reset Defaults</button>

<button class="btn-modal" id="cfg-save">Save</button>

</div>

</div>

</div>`;

root.appendChild(m);

m.querySelector('#cfg-cancel').onclick = () => m.remove();

m.querySelector('#cfg-reset').onclick = () => {

Object.assign(cfg, dfCfg); savCF();

toast('Settings reset to defaults'); m.remove(); updSt();

};

m.querySelector('#cfg-save').onclick = () => {

cfg.sdMn = +m.querySelector('#cfg-sdmin').value;

cfg.sdMx = +m.querySelector('#cfg-sdmax').value;

cfg.sbSz = +m.querySelector('#cfg-sbatch').value;

cfg.sbWt = +m.querySelector('#cfg-sbwait').value;

cfg.udMn = +m.querySelector('#cfg-udmin').value;

cfg.udMx = +m.querySelector('#cfg-udmax').value;

cfg.ubSz = +m.querySelector('#cfg-ubatch').value;

cfg.ubWt = +m.querySelector('#cfg-ubwait').value;

savCF(); toast('Settings saved', 'ok'); m.remove(); updSt();

};

};

const shWLM = () => {

const m = document.createElement('div');

m.className = 'igu-modal-backdrop';

const rebld = () => {

const listEl = m.querySelector('#wl-list');

const entries = [...wlMap.values()];

listEl.innerHTML = entries.length === 0

? '<div class="igu-empty">Whitelist is empty.</div>'

: entries.map(u => `

<div class="igu-wl-row">

<img src="${esc(u.profile_pic_url)}" alt="" onerror="this.src=''">

<span class="wl-name">${esc(u.username)}</span>

<button class="btn-rm" data-rm="${u.id}">Remove</button>

</div>`).join('');

listEl.querySelectorAll('[data-rm]').forEach(btn => {

btn.onclick = () => { wlMap.delete(btn.dataset.rm); savWL(); rebld(); updSt(); };

});

};

m.innerHTML = `

<div class="igu-modal">

<div class="igu-modal-titlebar">Whitelist (${wlMap.size} users)</div>

<div class="igu-modal-body">

<div id="wl-list"></div>

<div class="igu-modal-btns">

<button class="btn-modal" id="wl-import">Import JSON</button>

<button class="btn-modal" id="wl-export" ${wlMap.size === 0 ? 'disabled' : ''}>Export JSON</button>

<button class="btn-modal danger" id="wl-clear" ${wlMap.size === 0 ? 'disabled' : ''}>Clear All</button>

<button class="btn-modal" id="wl-close">Close</button>

</div>

<input type="file" id="wl-file" accept=".json" style="display:none">

</div>

</div>`;

root.appendChild(m);

rebld();

m.querySelector('#wl-close').onclick = () => m.remove();

m.querySelector('#wl-export').onclick = () => {

const a = document.createElement('a');

a.href = URL.createObjectURL(new Blob([JSON.stringify([...wlMap.values()], null, 2)], { type: 'application/json' }));

a.download = `ig-whitelist-${new Date().toISOString().split('T')[0]}.json`;

a.click(); toast('Exported', 'ok');

};

m.querySelector('#wl-clear').onclick = () => {

if (!confirm('Clear entire whitelist?')) return;

wlMap.clear(); savWL(); rebld(); updSt(); toast('Whitelist cleared');

};

const fi = m.querySelector('#wl-file');

m.querySelector('#wl-import').onclick = () => fi.click();

fi.onchange = () => {

const f = fi.files[0]; if (!f) return;

const r = new FileReader();

r.onload = e => {

try {

const arr = JSON.parse(e.target.result);

if (!Array.isArray(arr)) throw new Error('Not an array');

arr.forEach(u => { if (u.id && u.username) wlMap.set(u.id, u); });

savWL(); rebld(); updSt(); toast(`Imported ${arr.length} entries`, 'ok');

} catch(err) { toast('Import failed: ' + err.message, 'error'); }

};

r.readAsText(f); fi.value = '';

};

};

const expCS = () => {

if (!S.usrs.length) { toast('No data to export', 'error'); return; }

const hdr = 'username,full_name,follows_you,is_verified,is_private,whitelisted';

const rows = S.usrs.map(u =>

[u.username, `"${(u.full_name || '').replace(/"/g, '""')}"`, u.follows_viewer, u.is_verified, u.is_private, wlMap.has(u.id)].join(',')

);

const a = document.createElement('a');

a.href = URL.createObjectURL(new Blob([[hdr, ...rows].join('\n')], { type: 'text/csv' }));

a.download = `ig-following-${new Date().toISOString().split('T')[0]}.csv`;

a.click(); toast('CSV exported', 'ok');

};

const runSc = async () => {

S.phse = 'scanning'; S.usrs = []; S.seld.clear(); S.spct = 0; S.paus = false;

btnPs.style.display = 'block'; btnPs.textContent = 'Pause';

setSt('Scanning...');

mnEle.innerHTML = `<div style="padding:20px;text-align:center;">Starting scan...</div>`;

rndUs();

let cursr = null, total = -1, loadd = 0, cycle = 0;

while (true) {

while (S.paus) await sleep(500);

try {

const edge = await ftchF(cursr);

if (total === -1) total = edge.count;

cursr = edge.page_info.has_next_page ? edge.page_info.end_cursor : null;

edge.edges.forEach(e => S.usrs.push(e.node));

loadd += edge.edges.length;

S.spct = total > 0 ? Math.round(loadd / total * 100) : 0;

S.rlHit = false;

rndUs();

} catch (err) {

if (S.rlHit) {

const wait = cfg.sbWt * 3;

S.rlEnd = Date.now() + wait;

shRLB(wait);

await sleep(wait);

rlBan.classList.remove('visible');

continue;

}

console.error('[IGU2]', err);

toast('Scan error - retrying...', 'warn');

await sleep(3000); continue;

}

if (!cursr) break;

cycle++;

await sleep(rnGss((cfg.sdMn + cfg.sdMx) / 2, (cfg.sdMx - cfg.sdMn) / 4));

if (cycle >= cfg.sbSz) {

cycle = 0;

toast(`Cooldown: ${fmtMs(cfg.sbWt)}`, 'warn', cfg.sbWt);

await sleep(cfg.sbWt);

}

}

S.phse = 'ready'; S.spct = 100;

btnPs.style.display = 'none';

setSt(`Scan complete. ${S.usrs.length} accounts loadd.`);

toast(`Scan complete! Found ${S.usrs.length} accounts.`, 'ok', 4000);

rndUs(); updSt();

};

const runUf = async () => {

const trgts = [...S.seld].map(id => S.usrs.find(u => u.id === id)).filter(Boolean);

if (!trgts.length) return;

S.phse = 'unfollowing'; S.logs = []; S.spct = 0; S.paus = false;

S.ufSt = Date.now();

btnPs.style.display = 'block'; btnPs.textContent = 'Pause';

setSt(`Unfollowing ${trgts.length} accounts...`);

rndLg();

let btchC = 0;

for (let i = 0; i < trgts.length; i++) {

while (S.paus) await sleep(500);

const user = trgts[i];

const entry = { user, status: 'pending' };

S.logs.push(entry);

S.spct = Math.round(i / trgts.length * 100);

rndLg();

try {

const ok = await unfUr(user.id);

entry.status = ok ? 'ok' : 'error';

if (ok) { S.usrs = S.usrs.filter(u => u.id !== user.id); S.seld.delete(user.id); }

} catch(err) {

if (S.rlHit) {

const wait = cfg.ubWt;

S.rlEnd = Date.now() + wait;

shRLB(wait);

toast(`Rate limit - pausing ${fmtMs(wait)}`, 'warn', wait);

await sleep(wait);

rlBan.classList.remove('visible');

i--; entry.status = 'pending'; S.logs.pop();

continue;

}

entry.status = 'error';

}

rndLg();

if (i < trgts.length - 1) {

await sleep(rnGss((cfg.udMn + cfg.udMx) / 2, (cfg.udMx - cfg.udMn) / 3));

btchC++;

if (btchC >= cfg.ubSz) {

btchC = 0;

toast(`Batch done - cooling down ${fmtMs(cfg.ubWt)}`, 'warn', cfg.ubWt);

await sleep(cfg.ubWt);

}

}

}

S.phse = 'done'; S.spct = 100;

btnPs.style.display = 'none';

const ok = S.logs.filter(e => e.status === 'ok').length;

setSt(`Done. Unfollowed ${ok}/${trgts.length}.`);

toast(`Done! Unfollowed ${ok} / ${trgts.length}`, 'ok', 6000);

rndLg(); updSt();

};

const shRLB = (ms) => {

rlBan.classList.add('visible');

const end = Date.now() + ms;

const t = setInterval(() => {

const rem = end - Date.now();

if (rem <= 0) { clearInterval(t); rlBan.classList.remove('visible'); return; }

rlCd.textContent = fmtMs(rem);

}, 1000);

rlCd.textContent = fmtMs(ms);

};

const tglPs = () => {

S.paus = !S.paus;

btnPs.textContent = S.paus ? 'Resume' : 'Pause';

toast(S.paus ? 'Paused.' : 'Resumed.', 'warn', 1500);

setSt(S.paus ? 'Paused.' : 'Running...');

};

$('f-nonfollow').onchange = e => { S.fltr.nonFollow = e.target.checked; S.page = 1; rndUs(); };

$('f-follow').onchange = e => { S.fltr.follow = e.target.checked; S.page = 1; rndUs(); };

$('f-verified').onchange = e => { S.fltr.verified = e.target.checked; S.page = 1; rndUs(); };

$('f-private').onchange = e => { S.fltr.priv = e.target.checked; S.page = 1; rndUs(); };

$('f-nopic').onchange = e => { S.fltr.noPic = e.target.checked; S.page = 1; rndUs(); };

$('igu-search').oninput = e => { S.fltr.q = e.target.value; S.page = 1; rndUs(); };

$('igu-sort').onchange = e => { S.sort = e.target.value; S.page = 1; rndUs(); };

$('btn-view-grid').onclick = () => { S.view = 'grid'; $('btn-view-grid').classList.add('active'); $('btn-view-list').classList.remove('active'); rndUs(); };

$('btn-view-list').onclick = () => { S.view = 'list'; $('btn-view-list').classList.add('active'); $('btn-view-grid').classList.remove('active'); rndUs(); };

$('igu-prev').onclick = () => { if (S.page > 1) { S.page--; rndUs(); } };

$('igu-next').onclick = () => { const u = getDU(); if (S.page < mxPag(u)) { S.page++; rndUs(); } };

$('igu-btn-scan').onclick = () => runSc();

$('igu-btn-unfollow').onclick = () => {

if (!S.seld.size) return;

const { level } = safLv();

const warn = level === 'risky' ? '\n\nWARNING: Your delay settings are risky!' : '';

if (!confirm(`Unfollow ${S.seld.size} account(s)?${warn}`)) return;

runUf();

};

$('igu-btn-pause').onclick = tglPs;

$('igu-btn-cfg').onclick = shSet;

$('igu-btn-wl').onclick = shWLM;

$('igu-btn-csv').onclick = expCS;

$('igu-btn-close').onclick = () => {

if ((S.phse === 'scanning' || S.phse === 'unfollowing') && !confirm('Operation in progress. Close anyway?')) return;

root.remove();

};

updSt();

setSt('Ready. Click [SCAN] to start.');

toast('FuckFollowFarmers v1.0 ready! Click [SCAN] to start.', 'ok', 4000);

})();
