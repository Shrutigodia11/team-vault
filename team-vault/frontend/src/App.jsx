import { useState, useEffect, useCallback } from 'react';
import { api } from './api';

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const ICONS = {
  lock:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/><circle cx="12" cy="16" r="1.5" fill="currentColor" stroke="none"/></svg>`,
  link:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  server:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="20" height="7" rx="2"/><rect x="2" y="14" width="20" height="7" rx="2"/><circle cx="6" cy="6.5" r="1" fill="currentColor"/><circle cx="6" cy="17.5" r="1" fill="currentColor"/></svg>`,
  activity: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
  user:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`,
  signout:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  search:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  plus:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  globe:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 3c-2.5 3-4 5.5-4 9s1.5 6 4 9M12 3c2.5 3 4 5.5 4 9s-1.5 6-4 9M3 12h18"/></svg>`,
  key:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 7a2 2 0 1 1 2 2M11.5 11.5A7 7 0 1 0 5 5"/><path d="m5 19 5-5M8 19l-3-3"/></svg>`,
  note:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 3 14 9 20 9"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></svg>`,
  monitor:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 20h8M12 18v2"/></svg>`,
  spinner:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,
};

const TYPE_ICON = {
  "Web Login": "globe", "Server / VPS": "server", "iDRAC / iLO": "monitor",
  "API Key": "key", "SSH Key": "lock", "Saved Link": "link", "Secure Note": "note",
};

const CRED_TYPES = ["Web Login","Server / VPS","iDRAC / iLO","API Key","SSH Key","Saved Link","Secure Note"];
const TAGS = ["Production","Development","Staging","Client","Internal","Cloud","Database"];
const EXPIRY_OPTS = [
  { label:"Never expires", value:"" },
  { label:"1 Hour",  value: new Date(Date.now()+3600000).toISOString() },
  { label:"8 Hours", value: new Date(Date.now()+28800000).toISOString() },
  { label:"24 Hours",value: new Date(Date.now()+86400000).toISOString() },
  { label:"7 Days",  value: new Date(Date.now()+604800000).toISOString() },
  { label:"30 Days", value: new Date(Date.now()+2592000000).toISOString() },
];

