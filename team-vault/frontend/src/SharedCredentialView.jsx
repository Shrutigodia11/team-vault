// ─── Shared Credential View (Public Access) ──────────────────────────────────────
import { useState, useEffect } from 'react';
import { api } from './api.js';

const SharedCredentialView = () => {
  const [shared, setShared] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState({});

  useEffect(() => {
    const token = window.location.pathname.split('/shared/')[1];
    if (!token) {
      setError('Invalid share link');
      setLoading(false);
      return;
    }

    api.getSharedCredential(token)
      .then(data => {
        setShared(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load shared credential');
        setLoading(false);
      });
  }, []);

  const copy = (text, k) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(p => ({ ...p, [k]: true }));
    setTimeout(() => setCopied(p => ({ ...p, [k]: false })), 1500);
  };

  if (loading) {
    return (
      <div style={{ minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"var(--font)", padding:16 }}>
        <div style={{ textAlign:"center" }}>
          <div className="spin" style={{ width:24, height:24, marginBottom:16, margin:"0 auto" }}>
            <Ico k="activity" size={24} />
          </div>
          <div style={{ color:"var(--text3)" }}>Loading shared credential...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight:"100vh", background:"var(--bg)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"var(--font)", padding:16 }}>
        <div style={{ textAlign:"center", maxWidth:400 }}>
          <div style={{ fontSize:48, marginBottom:16 }}>🔒</div>
          <div style={{ fontSize:18, fontWeight:600, color:"var(--text)", marginBottom:8 }}>Access Denied</div>
          <div style={{ color:"var(--text3)" }}>{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight:"100vh", background:"var(--bg)", fontFamily:"var(--font)", padding:16 }}>
      <style>{CSS}</style>
      <div style={{ maxWidth:600, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:52, height:52, borderRadius:14, background:"var(--text)", display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" }}>
            <img src="/assets/company_logo.png" alt="Joy Password Manager" style={{ width:32, height:32, objectFit:"contain" }} />
          </div>
          <div style={{ fontSize:24, fontWeight:600, letterSpacing:"-0.5px" }}>Shared Credential</div>
          <div style={{ fontSize:13, color:"var(--text3)", marginTop:6 }}>Securely shared credential</div>
        </div>

        <div style={{ background:"var(--surface)", border:"0.5px solid var(--border)", borderRadius:20, padding:28, boxShadow:"var(--shadow)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:20, paddingBottom:16, borderBottom:"0.5px solid var(--border)" }}>
            <div className="type-icon" style={{ width:44, height:44, borderRadius:12 }}>
              <Ico k={TYPE_ICON[shared.type] || "note"} size={20} />
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:600, fontSize:16, letterSpacing:"-0.3px", color:"var(--text)" }}>{shared.title}</div>
              {shared.subtitle && <div style={{ fontSize:12, color:"var(--text3)", marginTop:2 }}>{shared.subtitle}</div>}
            </div>
            {shared.tag && <span className="tag">{shared.tag}</span>}
          </div>

          {[
            shared.ip                            && ["IP Address", shared.ip,                              false, "s_ip"],
            shared.port                          && ["Port",       shared.port,                            false, "s_port"],
            shared.username                        && ["Username",   shared.username,                          false, "s_user"],
            shared.password                        && ["Password",   shared.password,                          true,  "s_pw"],
            shared.url                             && ["URL",        shared.url,                               false, "s_url"],
            shared.notes                           && ["Notes",      shared.notes,                             false, "s_notes"],
          ].filter(Boolean).map(([label, val, isPw, k]) => (
            <div key={label} className="detail-row">
              <div className="detail-key">{label}</div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <span className="detail-val" style={{ letterSpacing: isPw && !revealed ? "3px" : "normal" }}>
                  {isPw && !revealed ? "•••••••••" : val}
                </span>
                {isPw && (
                  <button className="copy-btn" onClick={() => setRevealed(r => !r)}>
                    {revealed ? "Hide" : "Show"}
                  </button>
                )}
                <button className={`copy-btn${copied[k] ? " ok" : ""}`} onClick={() => copy(val, k)}>
                  {copied[k] ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          ))}

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:14 }}>
            <div style={{ background:"var(--surface2)", borderRadius:10, padding:"10px 12px" }}>
              <div className="detail-key" style={{ marginBottom:4 }}>Expiry</div>
              <div style={{ fontSize:13, color: formatExpiry(shared.expiry_at)?.urgent ? "var(--red)" : "var(--text)" }}>
                {formatExpiry(shared.expiry_at)?.label || "Never"}
              </div>
            </div>
            <div style={{ background:"var(--surface2)", borderRadius:10, padding:"10px 12px" }}>
              <div className="detail-key" style={{ marginBottom:4 }}>Access Info</div>
              <div style={{ fontSize:13, color:"var(--text)" }}>
                {shared.view_count} / {shared.max_views} views used
              </div>
            </div>
          </div>

          <div style={{ background:"var(--surface2)", borderRadius:10, padding:"12px", marginTop:16 }}>
            <div style={{ fontSize:12, color:"var(--text3)", marginBottom:4 }}>
              This credential was shared by <strong>{shared.created_by_name}</strong> and will expire on {new Date(shared.expires_at).toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedCredentialView;