// ─── CSS ──────────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');
*,::before,::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#f5f5f7;--surface:#ffffff;--surface2:rgba(0,0,0,0.04);--surface3:rgba(0,0,0,0.06);
  --border:rgba(0,0,0,0.08);--border-strong:rgba(0,0,0,0.14);
  --text:#1d1d1f;--text2:#424245;--text3:#6e6e73;--text4:#aeaeb2;
  --blue:#0071e3;--red:#ff3b30;--green:#34c759;--orange:#ff9500;
  --radius:16px;--radius-sm:10px;
  --shadow-sm:0 1px 3px rgba(0,0,0,0.08),0 1px 2px rgba(0,0,0,0.04);
  --shadow:0 4px 16px rgba(0,0,0,0.08),0 1px 4px rgba(0,0,0,0.04);
  --shadow-lg:0 20px 60px rgba(0,0,0,0.12),0 4px 16px rgba(0,0,0,0.06);
  --font:'Inter',-apple-system,BlinkMacSystemFont,'SF Pro Display',sans-serif;
}
@media (prefers-color-scheme:dark){
  :root{
    --bg:#000;--surface:#1c1c1e;--surface2:rgba(255,255,255,0.06);--surface3:rgba(255,255,255,0.09);
    --border:rgba(255,255,255,0.1);--border-strong:rgba(255,255,255,0.16);
    --text:#f5f5f7;--text2:#c7c7cc;--text3:#8e8e93;--text4:#48484a;
    --shadow-sm:0 1px 3px rgba(0,0,0,0.5);--shadow:0 4px 24px rgba(0,0,0,0.5);
    --shadow-lg:0 20px 60px rgba(0,0,0,0.7);
  }
}
body{background:var(--bg);font-family:var(--font);font-size:14px;color:var(--text);-webkit-font-smoothing:antialiased}
::-webkit-scrollbar{width:0}
:focus-visible{outline:2px solid var(--blue);outline-offset:2px;border-radius:6px}
.app{display:flex;height:100vh;overflow:hidden}
.sidebar{width:240px;flex-shrink:0;background:rgba(255,255,255,0.85);backdrop-filter:blur(40px) saturate(180%);-webkit-backdrop-filter:blur(40px) saturate(180%);border-right:0.5px solid var(--border);display:flex;flex-direction:column}
@media (prefers-color-scheme:dark){.sidebar{background:rgba(28,28,30,0.92)}}
.sb-top{padding:20px 16px 12px;flex:1}
.sb-logo{display:flex;align-items:center;gap:10px;padding:6px 4px 18px}
.sb-logo-icon{width:32px;height:32px;border-radius:8px;background:var(--text);display:flex;align-items:center;justify-content:center}
.sb-logo-icon svg{width:16px;height:16px;color:var(--bg)}
.sb-logo-text{font-size:15px;font-weight:600;letter-spacing:-0.3px}
.sb-section{font-size:11px;font-weight:500;color:var(--text4);text-transform:uppercase;letter-spacing:0.8px;padding:8px 12px 4px}
.nav-item{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:var(--radius-sm);cursor:pointer;font-size:13.5px;font-weight:400;color:var(--text3);transition:all .12s;margin-bottom:1px}
.nav-item svg{width:16px;height:16px;flex-shrink:0;opacity:0.7}
.nav-item:hover{background:var(--surface2);color:var(--text)}
.nav-item.active{background:var(--surface3);color:var(--text);font-weight:500}
.nav-item.active svg,.nav-item:hover svg{opacity:1}
.sb-bottom{padding:12px 16px 16px;border-top:0.5px solid var(--border)}
.sb-user{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:var(--radius-sm);cursor:pointer;transition:background .12s}
.sb-user:hover{background:var(--surface2)}
.main{flex:1;display:flex;flex-direction:column;overflow:hidden}
.topbar{padding:14px 28px;display:flex;align-items:center;gap:12px;border-bottom:0.5px solid var(--border)}
.topbar-title{font-size:20px;font-weight:600;letter-spacing:-0.4px}
.topbar-sub{font-size:12px;color:var(--text3);margin-top:2px}
.content{flex:1;overflow-y:auto;padding:24px 28px}
.stats-row{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:24px}
.stat{background:var(--surface);border:0.5px solid var(--border);border-radius:var(--radius);padding:18px 20px;box-shadow:var(--shadow-sm)}
.stat-num{font-size:32px;font-weight:300;letter-spacing:-1px;line-height:1}
.stat-lbl{font-size:12px;color:var(--text3);margin-top:6px}
.stat-icon{margin-bottom:12px}
.stat-icon svg{width:20px;height:20px;color:var(--text3)}
.filter-bar{display:flex;gap:8px;margin-bottom:20px;align-items:center}
.search-box{position:relative;flex:1;max-width:300px}
.search-icon{position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--text4);display:flex;pointer-events:none}
.search-icon svg{width:14px;height:14px}
.input{width:100%;padding:8px 12px;border-radius:var(--radius-sm);border:0.5px solid var(--border-strong);background:var(--surface);color:var(--text);font-family:var(--font);font-size:13px;outline:none;transition:border-color .15s}
.input:focus{border-color:var(--blue)}
.input::placeholder{color:var(--text4)}
.search-input{padding-left:32px}
select.input option{background:var(--surface)}
textarea.input{resize:vertical;min-height:64px}
.cards-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.card{background:var(--surface);border:0.5px solid var(--border);border-radius:var(--radius);padding:20px;cursor:pointer;box-shadow:var(--shadow-sm);transition:all .2s ease}
.card:hover{box-shadow:var(--shadow);transform:translateY(-1px);border-color:var(--border-strong)}
.card-head{display:flex;align-items:flex-start;gap:14px;margin-bottom:16px}
.type-icon{width:38px;height:38px;border-radius:10px;background:var(--surface2);border:0.5px solid var(--border);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.type-icon svg{width:18px;height:18px;color:var(--text2)}
.card-title{font-size:14px;font-weight:500;color:var(--text);letter-spacing:-0.2px;line-height:1.3}
.card-subtitle{font-size:12px;color:var(--text3);margin-top:2px}
.card-field{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;background:var(--surface2);border-radius:8px;margin-bottom:4px}
.field-key{font-size:10px;font-weight:500;color:var(--text4);text-transform:uppercase;letter-spacing:0.5px;margin-right:8px;flex-shrink:0}
.field-val{font-size:12px;color:var(--text2);font-family:'SF Mono','Fira Code',monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.card-footer{display:flex;align-items:center;margin-top:14px;padding-top:12px;border-top:0.5px solid var(--border);gap:6px}
.tag{font-size:11px;font-weight:500;padding:3px 9px;border-radius:99px;background:var(--surface2);color:var(--text3);border:0.5px solid var(--border)}
.expiry-badge{font-size:11px;font-weight:500;padding:3px 9px;border-radius:99px}
.copy-btn{font-size:11px;font-weight:500;padding:4px 10px;border-radius:6px;border:0.5px solid var(--border-strong);background:transparent;color:var(--text3);cursor:pointer;font-family:var(--font);transition:all .1s;flex-shrink:0}
.copy-btn:hover{background:var(--blue);color:#fff;border-color:transparent}
.copy-btn.ok{background:var(--green);color:#fff;border-color:transparent}
.btn{display:inline-flex;align-items:center;gap:7px;padding:8px 18px;border-radius:20px;font-size:13px;font-weight:500;cursor:pointer;border:none;font-family:var(--font);transition:all .15s;letter-spacing:-0.1px}
.btn-blue{background:var(--blue);color:#fff}
.btn-blue:hover{background:#0077ed}
.btn-secondary{background:var(--surface2);color:var(--text);border:0.5px solid var(--border-strong)}
.btn-secondary:hover{background:var(--surface3)}
.btn-destructive{background:var(--red);color:#fff}
.btn svg{width:14px;height:14px}
.overlay{position:fixed;inset:0;background:rgba(0,0,0,0.36);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:200;padding:16px}
.modal{background:var(--surface);border:0.5px solid var(--border);border-radius:20px;padding:28px;width:100%;max-width:480px;max-height:92vh;overflow-y:auto;box-shadow:var(--shadow-lg)}
.modal-title{font-size:18px;font-weight:600;letter-spacing:-0.4px;margin-bottom:20px}
.field-group{margin-bottom:14px}
.field-label{display:block;font-size:11px;font-weight:500;color:var(--text3);margin-bottom:5px;text-transform:uppercase;letter-spacing:0.4px}
.list-surface{background:var(--surface);border:0.5px solid var(--border);border-radius:var(--radius);overflow:hidden;box-shadow:var(--shadow-sm)}
.list-header{padding:14px 20px 12px;border-bottom:0.5px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.list-row{display:flex;align-items:center;gap:14px;padding:14px 20px;border-bottom:0.5px solid var(--border);transition:background .1s}
.list-row:last-child{border-bottom:none}
.list-row:hover{background:var(--surface2)}
.avatar{border-radius:50%;background:var(--surface3);border:0.5px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:600;color:var(--text3);flex-shrink:0;letter-spacing:0.5px}
.detail-row{padding:12px 0;border-bottom:0.5px solid var(--border)}
.detail-key{font-size:11px;font-weight:500;color:var(--text4);text-transform:uppercase;letter-spacing:0.4px;margin-bottom:6px}
.detail-val{font-size:13px;color:var(--text);font-family:'SF Mono','Fira Code',monospace;flex:1;word-break:break-all}
.seg-ctrl{display:inline-flex;background:var(--surface2);border-radius:var(--radius-sm);padding:2px;margin-bottom:20px;border:0.5px solid var(--border)}
.seg-btn{padding:7px 18px;border-radius:8px;font-size:13px;cursor:pointer;border:none;font-family:var(--font);color:var(--text3);background:transparent;transition:all .15s}
.seg-btn.active{background:var(--surface);color:var(--text);font-weight:500;box-shadow:var(--shadow-sm)}
.toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:rgba(28,28,30,0.92);backdrop-filter:blur(20px);color:#f5f5f7;padding:10px 20px;border-radius:20px;font-size:13px;font-weight:500;z-index:999;border:0.5px solid rgba(255,255,255,0.1);box-shadow:0 8px 32px rgba(0,0,0,0.3);animation:toastIn .2s ease;white-space:nowrap}
@keyframes toastIn{from{opacity:0;transform:translateX(-50%) translateY(6px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
.empty-state{text-align:center;padding:60px;color:var(--text4);font-size:14px}
.error-text{font-size:12px;color:var(--red);margin-bottom:12px;padding:8px 12px;background:rgba(255,59,48,.06);border-radius:8px;border:0.5px solid rgba(255,59,48,.2)}
@keyframes spin{to{transform:rotate(360deg)}}
.spin{animation:spin 1s linear infinite;display:inline-flex}
`;

// ─── Helpers ─────────────────────────────────────────────────────────────────
const Ico = ({ k, size = 16, cls = "" }) => (
  <span className={cls} dangerouslySetInnerHTML={{ __html: (ICONS[k] || ICONS.note).replace('viewBox', `width="${size}" height="${size}" viewBox`) }} style={{ display: "flex", alignItems: "center" }} />
);

const Av = ({ name = "?", size = 28 }) => (
  <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.32 }}>
    {name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
  </div>
);

const formatExpiry = (expiryAt) => {
  if (!expiryAt) return null;
  const diff = new Date(expiryAt) - Date.now();
  if (diff <= 0) return { label: "Expired", urgent: true };
  const h = Math.floor(diff / 3600000);
  if (h < 1) return { label: "< 1 hour", urgent: true };
  if (h < 24) return { label: `${h}h remaining`, urgent: h < 8 };
  return { label: `${Math.floor(h / 24)}d remaining`, urgent: false };
};

const BLANK_CRED = { type:"Web Login", title:"", subtitle:"", ip:"", username:"", password:"", port:"", url:"", notes:"", tag:"Production", visibility:"all", expiry_at:"", viewers:[] };

// ─── Credential Form Fields (reusable) ───────────────────────────────────────
const CredForm = ({ nc, setNc, users, formErr }) => (
  <>
    <div className="field-group">
      <label className="field-label">Type</label>
      <select className="input" value={nc.type} onChange={e => setNc(p => ({ ...p, type: e.target.value }))}>
        {CRED_TYPES.map(t => <option key={t}>{t}</option>)}
      </select>
    </div>
    <div className="field-group">
      <label className="field-label">Title</label>
      <input className="input" placeholder="e.g. Production Server" value={nc.title} onChange={e => setNc(p => ({ ...p, title: e.target.value }))} />
    </div>
    <div className="field-group">
      <label className="field-label">Subtitle</label>
      <input className="input" placeholder="e.g. DigitalOcean — us-east-1" value={nc.subtitle} onChange={e => setNc(p => ({ ...p, subtitle: e.target.value }))} />
    </div>
    {["Server / VPS","iDRAC / iLO","SSH Key"].includes(nc.type) && (
      <div style={{ display:"grid", gridTemplateColumns:"1fr 84px", gap:8 }} className="field-group">
        <div>
          <label className="field-label">IP Address</label>
          <input className="input" placeholder="192.168.1.1" value={nc.ip} onChange={e => setNc(p => ({ ...p, ip: e.target.value }))} />
        </div>
        <div>
          <label className="field-label">Port</label>
          <input className="input" placeholder="22" value={nc.port} onChange={e => setNc(p => ({ ...p, port: e.target.value }))} />
        </div>
      </div>
    )}
    {!["Secure Note","Saved Link"].includes(nc.type) && (
      <>
        <div className="field-group">
          <label className="field-label">Username</label>
          <input className="input" value={nc.username} onChange={e => setNc(p => ({ ...p, username: e.target.value }))} />
        </div>
        <div className="field-group">
          <label className="field-label">Password / Key</label>
          <input className="input" type="password" value={nc.password} onChange={e => setNc(p => ({ ...p, password: e.target.value }))} />
        </div>
      </>
    )}
    {["Web Login","Saved Link","iDRAC / iLO"].includes(nc.type) && (
      <div className="field-group">
        <label className="field-label">URL</label>
        <input className="input" placeholder="https://" value={nc.url} onChange={e => setNc(p => ({ ...p, url: e.target.value }))} />
      </div>
    )}
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
      <div>
        <label className="field-label">Tag</label>
        <select className="input" value={nc.tag} onChange={e => setNc(p => ({ ...p, tag: e.target.value }))}>
          {TAGS.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="field-label">Auto-destroy</label>
        <select className="input" value={nc.expiry_at} onChange={e => setNc(p => ({ ...p, expiry_at: e.target.value }))}>
          {EXPIRY_OPTS.map(o => <option key={o.label} value={o.value}>{o.label}</option>)}
        </select>
      </div>
    </div>
    <div className="field-group">
      <label className="field-label">Visibility</label>
      <select className="input" value={nc.visibility} onChange={e => setNc(p => ({ ...p, visibility: e.target.value }))}>
        <option value="all">All team members</option>
        <option value="specific">Specific members only</option>
        <option value="personal">Only me (personal)</option>
      </select>
    </div>
    {nc.visibility === "specific" && (
      <div className="field-group">
        <label className="field-label">Grant access</label>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {users.map(u => (
            <label key={u.id} style={{ display:"flex", alignItems:"center", gap:6, cursor:"pointer", padding:"6px 12px", borderRadius:99, border:`0.5px solid ${nc.viewers.includes(u.id) ? "var(--blue)" : "var(--border)"}`, background: nc.viewers.includes(u.id) ? "rgba(0,113,227,.08)" : "var(--surface2)", fontSize:12, color:"var(--text)", fontFamily:"var(--font)", transition:"all .12s" }}>
              <input type="checkbox" style={{ display:"none" }} checked={nc.viewers.includes(u.id)} onChange={e => setNc(p => ({ ...p, viewers: e.target.checked ? [...p.viewers, u.id] : p.viewers.filter(id => id !== u.id) }))} />
              {u.name}
            </label>
          ))}
        </div>
      </div>
    )}
    <div className="field-group">
      <label className="field-label">Notes</label>
      <textarea className="input" value={nc.notes} onChange={e => setNc(p => ({ ...p, notes: e.target.value }))} />
    </div>
    {formErr && <div className="error-text">{formErr}</div>}
  </>
);

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser]             = useState(null);
  const [page, setPage]             = useState("vault");
  const [creds, setCreds]           = useState([]);
  const [users, setUsers]           = useState([]);
  const [activity, setActivity]     = useState([]);
  const [loading, setLoading]       = useState(false);
  const [search, setSearch]         = useState("");
  const [ftType, setFtType]         = useState("All");
  const [ftTag, setFtTag]           = useState("All");
  const [showAdd, setShowAdd]       = useState(false);
  const [detail, setDetail]         = useState(null);
  const [detailFull, setDetailFull] = useState(null);
  const [adminTab, setAdminTab]     = useState("users");
  const [revealed, setRevealed]     = useState(false);
  const [copied, setCopied]         = useState({});
  const [toast, setToast]           = useState(null);
  const [nc, setNc]                 = useState(BLANK_CRED);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPw, setLoginPw]       = useState("");
  const [loginErr, setLoginErr]     = useState("");
  const [formErr, setFormErr]       = useState("");
  const [isAuthed, setIsAuthed]     = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMember, setNewMember]   = useState({ name: "", email: "", password: "", role: "member" });
  const [editMode, setEditMode]     = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareData, setShareData]   = useState(null);
  const [shareForm, setShareForm]   = useState({ maxViews: 1, expiresHours: 24 });
  const [shares, setShares]         = useState([]);

  // ── Check token on mount ──────────────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('vault_token');
    if (!token) { setIsAuthed(false); return; }
    api.me()
      .then(u => { setUser(u); setIsAuthed(true); })
      .catch(() => { localStorage.removeItem('vault_token'); setIsAuthed(false); });
  }, []);

  const showT = (m) => { setToast(m); setTimeout(() => setToast(null), 2200); };

  const copy = (text, k) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(p => ({ ...p, [k]: true }));
    setTimeout(() => setCopied(p => ({ ...p, [k]: false })), 1500);
    showT("Copied");
  };

  const loadCreds    = useCallback(() => api.getCredentials().then(setCreds).catch(() => {}), []);
  const loadUsers    = useCallback(() => api.getUsers().then(setUsers).catch(() => {}), []);
  const loadActivity = useCallback(() => api.getActivity().then(setActivity).catch(() => {}), []);

  useEffect(() => { if (isAuthed) { loadCreds(); loadUsers(); } }, [isAuthed, loadCreds, loadUsers]);
  useEffect(() => { if (page === "activity") loadActivity(); }, [page, loadActivity]);
  useEffect(() => { if (page === "admin" && user?.role === "admin") loadUsers(); }, [page, user, loadUsers]);

  // ── Auth ──────────────────────────────────────────────────────────────────────
  const doLogin = async () => {
    setLoginErr("");
    try {
      const { token, user: u } = await api.login(loginEmail, loginPw);
      localStorage.setItem('vault_token', token);
      setUser(u); setIsAuthed(true);
    } catch (e) { setLoginErr(e.message); }
  };

  const logout = () => { localStorage.removeItem('vault_token'); setUser(null); setIsAuthed(false); };

  // ── Credentials ───────────────────────────────────────────────────────────────
  const openDetail = async (c) => {
    setDetail(c); setRevealed(false);
    try {
      const full = await api.getCredential(c.id);
      setDetailFull(full);
    } catch { setDetailFull(c); }
  };

  const closeDetail = () => { setDetail(null); setDetailFull(null); setEditMode(false); };

  const startEdit = () => {
    setEditMode(true);
    setNc({
      type:       detail.type,
      title:      detail.title,
      subtitle:   detail.subtitle   || "",
      ip:         detail.ip         || "",
      port:       detail.port       || "",
      username:   detail.username   || "",
      password:   detailFull?.password || "",
      url:        detail.url        || "",
      notes:      detail.notes      || "",
      tag:        detail.tag        || "",
      visibility: detail.visibility,
      expiry_at:  detail.expiry_at  || "",
      viewers:    detail.viewers    || [],
    });
  };

  const addCred = async () => {
    setFormErr("");
    if (!nc.title) { setFormErr("Title is required"); return; }
    setLoading(true);
    try {
      await api.addCredential({ ...nc, expiry_at: nc.expiry_at || null });
      await loadCreds();
      setShowAdd(false); setNc(BLANK_CRED);
      showT("Credential saved");
    } catch (e) { setFormErr(e.message); }
    setLoading(false);
  };

  const updateCred = async () => {
    setFormErr("");
    if (!nc.title) { setFormErr("Title is required"); return; }
    setLoading(true);
    try {
      await api.updateCredential(detail.id, { ...nc, expiry_at: nc.expiry_at || null });
      await loadCreds();
      closeDetail(); setNc(BLANK_CRED);
      showT("Credential updated");
    } catch (e) { setFormErr(e.message); }
    setLoading(false);
  };

  const deleteCred = async (id) => {
    try {
      await api.deleteCredential(id);
      await loadCreds();
      closeDetail();
      showT("Deleted");
    } catch (e) { showT(e.message); }
  };

  // ── Users ─────────────────────────────────────────────────────────────────────
  const updateRole = async (id, role) => {
    try { await api.updateRole(id, role); await loadUsers(); showT("Role updated"); }
    catch (e) { showT(e.message); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Remove this user?")) return;
    try { await api.deleteUser(id); await loadUsers(); showT("User removed"); }
    catch (e) { showT(e.message); }
  };

  const addMember = async () => {
    setFormErr("");
    if (!newMember.name || !newMember.email || !newMember.password) {
      setFormErr("All fields are required"); return;
    }
    setLoading(true);
    try {
      await api.createUser(newMember.name, newMember.email, newMember.password, newMember.role);
      await loadUsers();
      setShowAddMember(false);
      setNewMember({ name: "", email: "", password: "", role: "member" });
      showT("Member added successfully");
    } catch (e) { setFormErr(e.message); }
    setLoading(false);
  };

  // ── Sharing ───────────────────────────────────────────────────────────────────
  const loadShares = async () => {
    try {
      const data = await api.getCredentialShares(detail.id);
      setShares(data);
    } catch (e) { showT(e.message); }
  };

  const openShareModal = () => {
    setShareForm({ maxViews: 1, expiresHours: 24 });
    setShareData(null);
    setShowShareModal(true);
    loadShares();
  };

  const shareCredential = async () => {
    setFormErr("");
    setLoading(true);
    try {
      const share = await api.shareCredential(detail.id, shareForm.maxViews, shareForm.expiresHours);
      setShareData(share);
      showT("Share link created successfully");
    } catch (e) { setFormErr(e.message); }
    setLoading(false);
  };

  const deleteShare = async (shareId) => {
    try {
      await api.deleteShare(shareId);
      await loadShares();
      showT("Share link deleted");
    } catch (e) { showT(e.message); }
  };

  // ── Derived data ──────────────────────────────────────────────────────────────
  const visible = creds.filter(c => {
    if (ftType !== "All" && c.type !== ftType) return false;
    if (ftTag  !== "All" && c.tag  !== ftTag)  return false;
    if (search && ![c.title, c.subtitle||"", c.ip||"", c.username||""].join(" ").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = [
    { label:"Credentials", value: creds.length,                                                              icon:"lock"     },
    { label:"Servers",     value: creds.filter(c => ["Server / VPS","iDRAC / iLO"].includes(c.type)).length, icon:"server"   },
    { label:"Expiring",    value: creds.filter(c => formatExpiry(c.expiry_at)?.urgent).length,               icon:"activity" },
    { label:"Saved Links", value: creds.filter(c => c.type === "Saved Link").length,                         icon:"link"     },
  ];

  const NavItem = ({ k, label }) => {
    const iconKey = k === "vault" ? "lock" : k === "personal" ? "user" : k === "links" ? "link" : k === "servers" ? "server" : k === "activity" ? "activity" : "user";
    return (
      <div className={`nav-item${page === k ? " active" : ""}`} onClick={() => setPage(k)}>
        <Ico k={iconKey} />
        {label}
      </div>
    );
  };

  // ── AUTH SCREEN ───────────────────────────────────────────────────────────────
  if (!isAuthed) return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"var(--font)", padding:16 }}>
      <style>{CSS}</style>
      <div style={{ width:"100%", maxWidth:360 }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:52, height:52, borderRadius:14, background:"var(--text)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" }}>
            <img src="/assets/company_logo.png" alt="Joy Password Manager" style={{ width:32, height:32, objectFit:"contain" }} />
          </div>
          <div style={{ fontSize:24, fontWeight:600, letterSpacing:"-0.5px" }}>Joy Password Manager</div>
          <div style={{ fontSize:13, color:"var(--text3)", marginTop:6 }}>Secure credentials for your team</div>
        </div>
        <div style={{ background:"var(--surface)", border:"0.5px solid var(--border)", borderRadius:20, padding:26, boxShadow:"var(--shadow)" }}>
          <div className="field-group">
            <label className="field-label">Email</label>
            <input className="input" type="email" placeholder="you@company.com" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
          </div>
          <div className="field-group" style={{ marginBottom:16 }}>
            <label className="field-label">Password</label>
            <input className="input" type="password" placeholder="Password" value={loginPw} onChange={e => setLoginPw(e.target.value)} onKeyDown={e => e.key === "Enter" && doLogin()} />
          </div>
          {loginErr && <div className="error-text">{loginErr}</div>}
          <button className="btn btn-blue" style={{ width:"100%", justifyContent:"center", padding:"11px" }} onClick={doLogin}>
            Sign In
          </button>
        </div>
      </div>
    </div>
  );

  // ── MAIN APP ──────────────────────────────────────────────────────────────────
  const navItems = [
    { k:"vault",    label:"Vault"       },
    { k:"personal", label:"Personal"    },
    { k:"links",    label:"Saved Links" },
    { k:"servers",  label:"Servers"     },
    { k:"activity", label:"Activity"    },
    ...(user?.role === "admin" ? [{ k:"admin", label:"Settings" }] : []),
  ];
  const titles = { vault:"Vault", personal:"Personal", links:"Saved Links", servers:"Servers", activity:"Activity", admin:"Settings" };

  return (
    <div className="app">
      <style>{CSS}</style>

      {/* ── SIDEBAR ── */}
      <div className="sidebar">
        <div className="sb-top">
          <div className="sb-logo">
            <div className="sb-logo-icon">
              <img src="/assets/company_logo.png" alt="Logo" style={{ width:16, height:16, objectFit:"contain" }} />
            </div>
            <span className="sb-logo-text">Joy Password Manager</span>
          </div>
          <div className="sb-section">Navigation</div>
          {navItems.map(n => <NavItem key={n.k} {...n} />)}
        </div>
        <div className="sb-bottom">
          <div className="sb-user" onClick={logout}>
            <Av name={user?.name} size={28} />
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:12, fontWeight:500, color:"var(--text)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user?.name}</div>
              <div style={{ fontSize:11, color:"var(--text4)" }}>{user?.role === "admin" ? "Administrator" : "Member"}</div>
            </div>
            <Ico k="signout" size={14} />
          </div>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div className="main">
        <div className="topbar">
          <div style={{ flex:1 }}>
            <div className="topbar-title">{titles[page]}</div>
          </div>
          {["vault","personal","links","servers"].includes(page) && (
            <button className="btn btn-blue" onClick={() => { setNc(BLANK_CRED); setFormErr(""); setShowAdd(true); }}>
              <Ico k="plus" size={14} />Add New
            </button>
          )}
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"6px 12px", background:"var(--surface2)", border:"0.5px solid var(--border)", borderRadius:99 }}>
            <Av name={user?.name} size={20} />
            <span style={{ fontSize:12, color:"var(--text3)", fontWeight:500 }}>{user?.name}</span>
          </div>
        </div>

        <div className="content">

          {/* ── VAULT ── */}
          {page === "vault" && (
            <>
              <div className="stats-row">
                {stats.map(s => (
                  <div key={s.label} className="stat">
                    <div className="stat-icon"><Ico k={s.icon} size={20} /></div>
                    <div className="stat-num">{s.value}</div>
                    <div className="stat-lbl">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="filter-bar">
                <div className="search-box">
                  <span className="search-icon"><Ico k="search" size={14} /></span>
                  <input className="input search-input" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="input" style={{ width:"auto" }} value={ftType} onChange={e => setFtType(e.target.value)}>
                  <option value="All">All Types</option>
                  {CRED_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
                <select className="input" style={{ width:"auto" }} value={ftTag} onChange={e => setFtTag(e.target.value)}>
                  <option value="All">All Tags</option>
                  {TAGS.map(t => <option key={t}>{t}</option>)}
                </select>
                <div style={{ flex:1 }} />
                <span style={{ fontSize:12, color:"var(--text4)" }}>{visible.length} items</span>
              </div>
              {visible.length === 0 && (
                <div className="empty-state">
                  {creds.length === 0 ? "No credentials yet — add your first one" : "No results"}
                </div>
              )}
              <div className="cards-grid">
                {visible.map(c => {
                  const exp = formatExpiry(c.expiry_at);
                  const ik  = TYPE_ICON[c.type] || "note";
                  return (
                    <div key={c.id} className="card" onClick={() => openDetail(c)}>
                      <div className="card-head">
                        <div className="type-icon"><Ico k={ik} size={18} /></div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div className="card-title">{c.title}</div>
                          {c.subtitle && <div className="card-subtitle">{c.subtitle}</div>}
                        </div>
                        {c.tag && <span className="tag">{c.tag}</span>}
                      </div>
                      {c.ip && (
                        <div className="card-field" onClick={e => e.stopPropagation()}>
                          <span className="field-key">IP</span>
                          <span className="field-val">{c.ip}{c.port ? `:${c.port}` : ""}</span>
                          <button className={`copy-btn${copied["ip_"+c.id] ? " ok" : ""}`} onClick={() => copy(c.ip, "ip_"+c.id)}>{copied["ip_"+c.id] ? "✓" : "Copy"}</button>
                        </div>
                      )}
                      {c.username && (
                        <div className="card-field" onClick={e => e.stopPropagation()}>
                          <span className="field-key">User</span>
                          <span className="field-val">{c.username}</span>
                          <button className={`copy-btn${copied["u_"+c.id] ? " ok" : ""}`} onClick={() => copy(c.username, "u_"+c.id)}>{copied["u_"+c.id] ? "✓" : "Copy"}</button>
                        </div>
                      )}
                      {c.url && (
                        <div style={{ fontSize:11, color:"var(--blue)", marginTop:8, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.url}</div>
                      )}
                      <div className="card-footer">
                        {exp
                          ? <span className="expiry-badge" style={{ background: exp.urgent ? "rgba(255,59,48,.08)" : "rgba(255,149,0,.08)", color: exp.urgent ? "var(--red)" : "var(--orange)" }}>{exp.label}</span>
                          : <span style={{ fontSize:11, color:"var(--text4)" }}>No expiry</span>
                        }
                        <div style={{ flex:1 }} />
                        <span style={{ fontSize:11, color:"var(--text4)" }}>Added by {c.created_by_name || "Unknown"}</span>
                        <span style={{ fontSize:11, color:"var(--text4)" }}>{c.visibility === "all" ? "Visible to all" : "Restricted"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── SAVED LINKS ── */}
          {page === "links" && (
            <div className="list-surface">
              {creds.filter(c => c.type === "Saved Link").length === 0 && (
                <div className="empty-state">No saved links yet — add your first one</div>
              )}
              {creds.filter(c => c.type === "Saved Link").map(c => (
                <div key={c.id} className="list-row" style={{ cursor:"pointer" }} onClick={() => openDetail(c)}>
                  <div className="type-icon"><Ico k="link" size={18} /></div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:500, fontSize:13, color:"var(--text)" }}>{c.title}</div>
                    {c.subtitle && <div style={{ fontSize:12, color:"var(--text3)", marginTop:1 }}>{c.subtitle}</div>}
                    {c.url && <div style={{ fontSize:12, color:"var(--blue)", marginTop:2, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.url}</div>}
                  </div>
                  {c.tag && <span className="tag">{c.tag}</span>}
                  <div style={{ display:"flex", gap:6 }} onClick={e => e.stopPropagation()}>
                    {c.url && (
                      <button className={`copy-btn${copied["lk_"+c.id] ? " ok" : ""}`} onClick={() => copy(c.url, "lk_"+c.id)}>
                        {copied["lk_"+c.id] ? "✓" : "Copy URL"}
                      </button>
                    )}
                    {c.url && (
                      <a href={c.url} target="_blank" rel="noreferrer" className="copy-btn" style={{ textDecoration:"none" }} onClick={e => e.stopPropagation()}>Open</a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── SERVERS ── */}
          {page === "servers" && (
            <div className="list-surface">
              {creds.filter(c => ["Server / VPS","iDRAC / iLO","SSH Key"].includes(c.type)).length === 0 && (
                <div className="empty-state">No servers added yet</div>
              )}
              {creds.filter(c => ["Server / VPS","iDRAC / iLO","SSH Key"].includes(c.type)).map(c => (
                <div key={c.id} className="list-row" style={{ cursor:"pointer" }} onClick={() => openDetail(c)}>
                  <div className="type-icon"><Ico k={TYPE_ICON[c.type] || "server"} size={18} /></div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:500, fontSize:13, color:"var(--text)" }}>{c.title}</div>
                    <div style={{ fontSize:12, color:"var(--text3)", marginTop:1 }}>{c.type}{c.ip && ` — ${c.ip}${c.port ? `:${c.port}` : ""}`}</div>
                  </div>
                  {c.tag && <span className="tag">{c.tag}</span>}
                  <div style={{ display:"flex", gap:6 }} onClick={e => e.stopPropagation()}>
                    {c.ip && (
                      <button className={`copy-btn${copied["sv_ip_"+c.id] ? " ok" : ""}`} onClick={() => copy(c.ip, "sv_ip_"+c.id)}>
                        {copied["sv_ip_"+c.id] ? "✓" : "Copy IP"}
                      </button>
                    )}
                    {c.username && (
                      <button className={`copy-btn${copied["sv_u_"+c.id] ? " ok" : ""}`} onClick={() => copy(c.username, "sv_u_"+c.id)}>
                        {copied["sv_u_"+c.id] ? "✓" : "User"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── PERSONAL ── */}
          {page === "personal" && (
            <>
              <div style={{ background:"var(--surface2)", borderRadius:12, padding:16, marginBottom:20, border:"0.5px solid var(--border)" }}>
                <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
                  <Ico k="user" size={20} style={{ color:"var(--blue)" }} />
                  <div>
                    <div style={{ fontSize:16, fontWeight:600, color:"var(--text)" }}>Personal Credentials</div>
                    <div style={{ fontSize:13, color:"var(--text3)" }}>Only visible to you - private credentials</div>
                  </div>
                </div>
              </div>
              
              <div className="filter-bar">
                <div className="search-box">
                  <span className="search-icon"><Ico k="search" size={14} /></span>
                  <input className="input search-input" placeholder="Search personal credentials…" value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="input" style={{ width:"auto" }} value={ftType} onChange={e => setFtType(e.target.value)}>
                  <option value="All">All Types</option>
                  {CRED_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
                <select className="input" style={{ width:"auto" }} value={ftTag} onChange={e => setFtTag(e.target.value)}>
                  <option value="All">All Tags</option>
                  {TAGS.map(t => <option key={t}>{t}</option>)}
                </select>
                <div style={{ flex:1 }} />
                <span style={{ fontSize:12, color:"var(--text4)" }}>
                  {creds.filter(c => c.visibility === "personal" && 
                    (ftType === "All" || c.type === ftType) && 
                    (ftTag === "All" || c.tag === ftTag) &&
                    (!search || [c.title, c.subtitle||"", c.ip||"", c.username||""].join(" ").toLowerCase().includes(search.toLowerCase()))
                  ).length} items
                </span>
              </div>
              
              {creds.filter(c => c.visibility === "personal").length === 0 && (
                <div className="empty-state">
                  No personal credentials yet — add your first private credential
                </div>
              )}
              
              <div className="cards-grid">
                {creds.filter(c => c.visibility === "personal").filter(c => {
                  if (ftType !== "All" && c.type !== ftType) return false;
                  if (ftTag !== "All" && c.tag !== ftTag) return false;
                  if (search && ![c.title, c.subtitle||"", c.ip||"", c.username||""].join(" ").toLowerCase().includes(search.toLowerCase())) return false;
                  return true;
                }).map(c => {
                  const exp = formatExpiry(c.expiry_at);
                  const ik = TYPE_ICON[c.type] || "note";
                  return (
                    <div key={c.id} className="card" onClick={() => openDetail(c)}>
                      <div className="card-head">
                        <div className="type-icon"><Ico k={ik} size={18} /></div>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div className="card-title">{c.title}</div>
                          {c.subtitle && <div className="card-subtitle">{c.subtitle}</div>}
                        </div>
                        <span className="tag" style={{ background:"rgba(0,113,227,.08)", color:"var(--blue)", border:"0.5px solid rgba(0,113,227,.2)" }}>Personal</span>
                      </div>
                      {c.ip && (
                        <div className="card-field" onClick={e => e.stopPropagation()}>
                          <span className="field-key">IP</span>
                          <span className="field-val">{c.ip}{c.port ? `:${c.port}` : ""}</span>
                          <button className={`copy-btn${copied["ip_"+c.id] ? " ok" : ""}`} onClick={() => copy(c.ip, "ip_"+c.id)}>{copied["ip_"+c.id] ? "✓" : "Copy"}</button>
                        </div>
                      )}
                      {c.username && (
                        <div className="card-field" onClick={e => e.stopPropagation()}>
                          <span className="field-key">User</span>
                          <span className="field-val">{c.username}</span>
                          <button className={`copy-btn${copied["u_"+c.id] ? " ok" : ""}`} onClick={() => copy(c.username, "u_"+c.id)}>{copied["u_"+c.id] ? "✓" : "Copy"}</button>
                        </div>
                      )}
                      {c.url && (
                        <div style={{ fontSize:11, color:"var(--blue)", marginTop:8, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.url}</div>
                      )}
                      <div className="card-footer">
                        {exp
                          ? <span className="expiry-badge" style={{ background: exp.urgent ? "rgba(255,59,48,.08)" : "rgba(255,149,0,.08)", color: exp.urgent ? "var(--red)" : "var(--orange)" }}>{exp.label}</span>
                          : <span style={{ fontSize:11, color:"var(--text4)" }}>No expiry</span>
                        }
                        <div style={{ flex:1 }} />
                        <span style={{ fontSize:11, color:"var(--blue)" }}>🔒 Private</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── ACTIVITY ── */}
          {page === "activity" && (
            <div className="list-surface">
              <div className="list-header">
                <div>
                  <div style={{ fontWeight:500, fontSize:14, color:"var(--text)" }}>Recent Activity</div>
                  <div style={{ fontSize:12, color:"var(--text3)", marginTop:2 }}>Last 50 actions</div>
                </div>
              </div>
              {activity.length === 0 && <div className="empty-state">No activity yet</div>}
              {activity.map(a => (
                <div key={a.id} className="list-row">
                  <Av name={a.user_name || "?"} size={32} />
                  <div style={{ flex:1 }}>
                    <span style={{ fontWeight:500, color:"var(--text)", fontSize:13 }}>{a.user_name}</span>
                    <span style={{ color:"var(--text3)", fontSize:13 }}> {a.action} </span>
                    <span style={{ color:"var(--text2)", fontSize:13 }}>{a.target_title}</span>
                  </div>
                  <span style={{ fontSize:12, color:"var(--text4)" }}>{new Date(a.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}

          {/* ── ADMIN ── */}
          {page === "admin" && user?.role === "admin" && (
            <>
              <div className="seg-ctrl">
                {["users","danger"].map(t => (
                  <button key={t} className={`seg-btn${adminTab === t ? " active" : ""}`} onClick={() => setAdminTab(t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>

              {adminTab === "users" && (
                <div className="list-surface">
                  <div className="list-header">
                    <div style={{ fontWeight:500, fontSize:14, color:"var(--text)" }}>Team Members</div>
                    <button className="btn btn-blue" style={{ padding:"6px 14px", fontSize:12 }} onClick={() => { setFormErr(""); setShowAddMember(true); }}>
                      <Ico k="plus" size={12} />Add Member
                    </button>
                  </div>
                  {users.map(u => (
                    <div key={u.id} className="list-row">
                      <Av name={u.name} size={34} />
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:500, fontSize:13, color:"var(--text)" }}>{u.name}</div>
                        <div style={{ fontSize:12, color:"var(--text3)" }}>{u.email}</div>
                      </div>
                      <select className="input" style={{ width:"auto", fontSize:12 }} value={u.role} onChange={e => updateRole(u.id, e.target.value)}>
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                      </select>
                      {u.id !== user.id && (
                        <button className="btn btn-destructive" style={{ padding:"6px 12px", fontSize:12 }} onClick={() => deleteUser(u.id)}>Remove</button>
                      )}
                    </div>
                  ))}
                  <div style={{ padding:"14px 20px" }}>
                    <p style={{ fontSize:12, color:"var(--text3)" }}>New members must be added by an administrator.</p>
                  </div>
                </div>
              )}

              {adminTab === "danger" && (
                <div className="list-surface" style={{ borderColor:"rgba(255,59,48,.2)" }}>
                  <div className="list-header">
                    <div style={{ fontWeight:500, fontSize:14, color:"var(--red)" }}>Danger Zone</div>
                  </div>
                  {[
                    [
                      "Purge expired credentials",
                      "Remove all past-expiry entries",
                      async () => {
                        await api.getCredentials().then(cs =>
                          Promise.all(cs.filter(c => c.expiry_at && new Date(c.expiry_at) < Date.now()).map(c => api.deleteCredential(c.id)))
                        ).then(loadCreds);
                        showT("Purged");
                      },
                    ],
                    [
                      "Export vault data",
                      "Download JSON of all credentials",
                      () => {
                        const blob = new Blob([JSON.stringify(creds, null, 2)], { type:"application/json" });
                        const a = document.createElement("a");
                        a.href = URL.createObjectURL(blob);
                        a.download = "vault-export.json";
                        a.click();
                        showT("Exported");
                      },
                    ],
                  ].map(([label, desc, fn]) => (
                    <div key={label} className="list-row">
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:500, fontSize:13, color:"var(--text)" }}>{label}</div>
                        <div style={{ fontSize:12, color:"var(--text3)", marginTop:2 }}>{desc}</div>
                      </div>
                      <button className="btn btn-destructive" style={{ padding:"7px 14px", fontSize:12 }} onClick={fn}>
                        {label.split(" ")[0]}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

        </div>{/* end .content */}
      </div>{/* end .main */}

      {/* ── ADD MEMBER MODAL ── */}
      {showAddMember && (
        <div className="overlay" onClick={() => setShowAddMember(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add Team Member</div>
            <div className="field-group">
              <label className="field-label">Name</label>
              <input className="input" placeholder="Full name" value={newMember.name} onChange={e => setNewMember({ ...newMember, name: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Email</label>
              <input className="input" type="email" placeholder="you@company.com" value={newMember.email} onChange={e => setNewMember({ ...newMember, email: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Password</label>
              <input className="input" type="password" placeholder="Password" value={newMember.password} onChange={e => setNewMember({ ...newMember, password: e.target.value })} />
            </div>
            <div className="field-group">
              <label className="field-label">Role</label>
              <select className="input" value={newMember.role} onChange={e => setNewMember({ ...newMember, role: e.target.value })}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {formErr && <div className="error-text">{formErr}</div>}
            <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:8 }}>
              <button className="btn btn-secondary" onClick={() => setShowAddMember(false)}>Cancel</button>
              <button className="btn btn-blue" onClick={addMember} disabled={loading}>{loading ? "Adding…" : "Add Member"}</button>
            </div>
          </div>
        </div>
      )}

      {/* ── ADD CREDENTIAL MODAL ── */}
      {showAdd && (
        <div className="overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Add Credential</div>
            <CredForm nc={nc} setNc={setNc} users={users} formErr={formErr} />
            <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:8 }}>
              <button className="btn btn-secondary" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-blue" onClick={addCred} disabled={loading}>{loading ? "Saving…" : "Save"}</button>
            </div>
          </div>
        </div>
      )}

      {/* ── DETAIL / EDIT MODAL ── */}
      {detail && (
        <div className="overlay" onClick={closeDetail}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            {editMode ? (
              <>
                <div className="modal-title">Edit Credential</div>
                <CredForm nc={nc} setNc={setNc} users={users} formErr={formErr} />
                <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:8 }}>
                  <button className="btn btn-secondary" onClick={closeDetail}>Cancel</button>
                  <button className="btn btn-blue" onClick={updateCred} disabled={loading}>{loading ? "Saving…" : "Save"}</button>
                </div>
              </>
            ) : (
              <>
                <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:20, paddingBottom:16, borderBottom:"0.5px solid var(--border)" }}>
                  <div className="type-icon" style={{ width:44, height:44, borderRadius:12 }}>
                    <Ico k={TYPE_ICON[detail.type] || "note"} size={20} />
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600, fontSize:16, letterSpacing:"-0.3px", color:"var(--text)" }}>{detail.title}</div>
                    {detail.subtitle && <div style={{ fontSize:12, color:"var(--text3)", marginTop:2 }}>{detail.subtitle}</div>}
                  </div>
                  {detail.tag && <span className="tag">{detail.tag}</span>}
                </div>

                {[
                  detail.ip                     && ["IP Address", detail.ip,                     false, "d_ip"   ],
                  detail.port                   && ["Port",       detail.port,                   false, "d_port" ],
                  (detailFull||detail).username && ["Username",   (detailFull||detail).username, false, "d_user" ],
                  (detailFull||detail).password && ["Password",   (detailFull||detail).password, true,  "d_pw"   ],
                  (detailFull||detail).url      && ["URL",        (detailFull||detail).url,      false, "d_url"  ],
                  (detailFull||detail).notes    && ["Notes",      (detailFull||detail).notes,    false, "d_notes"],
                ].filter(Boolean).map(([label, val, isPw, k]) => (
                  <div key={label} className="detail-row">
                    <div className="detail-key">{label}</div>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span className="detail-val" style={{ letterSpacing: isPw && !revealed ? "3px" : "normal" }}>
                        {isPw && !revealed ? "•••••••••••" : val}
                      </span>
                      {isPw && (
                        <button className="copy-btn" onClick={() => setRevealed(r => !r)}>
                          {revealed ? "Hide" : "Show"}
                        </button>
                      )}
                      <button className={`copy-btn${copied[k+detail.id] ? " ok" : ""}`} onClick={() => copy(val, k+detail.id)}>
                        {copied[k+detail.id] ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                ))}

                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:14 }}>
                  <div style={{ background:"var(--surface2)", borderRadius:10, padding:"10px 12px" }}>
                    <div className="detail-key" style={{ marginBottom:4 }}>Expiry</div>
                    <div style={{ fontSize:13, color: formatExpiry(detail.expiry_at)?.urgent ? "var(--red)" : "var(--text)" }}>
                      {formatExpiry(detail.expiry_at)?.label || "Never"}
                    </div>
                  </div>
                  <div style={{ background:"var(--surface2)", borderRadius:10, padding:"10px 12px" }}>
                    <div className="detail-key" style={{ marginBottom:4 }}>Access</div>
                    <div style={{ fontSize:13, color:"var(--text)" }}>
                      {detail.visibility === "all" ? "All members" : (
                        detail.viewers?.length > 0
                          ? users.filter(u => detail.viewers.includes(u.id)).map(u => u.name).join(", ")
                          : "No specific access"
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:20 }}>
                  {(user?.role === "admin" || detail.created_by === user?.id) && (
                    <>
                      <button className="btn btn-secondary" onClick={startEdit}>Edit</button>
                      <button className="btn btn-secondary" onClick={openShareModal}>Share</button>
                      <button className="btn btn-destructive" onClick={() => deleteCred(detail.id)}>Delete</button>
                    </>
                  )}
                  <button className="btn btn-secondary" onClick={closeDetail}>Done</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── SHARE MODAL ── */}
      {showShareModal && (
        <div className="overlay" onClick={() => setShowShareModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">Share Credential</div>

            {!shareData ? (
              <>
                <div className="field-group">
                  <label className="field-label">Maximum Views</label>
                  <select className="input" value={shareForm.maxViews} onChange={e => setShareForm(p => ({ ...p, maxViews: parseInt(e.target.value) }))}>
                    <option value={1}>1 view</option>
                    <option value={3}>3 views</option>
                    <option value={5}>5 views</option>
                    <option value={10}>10 views</option>
                  </select>
                </div>
                <div className="field-group">
                  <label className="field-label">Expires After</label>
                  <select className="input" value={shareForm.expiresHours} onChange={e => setShareForm(p => ({ ...p, expiresHours: parseInt(e.target.value) }))}>
                    <option value={1}>1 hour</option>
                    <option value={6}>6 hours</option>
                    <option value={24}>24 hours</option>
                    <option value={72}>3 days</option>
                    <option value={168}>7 days</option>
                  </select>
                </div>
                {formErr && <div className="error-text">{formErr}</div>}
                <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:8 }}>
                  <button className="btn btn-secondary" onClick={() => setShowShareModal(false)}>Cancel</button>
                  <button className="btn btn-blue" onClick={shareCredential} disabled={loading}>{loading ? "Creating…" : "Create Share Link"}</button>
                </div>
              </>
            ) : (
              <>
                <div style={{ background:"var(--surface2)", borderRadius:10, padding:"12px", marginBottom:16 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:"var(--text)", marginBottom:6 }}>Share Link Created!</div>
                  <div style={{ fontSize:12, color:"var(--text3)", marginBottom:12 }}>
                    Expires: {new Date(shareData.expiresAt).toLocaleString()}
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <input type="text" value={shareData.shareUrl} readOnly className="input" style={{ flex:1, fontSize:12, fontFamily:"monospace" }} />
                    <button className={`copy-btn${copied["share_url"] ? " ok" : ""}`} onClick={() => copy(shareData.shareUrl, "share_url")}>
                      {copied["share_url"] ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>

                {shares.length > 0 && (
                  <div style={{ marginTop:16 }}>
                    <div className="field-label" style={{ marginBottom:10 }}>Active Share Links</div>
                    <div className="list-surface" style={{ maxHeight:200, overflowY:"auto" }}>
                      {shares.map(s => (
                        <div key={s.id} className="list-row">
                          <div style={{ flex:1 }}>
                            <div style={{ fontSize:12, color:"var(--text)" }}>
                              {s.max_views} views max · expires {new Date(s.expires_at).toLocaleString()}
                            </div>
                            <div style={{ fontSize:11, color:"var(--text3)", marginTop:2 }}>
                              {s.view_count} / {s.max_views} views used
                            </div>
                          </div>
                          <div style={{ display:"flex", gap:6 }}>
                            {!s.is_expired && (
                              <button className={`copy-btn${copied["share_"+s.id] ? " ok" : ""}`} onClick={() => copy(s.shareUrl, "share_"+s.id)}>
                                {copied["share_"+s.id] ? "✓" : "Copy"}
                              </button>
                            )}
                            <button className="btn btn-destructive" style={{ padding:"4px 8px", fontSize:11 }} onClick={() => deleteShare(s.id)}>Delete</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display:"flex", justifyContent:"flex-end", gap:8, marginTop:16 }}>
                  <button className="btn btn-secondary" onClick={() => setShareData(null)}>Create Another</button>
                  <button className="btn btn-secondary" onClick={() => setShowShareModal(false)}>Close</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── TOAST ── */}
      {toast && <div className="toast">{toast}</div>}

    </div>
  );
}