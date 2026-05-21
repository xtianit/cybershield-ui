import { useState, useEffect, useCallback, useRef } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, AreaChart, Area,
} from "recharts";
import {
  Shield, Users, BookOpen, AlertTriangle, Award, Settings,
  LogOut, Bell, Search, TrendingUp, Target, Lock, Mail,
  Eye, CheckCircle, XCircle, BarChart2, Play, FileText,
  Brain, Zap, Globe, Plus, Edit, Trash2, Download, Activity,
  ChevronRight, Flag, UserCheck, Building2, Key, AlertCircle,
  ArrowUpRight, Clock, Star, Wifi, Terminal, Filter,
  MoreVertical, Send, ExternalLink, Home, Database, RefreshCw,
  ArrowDownRight, Layers, Server, HardDrive, User, Loader2,
  WifiOff, CheckSquare, X, ChevronDown, ChevronLeft,
} from "lucide-react";

// ─── Config ───────────────────────────────────────────────────────────────────
const API_BASE = "https://cybershield-backend-i4wk.onrender.com/api";

// ─── Design tokens ───────────────────────────────────────────────────────────
const T = {
  bg: "#080C18", surface: "#0D1526", card: "#111827",
  border: "#1C2D4A", borderBright: "#2A4070",
  cyan: "#00C8FF", cyanDim: "#0087aa",
  green: "#00E676", greenDim: "#007a3d",
  red: "#FF3D57", amber: "#FFB300", purple: "#A78BFA",
  textPrimary: "#E2EAFF", textSecondary: "#6B80A8", textMuted: "#3D5275",
};

// ─── API layer ────────────────────────────────────────────────────────────────
let _token = null;
const setToken = (t) => { _token = t; if (t) sessionStorage.setItem("cs_token", t); else sessionStorage.removeItem("cs_token"); };
const getToken = () => _token || sessionStorage.getItem("cs_token");

const apiFetch = async (method, path, body) => {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Request failed"), { status: res.status });
  return data;
};
const apiGet  = (p)    => apiFetch("GET",    p);
const apiPost = (p, b) => apiFetch("POST",   p, b);
const apiPut  = (p, b) => apiFetch("PUT",    p, b);
const apiDel  = (p)    => apiFetch("DELETE", p);

// ─── Hooks ────────────────────────────────────────────────────────────────────
const useFetch = (fetchFn, deps = []) => {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try { setData(await fetchFn()); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { data, loading, error, reload: load };
};

// ─── Shared components ────────────────────────────────────────────────────────
const Spinner = ({ size = 20, color = T.cyan }) => (
  <Loader2 size={size} color={color} style={{ animation: "spin 1s linear infinite" }} />
);

const Skeleton = ({ h = 20, w = "100%" }) => (
  <div style={{ height: h, width: w, background: T.border, borderRadius: 6,
    animation: "pulse 1.5s ease-in-out infinite", opacity: 0.6 }} />
);

const EmptyState = ({ icon: Icon = Database, title, sub, action }) => (
  <div style={{ textAlign: "center", padding: "48px 24px" }}>
    <Icon size={40} color={T.textMuted} style={{ marginBottom: 12 }} />
    <div style={{ fontSize: 15, fontWeight: 600, color: T.textSecondary, fontFamily: "'Exo 2', sans-serif" }}>{title}</div>
    {sub && <div style={{ fontSize: 13, color: T.textMuted, marginTop: 6 }}>{sub}</div>}
    {action && <div style={{ marginTop: 16 }}>{action}</div>}
  </div>
);

const ErrorMsg = ({ msg, onRetry }) => (
  <div style={{ background: `${T.red}10`, border: `1px solid ${T.red}30`, borderRadius: 10, padding: "16px 20px",
    display: "flex", alignItems: "center", gap: 12 }}>
    <AlertCircle size={18} color={T.red} />
    <span style={{ flex: 1, fontSize: 13, color: T.red }}>{msg}</span>
    {onRetry && <Btn variant="danger" small onClick={onRetry} icon={RefreshCw}>Retry</Btn>}
  </div>
);

const Badge = ({ children, color = "cyan", size = "sm" }) => {
  const map = {
    cyan:   { bg: "#001f30", text: T.cyan,   border: T.cyanDim },
    green:  { bg: "#001a0f", text: T.green,  border: T.greenDim },
    red:    { bg: "#1f0007", text: T.red,    border: "#7a001a" },
    amber:  { bg: "#1f1200", text: T.amber,  border: "#7a4e00" },
    purple: { bg: "#1a1030", text: T.purple, border: "#5a3d90" },
    gray:   { bg: "#111827", text: T.textSecondary, border: T.border },
  };
  const c = map[color] || map.gray;
  return (
    <span style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      borderRadius: 4, padding: size === "sm" ? "2px 8px" : "4px 12px",
      fontSize: size === "sm" ? 11 : 12, fontWeight: 600, letterSpacing: "0.05em",
      fontFamily: "'Share Tech Mono', monospace", textTransform: "uppercase",
      display: "inline-flex", alignItems: "center", gap: 4 }}>
      {children}
    </span>
  );
};

const Btn = ({ children, variant = "primary", onClick, icon: Icon, small, disabled, loading: ld }) => {
  const styles = {
    primary:  { bg: T.cyan,   text: "#001a22", border: T.cyan },
    secondary:{ bg: "transparent", text: T.textPrimary, border: T.border },
    danger:   { bg: "transparent", text: T.red, border: `${T.red}60` },
    ghost:    { bg: "transparent", text: T.textSecondary, border: "transparent" },
    success:  { bg: `${T.green}20`, text: T.green, border: `${T.green}40` },
  };
  const s = styles[variant] || styles.primary;
  return (
    <button onClick={onClick} disabled={disabled || ld} style={{
      background: s.bg, color: s.text, border: `1px solid ${s.border}`,
      borderRadius: 8, padding: small ? "6px 12px" : "9px 18px",
      fontSize: small ? 12 : 13, fontWeight: 600, cursor: (disabled || ld) ? "not-allowed" : "pointer",
      display: "inline-flex", alignItems: "center", gap: 6,
      opacity: (disabled || ld) ? 0.6 : 1, transition: "all 0.15s",
      fontFamily: "'Exo 2', sans-serif", whiteSpace: "nowrap",
    }}>
      {ld ? <Spinner size={small ? 12 : 14} color={s.text} /> : Icon ? <Icon size={small ? 13 : 14} /> : null}
      {children}
    </button>
  );
};

const StatCard = ({ icon: Icon, label, value, sub, color = T.cyan, trend, loading: ld }) => (
  <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12,
    padding: "20px 24px", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, right: 0, width: 120, height: 120,
      background: `radial-gradient(circle at top right, ${color}18 0%, transparent 70%)` }} />
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
      <div style={{ background: `${color}18`, border: `1px solid ${color}30`,
        borderRadius: 10, padding: 10, display: "flex" }}>
        <Icon size={20} color={color} />
      </div>
      {trend !== undefined && (
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12,
          color: trend >= 0 ? T.green : T.red }}>
          {trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {Math.abs(trend)}%
        </div>
      )}
    </div>
    <div style={{ marginTop: 16 }}>
      {ld ? <Skeleton h={32} w={80} /> : (
        <div style={{ fontSize: 28, fontWeight: 700, color: T.textPrimary, fontFamily: "'Exo 2', sans-serif" }}>{value}</div>
      )}
      <div style={{ fontSize: 13, color: T.textSecondary, marginTop: 2 }}>{label}</div>
      {sub && <div style={{ fontSize: 11, color: T.textMuted, marginTop: 4 }}>{sub}</div>}
    </div>
  </div>
);

const ProgressBar = ({ value, color = T.cyan, height = 6 }) => (
  <div style={{ background: T.border, borderRadius: height, overflow: "hidden", height, flex: 1 }}>
    <div style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color,
      height: "100%", borderRadius: height, transition: "width 0.6s ease",
      boxShadow: `0 0 8px ${color}60` }} />
  </div>
);

const RiskBadge = ({ score }) => {
  const color = score >= 80 ? T.green : score >= 60 ? T.amber : score >= 40 ? "#FF8C00" : T.red;
  const label = score >= 80 ? "LOW" : score >= 60 ? "MOD" : score >= 40 ? "HIGH" : "CRIT";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div style={{ width: 7, height: 7, borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}` }} />
      <span style={{ fontSize: 10, fontWeight: 700, color, fontFamily: "'Share Tech Mono', monospace",
        letterSpacing: "0.08em", minWidth: 28 }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary }}>{score ?? "—"}</span>
    </div>
  );
};

const SectionTitle = ({ children, sub }) => (
  <div style={{ marginBottom: 24 }}>
    <h2 style={{ fontSize: 22, fontWeight: 700, color: T.textPrimary,
      fontFamily: "'Exo 2', sans-serif", margin: 0, letterSpacing: "-0.02em" }}>{children}</h2>
    {sub && <p style={{ fontSize: 13, color: T.textSecondary, margin: "4px 0 0" }}>{sub}</p>}
  </div>
);

const Table = ({ cols, rows, renderRow, loading: ld, emptyMsg }) => (
  <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, overflow: "hidden" }}>
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
      <thead>
        <tr style={{ borderBottom: `1px solid ${T.border}` }}>
          {cols.map((c, i) => (
            <th key={i} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700,
              color: T.textMuted, letterSpacing: "0.1em", textTransform: "uppercase",
              fontFamily: "'Share Tech Mono', monospace" }}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {ld ? (
          [1,2,3].map(i => (
            <tr key={i} style={{ borderBottom: `1px solid ${T.border}` }}>
              {cols.map((_, j) => (
                <td key={j} style={{ padding: "12px 16px" }}><Skeleton h={16} /></td>
              ))}
            </tr>
          ))
        ) : rows.length === 0 ? (
          <tr><td colSpan={cols.length}><EmptyState icon={Database} title={emptyMsg || "No data yet"} /></td></tr>
        ) : rows.map((row, i) => (
          <tr key={i} style={{ borderBottom: i < rows.length - 1 ? `1px solid ${T.border}` : "none", transition: "background 0.1s" }}
            onMouseEnter={e => e.currentTarget.style.background = "#ffffff05"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            {renderRow(row)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

// ─── Toast notifications ──────────────────────────────────────────────────────
const ToastContext = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = "info") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);
  const colors = { success: T.green, error: T.red, info: T.cyan, warn: T.amber };
  return (
    <window.__ToastContext.Provider value={add}>
      {children}
      <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
        {toasts.map(t => (
          <div key={t.id} style={{ background: T.card, border: `1px solid ${colors[t.type] || T.border}`,
            borderRadius: 10, padding: "12px 16px", maxWidth: 320, fontSize: 13,
            color: T.textPrimary, display: "flex", alignItems: "center", gap: 10,
            boxShadow: `0 4px 24px #00000066`, animation: "slideIn 0.2s ease" }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: colors[t.type], flexShrink: 0 }} />
            {t.msg}
          </div>
        ))}
      </div>
    </window.__ToastContext.Provider>
  );
};

// ─── Modal ────────────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children, width = 520 }) => (
  <div style={{ position: "fixed", inset: 0, background: "#000000cc", display: "flex",
    alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 24 }}>
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16,
      width: "100%", maxWidth: width, overflow: "hidden" }}>
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${T.border}`,
        display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: T.textPrimary, fontFamily: "'Exo 2', sans-serif" }}>{title}</div>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: T.textMuted }}>
          <X size={18} />
        </button>
      </div>
      <div style={{ padding: 24 }}>{children}</div>
    </div>
  </div>
);

const Field = ({ label, children }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ fontSize: 11, color: T.textMuted, fontFamily: "'Share Tech Mono', monospace",
      letterSpacing: "0.08em", display: "block", marginBottom: 6 }}>{label}</label>
    {children}
  </div>
);

const Input = ({ value, onChange, placeholder, type = "text", style: s }) => (
  <input value={value} onChange={onChange} type={type} placeholder={placeholder}
    style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`,
      borderRadius: 8, padding: "10px 14px", color: T.textPrimary, fontSize: 13,
      outline: "none", boxSizing: "border-box", fontFamily: "'Exo 2', sans-serif", ...s }} />
);

const Select = ({ value, onChange, children, style: s }) => (
  <select value={value} onChange={onChange}
    style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`,
      borderRadius: 8, padding: "10px 14px", color: T.textPrimary, fontSize: 13,
      outline: "none", boxSizing: "border-box", fontFamily: "'Exo 2', sans-serif", ...s }}>
    {children}
  </select>
);

// ─── Chart helpers ────────────────────────────────────────────────────────────
const ChartCard = ({ title, sub, children, height = 200 }) => (
  <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20 }}>
    <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary, marginBottom: 2, fontFamily: "'Exo 2', sans-serif" }}>{title}</div>
    {sub && <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 14, fontFamily: "'Share Tech Mono', monospace" }}>{sub}</div>}
    <div style={{ height }}>{children}</div>
  </div>
);

const ttStyle = { background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, color: T.textPrimary, fontSize: 12 };

// ─── Login Page ───────────────────────────────────────────────────────────────
const LoginPage = ({ onLogin, apiOnline }) => {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  const quickLogins = [
    { label: "Super Admin", email: "alex@cybershield.io",   password: "Admin@1234", color: T.cyan,   icon: Shield },
    { label: "Org Admin",   email: "sarah@techcorp.com",    password: "Admin@1234", color: T.purple, icon: Building2 },
    { label: "Employee",    email: "james@techcorp.com",    password: "Pass@1234",  color: T.green,  icon: User },
    { label: "Analyst",     email: "priya@techcorp.com",    password: "Pass@1234",  color: T.amber,  icon: Activity },
  ];

  const handleLogin = async (e, pw) => {
    const em = e || email, p = pw || password;
    if (!em || !p) return;
    setLoading(true); setError("");
    try {
      const res = await apiPost("/auth/login", { email: em, password: p });
      setToken(res.token);
      onLogin(res.user, res.org);
    } catch (err) {
      setError(err.message || "Login failed. Check credentials and ensure the server is running.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center",
      justifyContent: "center", padding: 24, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "fixed", inset: 0, backgroundImage:
        `linear-gradient(${T.border}22 1px,transparent 1px),linear-gradient(90deg,${T.border}22 1px,transparent 1px)`,
        backgroundSize: "40px 40px", pointerEvents: "none" }} />
      <div style={{ position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: 600, height: 600, background: `radial-gradient(circle,${T.cyan}08 0%,transparent 70%)`,
        pointerEvents: "none" }} />
      <div style={{ width: "100%", maxWidth: 460, position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 64, height: 64, background: `${T.cyan}15`, border: `2px solid ${T.cyan}40`,
            borderRadius: 16, marginBottom: 16 }}>
            <Shield size={32} color={T.cyan} />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: T.textPrimary, margin: "0 0 6px",
            fontFamily: "'Exo 2', sans-serif", letterSpacing: "-0.02em" }}>
            CYBER<span style={{ color: T.cyan }}>SHIELD</span>
          </h1>
          <p style={{ fontSize: 13, color: T.textSecondary, margin: 0 }}>Enterprise Cybersecurity Training Platform</p>
          <div style={{ marginTop: 10, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11,
            color: apiOnline ? T.green : T.red, fontFamily: "'Share Tech Mono', monospace" }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: apiOnline ? T.green : T.red,
              boxShadow: `0 0 6px ${apiOnline ? T.green : T.red}` }} />
            {apiOnline ? "API CONNECTED · localhost:4000" : "API OFFLINE — start backend server"}
          </div>
        </div>

        <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: 32 }}>
          <p style={{ fontSize: 11, color: T.textMuted, fontFamily: "'Share Tech Mono', monospace",
            marginBottom: 12, letterSpacing: "0.08em" }}>// QUICK LOGIN — DEMO ACCOUNTS</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 24 }}>
            {quickLogins.map(r => (
              <button key={r.email} onClick={() => handleLogin(r.email, r.password)}
                disabled={loading || !apiOnline}
                style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10,
                  padding: "12px 14px", cursor: "pointer", textAlign: "left", transition: "all 0.15s",
                  opacity: loading || !apiOnline ? 0.5 : 1 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = r.color; e.currentTarget.style.background = `${r.color}10`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.surface; }}>
                <r.icon size={16} color={r.color} />
                <div style={{ fontSize: 12, fontWeight: 700, color: T.textPrimary, marginTop: 6,
                  fontFamily: "'Exo 2', sans-serif" }}>{r.label}</div>
                <div style={{ fontSize: 10, color: T.textMuted, marginTop: 1, fontFamily: "'Share Tech Mono', monospace",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.email}</div>
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <div style={{ flex: 1, height: 1, background: T.border }} />
            <span style={{ fontSize: 11, color: T.textMuted, fontFamily: "'Share Tech Mono', monospace" }}>OR SIGN IN MANUALLY</span>
            <div style={{ flex: 1, height: 1, background: T.border }} />
          </div>

          <Field label="EMAIL">
            <Input value={email} onChange={e => setEmail(e.target.value)} placeholder="user@organization.com" type="email" />
          </Field>
          <Field label="PASSWORD">
            <Input value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" type="password" />
          </Field>
          {error && <div style={{ fontSize: 12, color: T.red, marginBottom: 12, padding: "8px 12px",
            background: `${T.red}10`, borderRadius: 6, border: `1px solid ${T.red}30` }}>{error}</div>}
          <button onClick={() => handleLogin()} disabled={loading || !apiOnline || !email || !password}
            style={{ width: "100%", background: T.cyan, color: "#001a22", border: "none", borderRadius: 10,
              padding: "12px", fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
              fontFamily: "'Exo 2', sans-serif", letterSpacing: "0.05em",
              opacity: loading || !apiOnline ? 0.6 : 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            {loading ? <><Spinner size={16} color="#001a22" /> AUTHENTICATING...</> : "SECURE LOGIN →"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const Sidebar = ({ user, page, setPage, onLogout }) => {
  const allNav = [
    { id: "dashboard",     icon: Home,      label: "Dashboard",     roles: ["super_admin","org_admin","employee","analyst"] },
    { id: "training",      icon: BookOpen,  label: "Training",      roles: ["super_admin","org_admin","employee","analyst"] },
    { id: "simulations",   icon: Target,    label: "Simulations",   roles: ["super_admin","org_admin","analyst"] },
    { id: "reports",       icon: BarChart2, label: "Analytics",     roles: ["super_admin","org_admin","analyst"] },
    { id: "users",         icon: Users,     label: "Users",         roles: ["super_admin","org_admin"] },
    { id: "organizations", icon: Building2, label: "Organizations", roles: ["super_admin"] },
    { id: "certificates",  icon: Award,     label: "Certificates",  roles: ["employee","analyst"] },
    { id: "settings",      icon: Settings,  label: "Settings",      roles: ["super_admin","org_admin"] },
  ];
  const nav = allNav.filter(n => n.roles.includes(user.role));
  const roleColors = { super_admin: T.cyan, org_admin: T.purple, employee: T.green, analyst: T.amber };
  const color = roleColors[user.role] || T.cyan;
  const roleLabels = { super_admin: "Super Admin", org_admin: "Org Admin", employee: "Employee", analyst: "Analyst" };

  return (
    <div style={{ width: 220, minHeight: "100vh", background: T.surface, borderRight: `1px solid ${T.border}`,
      display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "20px 16px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ background: `${T.cyan}15`, border: `1px solid ${T.cyan}40`, borderRadius: 8, padding: 7, display: "flex" }}>
          <Shield size={18} color={T.cyan} />
        </div>
        <span style={{ fontSize: 16, fontWeight: 800, color: T.textPrimary, fontFamily: "'Exo 2', sans-serif", letterSpacing: "0.05em" }}>
          CYBER<span style={{ color: T.cyan }}>SHIELD</span>
        </span>
      </div>
      <nav style={{ flex: 1, padding: "12px 8px" }}>
        {nav.map(item => {
          const active = page === item.id;
          return (
            <button key={item.id} onClick={() => setPage(item.id)} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
              background: active ? `${T.cyan}15` : "transparent", borderRadius: 8, border: "none",
              cursor: "pointer", marginBottom: 2, transition: "background 0.15s", textAlign: "left",
              borderLeft: `2px solid ${active ? T.cyan : "transparent"}` }}>
              <item.icon size={17} color={active ? T.cyan : T.textSecondary} />
              <span style={{ fontSize: 13, fontWeight: active ? 600 : 400,
                color: active ? T.textPrimary : T.textSecondary, fontFamily: "'Exo 2', sans-serif" }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
      <div style={{ padding: "12px 8px", borderTop: `1px solid ${T.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", marginBottom: 4 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: `${color}25`,
            border: `1px solid ${color}50`, display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 11, fontWeight: 700, color, flexShrink: 0, fontFamily: "'Exo 2', sans-serif" }}>
            {user.avatar}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: T.textPrimary, whiteSpace: "nowrap",
              overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
            <div style={{ fontSize: 10, color, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.05em" }}>
              {roleLabels[user.role]}
            </div>
          </div>
        </div>
        <button onClick={onLogout} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10,
          padding: "8px 12px", background: "transparent", border: "none", cursor: "pointer", borderRadius: 6 }}>
          <LogOut size={15} color={T.textMuted} />
          <span style={{ fontSize: 12, color: T.textMuted, fontFamily: "'Exo 2', sans-serif" }}>Sign Out</span>
        </button>
      </div>
    </div>
  );
};

const TopBar = ({ user, page }) => {
  const labels = { dashboard:"Dashboard", training:"Training Modules", simulations:"Simulations",
    reports:"Analytics & Reports", users:"User Management", organizations:"Organizations",
    certificates:"My Certificates", settings:"Settings" };
  const roleColors = { super_admin: T.cyan, org_admin: T.purple, employee: T.green, analyst: T.amber };
  return (
    <div style={{ height: 60, background: T.surface, borderBottom: `1px solid ${T.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", flexShrink: 0 }}>
      <div>
        <h1 style={{ fontSize: 16, fontWeight: 700, color: T.textPrimary, margin: 0, fontFamily: "'Exo 2', sans-serif" }}>
          {labels[page] || "Dashboard"}
        </h1>
        {user.org_id && <p style={{ fontSize: 11, color: T.textMuted, margin: 0, fontFamily: "'Share Tech Mono', monospace" }}>
          {user.org_name || user.org_id}
        </p>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 30, height: 30, borderRadius: "50%", background: `${roleColors[user.role]}25`,
          border: `1px solid ${roleColors[user.role]}50`, display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 11, fontWeight: 700, color: roleColors[user.role], fontFamily: "'Exo 2', sans-serif" }}>
          {user.avatar}
        </div>
        <span style={{ fontSize: 13, color: T.textPrimary, fontFamily: "'Exo 2', sans-serif" }}>{user.name}</span>
      </div>
    </div>
  );
};

// ─── Dashboard Pages ──────────────────────────────────────────────────────────

const SuperAdminDashboard = () => {
  const { data, loading, error, reload } = useFetch(() => apiGet("/reports/platform"), []);
  const { data: orgsData, loading: orgsLoading } = useFetch(() => apiGet("/organizations"), []);

  if (error) return <ErrorMsg msg={error} onRetry={reload} />;
  const d = data || {};

  return (
    <div>
      <SectionTitle sub="Platform-wide overview across all organizations">Platform Intelligence</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard icon={Building2} label="Active Organizations" value={d.overview?.total_orgs ?? "—"} color={T.cyan} loading={loading} />
        <StatCard icon={Users} label="Total Users" value={d.overview?.total_users?.toLocaleString() ?? "—"} color={T.purple} loading={loading} />
        <StatCard icon={CheckCircle} label="Training Completions" value={d.overview?.total_completions?.toLocaleString() ?? "—"} color={T.green} loading={loading} />
        <StatCard icon={AlertTriangle} label="Critical Risk Users" value={d.overview?.critical_users ?? "—"} color={T.red} loading={loading} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <ChartCard title="Top Organizations by Security Score" sub="Ranked by average user risk score" height={220}>
          {loading ? <Skeleton h={220} /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(d.orgLeaderboard || []).slice(0, 6)}
                margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false}
                  tickFormatter={v => v.split(" ")[0]} />
                <YAxis tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} domain={[0,100]} />
                <Tooltip contentStyle={ttStyle} formatter={(v) => [`${v}`, "Score"]} />
                <Bar dataKey="score" fill={T.cyan} fillOpacity={0.8} radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Module Popularity" sub="Enrollments vs completions" height={220}>
          {loading ? <Skeleton h={220} /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(d.modulePopularity || []).slice(0, 5)} layout="vertical"
                margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                <XAxis type="number" tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="title" tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false}
                  tickLine={false} width={110} tickFormatter={v => v.split(" ").slice(0,2).join(" ")} />
                <Tooltip contentStyle={ttStyle} />
                <Bar dataKey="enrolled" fill={T.purple} fillOpacity={0.7} radius={[0,4,4,0]} />
                <Bar dataKey="completed" fill={T.green} fillOpacity={0.8} radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary, fontFamily: "'Exo 2', sans-serif" }}>All Organizations</div>
        </div>
        <Table cols={["Organization","Industry","Plan","Employees","Avg Score","Certs Issued","Status"]}
          rows={orgsData || []} loading={orgsLoading} emptyMsg="No organizations yet"
          renderRow={org => [
            <td key="n" style={{ padding: "12px 16px" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary }}>{org.name}</div>
              <div style={{ fontSize: 11, color: T.textMuted, fontFamily: "'Share Tech Mono', monospace" }}>{org.created_at?.split("T")[0]}</div>
            </td>,
            <td key="i" style={{ padding: "12px 16px", fontSize: 12, color: T.textSecondary }}>{org.industry || "—"}</td>,
            <td key="p" style={{ padding: "12px 16px" }}><Badge color={org.plan==="Enterprise"?"cyan":org.plan==="Professional"?"purple":"gray"}>{org.plan}</Badge></td>,
            <td key="e" style={{ padding: "12px 16px", fontSize: 13, color: T.textPrimary }}>{org.employee_count ?? 0}</td>,
            <td key="s" style={{ padding: "12px 16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ProgressBar value={org.avg_risk_score || 0} color={org.avg_risk_score >= 75 ? T.green : org.avg_risk_score >= 60 ? T.amber : T.red} />
                <span style={{ fontSize: 12, color: T.textPrimary, minWidth: 28 }}>{org.avg_risk_score ?? "—"}</span>
              </div>
            </td>,
            <td key="c" style={{ padding: "12px 16px", fontSize: 13, color: T.textSecondary }}>—</td>,
            <td key="st" style={{ padding: "12px 16px" }}><Badge color={org.status==="active"?"green":org.status==="trial"?"amber":"red"}>{org.status}</Badge></td>,
          ]}
        />
      </div>
    </div>
  );
};

const OrgAdminDashboard = ({ user }) => {
  const { data, loading, error, reload } = useFetch(() => apiGet("/reports/org"), []);
  const d = data || {};

  // Build radar data from categoryScores
  const radarData = (d.categoryScores || []).map(c => ({ subject: c.category.split(" ")[0], A: c.avg_score || 0 }));

  if (error) return <ErrorMsg msg={error} onRetry={reload} />;
  return (
    <div>
      <SectionTitle sub={`${user.org_name || "Your organization"} — Security Posture`}>Organization Dashboard</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard icon={Shield} label="Avg Security Score" value={loading ? "—" : (d.overview?.avg_score ?? "—")} color={T.cyan} loading={loading} sub="Out of 100" />
        <StatCard icon={Users} label="Employees" value={loading ? "—" : (d.overview?.total_employees ?? "—")} color={T.purple} loading={loading} sub={`${d.overview?.critical_count ?? 0} critical`} />
        <StatCard icon={CheckCircle} label="Completions" value={loading ? "—" : (d.overview?.completions ?? "—")} color={T.green} loading={loading} sub="Training modules" />
        <StatCard icon={Award} label="Certificates Issued" value={loading ? "—" : (d.overview?.certs_issued ?? "—")} color={T.amber} loading={loading} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <ChartCard title="Security Competency Radar" sub="Avg quiz scores by category" height={200}>
          {loading ? <Skeleton h={200} /> : radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke={T.border} />
                <PolarAngleAxis dataKey="subject" tick={{ fill: T.textMuted, fontSize: 10 }} />
                <Radar dataKey="A" stroke={T.cyan} fill={T.cyan} fillOpacity={0.2} strokeWidth={2} />
                <Tooltip contentStyle={ttStyle} />
              </RadarChart>
            </ResponsiveContainer>
          ) : <EmptyState icon={BarChart2} title="No quiz data yet" sub="Complete training modules to see competency scores" />}
        </ChartCard>

        <ChartCard title="Department Risk Breakdown" sub="Average security score per department" height={200}>
          {loading ? <Skeleton h={200} /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={d.deptBreakdown || []} layout="vertical" margin={{ top:0, right:0, bottom:0, left:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                <XAxis type="number" domain={[0,100]} tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="department" tick={{ fill: T.textMuted, fontSize: 10 }} axisLine={false} tickLine={false} width={70} />
                <Tooltip contentStyle={ttStyle} />
                <Bar dataKey="avg_score" fill={T.cyan} fillOpacity={0.8} radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {d.topRisk && d.topRisk.length > 0 && (
        <div style={{ background: T.card, border: `1px solid ${T.red}30`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary, marginBottom: 16,
            fontFamily: "'Exo 2', sans-serif", display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={15} color={T.red} /> Highest Risk Employees
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 10 }}>
            {d.topRisk.map(u => (
              <div key={u.id} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: `${T.red}20`,
                    border: `1px solid ${T.red}30`, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, fontWeight: 700, color: T.red }}>{u.avatar}</div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: T.textPrimary }}>{u.name}</div>
                    <div style={{ fontSize: 10, color: T.textMuted }}>{u.department}</div>
                  </div>
                </div>
                <RiskBadge score={u.risk_score} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const EmployeeDashboard = ({ user, setPage }) => {
  const { data: userDetail, loading } = useFetch(() => apiGet(`/users/${user.id}`), [user.id]);

  const completed  = (userDetail?.progress || []).filter(m => m.completed).length;
  const assigned   = (userDetail?.progress || []).length;
  const certCount  = (userDetail?.certs   || []).length;

  return (
    <div>
      <div style={{ background: `linear-gradient(135deg,${T.card} 0%,${T.surface} 100%)`,
        border: `1px solid ${T.border}`, borderRadius: 16, padding: 24, marginBottom: 24,
        position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", right: 24, top: "50%", transform: "translateY(-50%)", opacity: 0.05 }}>
          <Shield size={120} color={T.cyan} />
        </div>
        <div style={{ fontSize: 11, color: T.cyan, fontFamily: "'Share Tech Mono', monospace",
          letterSpacing: "0.1em", marginBottom: 8 }}>// SECURITY PROFILE</div>
        <h2 style={{ fontSize: 24, fontWeight: 700, color: T.textPrimary, margin: "0 0 4px",
          fontFamily: "'Exo 2', sans-serif" }}>Welcome back, {user.name.split(" ")[0]}</h2>
        <p style={{ fontSize: 13, color: T.textSecondary, margin: "0 0 20px" }}>Your cybersecurity awareness journey</p>
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 11, color: T.textMuted, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>SECURITY SCORE</div>
            {loading ? <Skeleton h={40} w={100} /> :
              <div style={{ fontSize: 32, fontWeight: 800, color: T.amber, fontFamily: "'Exo 2', sans-serif" }}>
                {user.risk_score}<span style={{ fontSize: 16, color: T.textSecondary }}>/100</span>
              </div>}
          </div>
          <div style={{ width: 1, background: T.border }} />
          <div>
            <div style={{ fontSize: 11, color: T.textMuted, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>MODULES</div>
            {loading ? <Skeleton h={40} w={60} /> :
              <div style={{ fontSize: 32, fontWeight: 800, color: T.green, fontFamily: "'Exo 2', sans-serif" }}>
                {completed}<span style={{ fontSize: 16, color: T.textSecondary }}>/{assigned}</span>
              </div>}
          </div>
          <div style={{ width: 1, background: T.border }} />
          <div>
            <div style={{ fontSize: 11, color: T.textMuted, fontFamily: "'Share Tech Mono', monospace", marginBottom: 4 }}>CERTIFICATES</div>
            {loading ? <Skeleton h={40} w={60} /> :
              <div style={{ fontSize: 32, fontWeight: 800, color: T.cyan, fontFamily: "'Exo 2', sans-serif" }}>{certCount}</div>}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20 }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: T.textPrimary, marginBottom: 12, fontFamily: "'Exo 2', sans-serif" }}>Assigned Training</div>
          {loading ? [1,2,3].map(i => <Skeleton key={i} h={80} style={{ marginBottom: 12 }} />) :
            (userDetail?.progress || []).slice(0, 5).map(m => (
              <div key={m.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12,
                padding: 16, display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}>
                <div style={{ width: 44, height: 44, background: m.completed ? `${T.green}20` : m.progress > 0 ? `${T.cyan}20` : T.border,
                  borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {m.completed ? <CheckCircle size={20} color={T.green} /> : m.progress > 0 ? <Play size={20} color={T.cyan} /> : <Lock size={20} color={T.textMuted} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary }}>{m.title}</span>
                    <Badge color={m.category==="Phishing"?"red":m.category==="Password Security"?"cyan":m.category==="Social Engineering"?"amber":"purple"}>{m.category}</Badge>
                  </div>
                  <ProgressBar value={m.progress} color={m.completed ? T.green : T.cyan} />
                </div>
                <Btn variant={m.completed ? "success" : "primary"} small icon={m.completed ? CheckCircle : Play}>
                  {m.completed ? "Done" : m.progress > 0 ? "Resume" : "Start"}
                </Btn>
              </div>
            ))
          }
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: T.textPrimary, marginBottom: 12, fontFamily: "'Exo 2', sans-serif" }}>My Certificates</div>
          {loading ? [1,2].map(i => <Skeleton key={i} h={70} style={{ marginBottom: 10 }} />) :
            (userDetail?.certs || []).length === 0 ? (
              <EmptyState icon={Award} title="No certificates yet" sub="Complete training modules to earn certificates" />
            ) : (userDetail.certs.map(c => (
              <div key={c.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 10, padding: 14, marginBottom: 8 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <Award size={18} color={T.amber} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: T.textPrimary }}>{c.module_title}</div>
                    <div style={{ fontSize: 11, color: T.textMuted, marginTop: 2 }}>
                      {c.issued_at?.split("T")[0]} · Score: <span style={{ color: T.green }}>{c.score}%</span>
                    </div>
                  </div>
                  <Download size={13} color={T.textMuted} style={{ cursor: "pointer" }} />
                </div>
              </div>
            )))
          }

          {/* Sim events warning */}
          {(userDetail?.simEvents || []).some(e => e.event_type === "clicked") && (
            <div style={{ background: T.card, border: `1px solid ${T.amber}30`, borderRadius: 10, padding: 14, marginTop: 12 }}>
              <div style={{ fontSize: 11, color: T.amber, fontFamily: "'Share Tech Mono', monospace", marginBottom: 6 }}>⚠ PHISHING SIMULATION</div>
              <div style={{ fontSize: 12, color: T.textPrimary }}>You clicked a link in a phishing simulation.</div>
              <div style={{ fontSize: 11, color: T.textSecondary, marginTop: 4 }}>Complete Phishing Awareness training to improve your score.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Training Page ────────────────────────────────────────────────────────────
const TrainingPage = ({ user, setQuiz }) => {
  const [category, setCategory] = useState("All");
  const { data: allModules, loading, error, reload } = useFetch(() => apiGet("/modules"), []);

  const categories = ["All", "Phishing", "Password Security", "Social Engineering", "Data Protection"];
  const modules = (allModules || []).filter(m => category === "All" || m.category === category);

  if (error) return <ErrorMsg msg={error} onRetry={reload} />;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <SectionTitle sub="Cybersecurity training library">Training Modules</SectionTitle>
        {["super_admin","org_admin"].includes(user.role) && <Btn variant="primary" icon={Plus}>New Module</Btn>}
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {categories.map(c => (
          <button key={c} onClick={() => setCategory(c)} style={{
            padding: "6px 16px", borderRadius: 20,
            border: `1px solid ${category===c ? T.cyan : T.border}`,
            background: category===c ? `${T.cyan}15` : "transparent",
            color: category===c ? T.cyan : T.textSecondary,
            cursor: "pointer", fontSize: 12, fontWeight: 500, fontFamily: "'Exo 2', sans-serif", transition: "all 0.15s",
          }}>{c}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 16 }}>
          {[1,2,3,4].map(i => <Skeleton key={i} h={260} />)}
        </div>
      ) : modules.length === 0 ? (
        <EmptyState icon={BookOpen} title="No modules found" sub="No training modules match this filter" />
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 16 }}>
          {modules.map(m => {
            const catColor = m.category==="Phishing"?"red":m.category==="Password Security"?"cyan":m.category==="Social Engineering"?"amber":"purple";
            const pct = m.enrolled_users > 0 ? Math.round((m.completed_users/m.enrolled_users)*100) : 0;
            return (
              <div key={m.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 14,
                overflow: "hidden", transition: "border-color 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = T.borderBright}
                onMouseLeave={e => e.currentTarget.style.borderColor = T.border}>
                <div style={{ padding: "6px 16px", borderBottom: `1px solid ${T.border}` }}>
                  <Badge color={catColor}>{m.category}</Badge>
                  {m.status === "draft" && <Badge color="amber" style={{ marginLeft: 6 }}>Draft</Badge>}
                </div>
                <div style={{ padding: 20 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 700, color: T.textPrimary, margin: "0 0 8px",
                    fontFamily: "'Exo 2', sans-serif", lineHeight: 1.3 }}>{m.title}</h3>
                  <p style={{ fontSize: 12, color: T.textSecondary, margin: "0 0 14px", lineHeight: 1.5 }}>
                    {m.description || "No description"}
                  </p>
                  <div style={{ display: "flex", gap: 14, marginBottom: 14 }}>
                    <span style={{ fontSize: 11, color: T.textMuted, display: "flex", alignItems: "center", gap: 4 }}>
                      <Clock size={11} />{m.duration || "—"}
                    </span>
                    <span style={{ fontSize: 11, color: T.textMuted, display: "flex", alignItems: "center", gap: 4 }}>
                      <BookOpen size={11} />{m.lesson_count || m.lessons || 0} lessons
                    </span>
                    <span style={{ fontSize: 11, color: T.textMuted, display: "flex", alignItems: "center", gap: 4 }}>
                      <Star size={11} />{m.rating || "—"}
                    </span>
                  </div>

                  {/* Employee progress */}
                  {["employee","analyst"].includes(user.role) && (
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 11, color: T.textMuted }}>Your progress</span>
                        <span style={{ fontSize: 11, color: T.textSecondary }}>{m.user_progress || 0}%</span>
                      </div>
                      <ProgressBar value={m.user_progress || 0} color={m.user_completed ? T.green : T.cyan} />
                    </div>
                  )}

                  {/* Admin completion */}
                  {["super_admin","org_admin"].includes(user.role) && (
                    <div style={{ marginBottom: 14 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: 11, color: T.textMuted }}>Completion</span>
                        <span style={{ fontSize: 11, color: T.textSecondary }}>{pct}% ({m.completed_users || 0}/{m.enrolled_users || 0})</span>
                      </div>
                      <ProgressBar value={pct} />
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 8 }}>
                    {["employee","analyst"].includes(user.role) ? (
                      <>
                        <Btn variant="primary" icon={Play} small>
                          {m.user_completed ? "Review" : m.user_progress > 0 ? "Resume" : "Start"}
                        </Btn>
                        <Btn variant="secondary" icon={FileText} small onClick={() => setQuiz(m.id)}>Quiz</Btn>
                      </>
                    ) : (
                      <>
                        <Btn variant="secondary" icon={Edit} small>Edit</Btn>
                        <Btn variant="primary" icon={ExternalLink} small>Preview</Btn>
                        {m.status === "draft" && <Btn variant="success" icon={CheckCircle} small>Publish</Btn>}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Simulations Page ─────────────────────────────────────────────────────────
const SimulationsPage = ({ user }) => {
  const { data: simsData, loading, error, reload } = useFetch(() => apiGet("/simulations"), []);
  const [launching, setLaunching] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newSim, setNewSim] = useState({ name: "", type: "Phishing", target_dept: "" });
  const [creating, setCreating] = useState(false);

  const handleLaunch = async (id) => {
    setLaunching(id);
    try {
      await apiPost(`/simulations/${id}/launch`);
      reload();
    } catch (e) { alert(e.message); }
    finally { setLaunching(null); }
  };

  const handleCreate = async () => {
    setCreating(true);
    try {
      await apiPost("/simulations", newSim);
      setShowCreate(false);
      setNewSim({ name: "", type: "Phishing", target_dept: "" });
      reload();
    } catch (e) { alert(e.message); }
    finally { setCreating(false); }
  };

  const sims = simsData || [];
  const totals = sims.reduce((acc, s) => ({
    sent: acc.sent + (s.sent || 0),
    opened: acc.opened + (s.opened || 0),
    clicked: acc.clicked + (s.clicked || 0),
    submitted: acc.submitted + (s.submitted || 0),
  }), { sent: 0, opened: 0, clicked: 0, submitted: 0 });

  const funnelData = [
    { name: "Sent",      value: totals.sent,      color: T.cyan },
    { name: "Opened",    value: totals.opened,     color: T.purple },
    { name: "Clicked",   value: totals.clicked,    color: T.amber },
    { name: "Submitted", value: totals.submitted,  color: T.red },
  ];

  if (error) return <ErrorMsg msg={error} onRetry={reload} />;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <SectionTitle sub="Phishing campaigns and attack simulations">Simulation Center</SectionTitle>
        {["super_admin","org_admin"].includes(user.role) && (
          <Btn variant="primary" icon={Plus} onClick={() => setShowCreate(true)}>New Campaign</Btn>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        {funnelData.map(d => (
          <div key={d.name} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 11, color: T.textMuted, fontFamily: "'Share Tech Mono', monospace", letterSpacing: "0.05em", marginBottom: 8 }}>
              {d.name.toUpperCase()} (ALL)
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: d.color, fontFamily: "'Exo 2', sans-serif" }}>{loading ? "—" : d.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <ChartCard title="Campaign Funnel (Cumulative)" sub="All campaigns combined" height={200}>
          {loading ? <Skeleton h={200} /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} margin={{ top:0, right:0, bottom:0, left:-10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                <XAxis dataKey="name" tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: T.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={ttStyle} />
                <Bar dataKey="value" radius={[4,4,0,0]}>
                  {funnelData.map((d, i) => <Cell key={i} fill={d.color} fillOpacity={0.8} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary, marginBottom: 16, fontFamily: "'Exo 2', sans-serif" }}>
            Attack Scenario Types
          </div>
          {[
            { icon: Mail,     name: "Email Phishing",      risk: "HIGH",     color: T.red },
            { icon: Terminal, name: "Spear Phishing",      risk: "CRITICAL",  color: T.red },
            { icon: Wifi,     name: "Smishing (SMS)",      risk: "HIGH",     color: T.amber },
            { icon: Globe,    name: "Credential Harvesting",risk: "CRITICAL", color: T.red },
            { icon: Users,    name: "Whaling (Executive)", risk: "HIGH",     color: T.amber },
          ].map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0",
              borderBottom: i < 4 ? `1px solid ${T.border}` : "none" }}>
              <div style={{ background: `${s.color}15`, border: `1px solid ${s.color}30`, borderRadius: 7, padding: 7 }}>
                <s.icon size={14} color={s.color} />
              </div>
              <span style={{ flex: 1, fontSize: 12, color: T.textPrimary }}>{s.name}</span>
              <Badge color={s.risk === "CRITICAL" ? "red" : "amber"}>{s.risk}</Badge>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary, marginBottom: 16, fontFamily: "'Exo 2', sans-serif" }}>
          Campaign History
        </div>
        <Table cols={["Campaign","Type","Sent","Opened","Clicked","Submitted","Click Rate","Status",""]}
          rows={sims} loading={loading} emptyMsg="No campaigns yet"
          renderRow={s => [
            <td key="n" style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600, color: T.textPrimary }}>{s.name}</td>,
            <td key="t" style={{ padding: "12px 16px" }}><Badge color="purple">{s.type}</Badge></td>,
            <td key="s" style={{ padding: "12px 16px", fontSize: 13, color: T.textPrimary }}>{s.sent || 0}</td>,
            <td key="o" style={{ padding: "12px 16px", fontSize: 13, color: T.textPrimary }}>{s.opened || 0}</td>,
            <td key="c" style={{ padding: "12px 16px", fontSize: 13, color: T.amber }}>{s.clicked || 0}</td>,
            <td key="su" style={{ padding: "12px 16px", fontSize: 13, color: T.red }}>{s.submitted || 0}</td>,
            <td key="r" style={{ padding: "12px 16px", minWidth: 100 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ProgressBar value={s.sent > 0 ? Math.round((s.clicked/s.sent)*100) : 0} color={T.red} />
                <span style={{ fontSize: 11, color: T.red, minWidth: 30 }}>
                  {s.sent > 0 ? Math.round((s.clicked/s.sent)*100) : 0}%
                </span>
              </div>
            </td>,
            <td key="st" style={{ padding: "12px 16px" }}>
              <Badge color={s.status==="active"?"cyan":s.status==="completed"?"green":"gray"}>{s.status}</Badge>
            </td>,
            <td key="a" style={{ padding: "12px 16px" }}>
              {s.status === "draft" && ["super_admin","org_admin"].includes(user.role) && (
                <Btn variant="primary" small icon={Send} loading={launching===s.id}
                  onClick={() => handleLaunch(s.id)}>Launch</Btn>
              )}
              {s.status === "active" && (
                <Btn variant="secondary" small icon={CheckCircle}
                  onClick={async () => { await apiPost(`/simulations/${s.id}/complete`); reload(); }}>
                  Complete
                </Btn>
              )}
            </td>,
          ]}
        />
      </div>

      {showCreate && (
        <Modal title="New Phishing Campaign" onClose={() => setShowCreate(false)}>
          <Field label="CAMPAIGN NAME">
            <Input value={newSim.name} onChange={e => setNewSim({...newSim, name: e.target.value})}
              placeholder="Q2 Phishing Awareness Test" />
          </Field>
          <Field label="ATTACK TYPE">
            <Select value={newSim.type} onChange={e => setNewSim({...newSim, type: e.target.value})}>
              {["Phishing","Spear Phishing","Whaling","Smishing","Vishing"].map(t =>
                <option key={t} value={t}>{t}</option>)}
            </Select>
          </Field>
          <Field label="TARGET DEPARTMENT (OPTIONAL)">
            <Input value={newSim.target_dept}
              onChange={e => setNewSim({...newSim, target_dept: e.target.value})}
              placeholder="Leave blank to target all employees" />
          </Field>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 24 }}>
            <Btn variant="secondary" onClick={() => setShowCreate(false)}>Cancel</Btn>
            <Btn variant="primary" icon={Plus} loading={creating} onClick={handleCreate}
              disabled={!newSim.name}>Create Campaign</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ─── Reports Page ─────────────────────────────────────────────────────────────
const ReportsPage = ({ user }) => {
  const endpoint = user.role === "super_admin" ? "/reports/platform" : "/reports/org";
  const { data, loading, error, reload } = useFetch(() => apiGet(endpoint), [user.role]);

  if (error) return <ErrorMsg msg={error} onRetry={reload} />;

  const isSuper = user.role === "super_admin";
  const ov = isSuper ? data?.overview : data?.overview;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <SectionTitle sub="Security posture and training performance analytics">Analytics & Reports</SectionTitle>
        <Btn variant="secondary" icon={Download} small>Export CSV</Btn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 }}>
        {isSuper ? (
          <>
            <StatCard icon={Building2} label="Organizations" value={ov?.total_orgs ?? "—"} color={T.cyan} loading={loading} />
            <StatCard icon={CheckCircle} label="Total Completions" value={ov?.total_completions?.toLocaleString() ?? "—"} color={T.green} loading={loading} />
            <StatCard icon={Award} label="Certificates Issued" value={ov?.total_certs?.toLocaleString() ?? "—"} color={T.amber} loading={loading} />
          </>
        ) : (
          <>
            <StatCard icon={Shield} label="Avg Security Score" value={ov?.avg_score ?? "—"} color={T.cyan} loading={loading} sub="Out of 100" />
            <StatCard icon={CheckCircle} label="Training Completions" value={ov?.completions ?? "—"} color={T.green} loading={loading} />
            <StatCard icon={Award} label="Certificates Issued" value={ov?.certs_issued ?? "—"} color={T.amber} loading={loading} />
          </>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        {isSuper ? (
          <ChartCard title="Organization Leaderboard" sub="Security score ranking" height={220}>
            {loading ? <Skeleton h={220} /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={(data?.orgLeaderboard || []).slice(0,8)} layout="vertical"
                  margin={{ top:0, right:0, bottom:0, left:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                  <XAxis type="number" domain={[0,100]} tick={{ fill:T.textMuted, fontSize:10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill:T.textMuted, fontSize:10 }} axisLine={false} tickLine={false}
                    width={100} tickFormatter={v=>v.split(" ")[0]} />
                  <Tooltip contentStyle={ttStyle} />
                  <Bar dataKey="score" fill={T.cyan} fillOpacity={0.8} radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        ) : (
          <ChartCard title="Module Completion Rates" sub="Assigned vs completed per module" height={220}>
            {loading ? <Skeleton h={220} /> : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={(data?.moduleCompletion || []).slice(0,5)} layout="vertical"
                  margin={{ top:0, right:0, bottom:0, left:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                  <XAxis type="number" tick={{ fill:T.textMuted, fontSize:10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="title" tick={{ fill:T.textMuted, fontSize:10 }} axisLine={false} tickLine={false}
                    width={110} tickFormatter={v=>v.split(" ").slice(0,2).join(" ")} />
                  <Tooltip contentStyle={ttStyle} />
                  <Bar dataKey="assigned" fill={T.border} radius={[0,4,4,0]} />
                  <Bar dataKey="completed" fill={T.green} fillOpacity={0.8} radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        )}

        <ChartCard title="Department Risk Breakdown" sub="Security posture by department" height={220}>
          {loading ? <Skeleton h={220} /> : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={isSuper ? [] : (data?.deptBreakdown || [])} layout="vertical"
                margin={{ top:0, right:0, bottom:0, left:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.border} />
                <XAxis type="number" domain={[0,100]} tick={{ fill:T.textMuted, fontSize:10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="department" tick={{ fill:T.textMuted, fontSize:10 }} axisLine={false}
                  tickLine={false} width={70} />
                <Tooltip contentStyle={ttStyle} />
                <Bar dataKey="avg_score" fill={T.purple} fillOpacity={0.8} radius={[0,4,4,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {!isSuper && (
        <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary, marginBottom: 16, fontFamily: "'Exo 2', sans-serif" }}>
            Department Report
          </div>
          <Table cols={["Department","Employees","Avg Score","Critical","Safe"]}
            rows={data?.deptBreakdown || []} loading={loading} emptyMsg="No department data"
            renderRow={d => [
              <td key="d" style={{ padding:"12px 16px", fontSize:13, fontWeight:600, color:T.textPrimary }}>{d.department}</td>,
              <td key="c" style={{ padding:"12px 16px", fontSize:13, color:T.textSecondary }}>{d.count}</td>,
              <td key="s" style={{ padding:"12px 16px" }}><RiskBadge score={d.avg_score} /></td>,
              <td key="cr" style={{ padding:"12px 16px" }}>
                <span style={{ color:d.critical>0?T.red:T.green, fontWeight:700 }}>{d.critical}</span>
              </td>,
              <td key="sf" style={{ padding:"12px 16px" }}>
                <span style={{ color:T.green, fontWeight:700 }}>{d.safe}</span>
              </td>,
            ]}
          />
        </div>
      )}
    </div>
  );
};

// ─── Users Page ───────────────────────────────────────────────────────────────
const UsersPage = ({ user }) => {
  const [search, setSearch]       = useState("");
  const [showAdd, setShowAdd]     = useState(false);
  const [newUser, setNewUser]     = useState({ name:"", email:"", password:"", role:"employee", department:"" });
  const [adding, setAdding]       = useState(false);
  const { data, loading, error, reload } = useFetch(() => apiGet("/users"), []);

  const filtered = (data || []).filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    (u.department || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async () => {
    setAdding(true);
    try {
      await apiPost("/users", newUser);
      setShowAdd(false);
      setNewUser({ name:"", email:"", password:"", role:"employee", department:"" });
      reload();
    } catch (e) { alert(e.message); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove ${name}?`)) return;
    try { await apiDel(`/users/${id}`); reload(); }
    catch (e) { alert(e.message); }
  };

  if (error) return <ErrorMsg msg={error} onRetry={reload} />;

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:24 }}>
        <SectionTitle sub="Manage and monitor employee security posture">User Management</SectionTitle>
        <div style={{ display:"flex", gap:8 }}>
          <Btn variant="secondary" icon={RefreshCw} small onClick={reload}>Refresh</Btn>
          <Btn variant="primary" icon={Plus} onClick={() => setShowAdd(true)}>Add User</Btn>
        </div>
      </div>

      <div style={{ display:"flex", gap:12, marginBottom:20 }}>
        <div style={{ flex:1, position:"relative" }}>
          <Search size={14} color={T.textMuted} style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)" }} />
          <Input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email or department…" style={{ paddingLeft:36 }} />
        </div>
      </div>

      <Table cols={["Employee","Department","Role","Risk Score","Progress","Last Active","Status",""]}
        rows={filtered} loading={loading} emptyMsg="No users found"
        renderRow={u => [
          <td key="n" style={{ padding:"12px 16px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:32, height:32, borderRadius:"50%", background:`${T.cyan}20`,
                border:`1px solid ${T.cyan}30`, display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:11, fontWeight:700, color:T.cyan, flexShrink:0 }}>{u.avatar}</div>
              <div>
                <div style={{ fontSize:13, fontWeight:600, color:T.textPrimary }}>{u.name}</div>
                <div style={{ fontSize:11, color:T.textMuted }}>{u.email}</div>
              </div>
            </div>
          </td>,
          <td key="d" style={{ padding:"12px 16px", fontSize:12, color:T.textSecondary }}>{u.department || "—"}</td>,
          <td key="r" style={{ padding:"12px 16px" }}><Badge color={u.role==="analyst"?"amber":u.role==="org_admin"?"purple":"gray"}>{u.role}</Badge></td>,
          <td key="s" style={{ padding:"12px 16px" }}><RiskBadge score={u.risk_score} /></td>,
          <td key="p" style={{ padding:"12px 16px", minWidth:120 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <ProgressBar value={u.assigned_modules > 0 ? (u.completed_modules/u.assigned_modules)*100 : 0} />
              <span style={{ fontSize:11, color:T.textSecondary, minWidth:30 }}>
                {u.completed_modules}/{u.assigned_modules}
              </span>
            </div>
          </td>,
          <td key="la" style={{ padding:"12px 16px", fontSize:12, color:T.textMuted, fontFamily:"'Share Tech Mono', monospace" }}>
            {u.last_active ? new Date(u.last_active).toLocaleDateString() : "—"}
          </td>,
          <td key="st" style={{ padding:"12px 16px" }}>
            <Badge color={u.risk_score >= 70 ? "green" : u.risk_score >= 40 ? "amber" : "red"}>
              {u.risk_score >= 70 ? "safe" : u.risk_score >= 40 ? "at risk" : "critical"}
            </Badge>
          </td>,
          <td key="a" style={{ padding:"12px 16px" }}>
            <div style={{ display:"flex", gap:4 }}>
              <button onClick={() => handleDelete(u.id, u.name)}
                style={{ background:"none", border:"none", cursor:"pointer", color:T.textMuted, padding:4 }}>
                <Trash2 size={13} color={T.red} />
              </button>
            </div>
          </td>,
        ]}
      />

      {showAdd && (
        <Modal title="Add New User" onClose={() => setShowAdd(false)}>
          <Field label="FULL NAME"><Input value={newUser.name} onChange={e => setNewUser({...newUser, name:e.target.value})} placeholder="John Smith" /></Field>
          <Field label="EMAIL"><Input value={newUser.email} onChange={e => setNewUser({...newUser, email:e.target.value})} type="email" placeholder="john@company.com" /></Field>
          <Field label="INITIAL PASSWORD"><Input value={newUser.password} onChange={e => setNewUser({...newUser, password:e.target.value})} type="password" placeholder="Min. 8 characters" /></Field>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <Field label="ROLE">
              <Select value={newUser.role} onChange={e => setNewUser({...newUser, role:e.target.value})}>
                <option value="employee">Employee</option>
                <option value="analyst">Security Analyst</option>
                <option value="org_admin">Org Admin</option>
              </Select>
            </Field>
            <Field label="DEPARTMENT"><Input value={newUser.department} onChange={e => setNewUser({...newUser, department:e.target.value})} placeholder="Engineering" /></Field>
          </div>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:24 }}>
            <Btn variant="secondary" onClick={() => setShowAdd(false)}>Cancel</Btn>
            <Btn variant="primary" icon={Plus} loading={adding}
              disabled={!newUser.name || !newUser.email || !newUser.password}
              onClick={handleAdd}>Add User</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ─── Certificates Page ────────────────────────────────────────────────────────
const CertificatesPage = ({ user }) => {
  const { data, loading, error, reload } = useFetch(() => apiGet("/certificates"), []);
  if (error) return <ErrorMsg msg={error} onRetry={reload} />;

  return (
    <div>
      <SectionTitle sub="Your earned cybersecurity certifications">My Certifications</SectionTitle>
      {loading ? (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))", gap:20 }}>
          {[1,2,3].map(i => <Skeleton key={i} h={200} />)}
        </div>
      ) : (data || []).length === 0 ? (
        <EmptyState icon={Award} title="No certificates yet"
          sub="Complete training modules and pass quizzes to earn certificates"
          action={<Btn variant="primary" icon={BookOpen}>Browse Training</Btn>} />
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(340px,1fr))", gap:20 }}>
          {(data || []).map(cert => (
            <div key={cert.id} style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:16, overflow:"hidden" }}>
              <div style={{ padding:20, background:`linear-gradient(135deg,${T.surface} 0%,#1a2240 100%)`,
                borderBottom:`1px solid ${T.border}`, position:"relative" }}>
                <div style={{ position:"absolute", right:16, top:16, opacity:0.07 }}><Shield size={80} color={T.amber} /></div>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
                  <div style={{ background:`${T.amber}20`, border:`1px solid ${T.amber}40`, borderRadius:10, padding:10 }}>
                    <Award size={24} color={T.amber} />
                  </div>
                  <div>
                    <div style={{ fontSize:10, color:T.amber, fontFamily:"'Share Tech Mono', monospace", letterSpacing:"0.1em" }}>CERTIFIED</div>
                    <div style={{ fontSize:14, fontWeight:700, color:T.textPrimary, fontFamily:"'Exo 2', sans-serif" }}>
                      {cert.module_title}
                    </div>
                  </div>
                </div>
                <div style={{ display:"flex", gap:16 }}>
                  <div>
                    <div style={{ fontSize:10, color:T.textMuted, fontFamily:"'Share Tech Mono', monospace" }}>SCORE</div>
                    <div style={{ fontSize:28, fontWeight:800, color:T.green, fontFamily:"'Exo 2', sans-serif" }}>{cert.score}%</div>
                  </div>
                  <div style={{ width:1, background:T.border }} />
                  <div>
                    <div style={{ fontSize:10, color:T.textMuted, fontFamily:"'Share Tech Mono', monospace" }}>ISSUED</div>
                    <div style={{ fontSize:13, color:T.textPrimary, marginTop:4 }}>{cert.issued_at?.split("T")[0]}</div>
                  </div>
                  <div style={{ width:1, background:T.border }} />
                  <div>
                    <div style={{ fontSize:10, color:T.textMuted, fontFamily:"'Share Tech Mono', monospace" }}>CATEGORY</div>
                    <div style={{ marginTop:4 }}><Badge color="cyan" size="sm">{cert.category}</Badge></div>
                  </div>
                </div>
              </div>
              <div style={{ padding:"14px 20px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                {cert.user_name && <span style={{ fontSize:11, color:T.textMuted }}>{cert.user_name}</span>}
                <Btn variant="secondary" icon={Download} small>Download PDF</Btn>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Quiz Modal ───────────────────────────────────────────────────────────────
const QuizModal = ({ moduleId, onClose, onComplete }) => {
  const { data: quizData, loading, error } = useFetch(() => apiGet(`/modules/${moduleId}/quiz`), [moduleId]);
  const [current, setCurrent]   = useState(0);
  const [answers, setAnswers]   = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult]     = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const quiz      = quizData?.quiz;
  const questions = quizData?.questions || [];
  const q         = questions[current];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await apiPost(`/modules/${moduleId}/quiz/submit`, { answers });
      setResult(res);
      setSubmitted(true);
    } catch (e) { alert(e.message); }
    finally { setSubmitting(false); }
  };

  return (
    <Modal title={quiz ? quiz.title : "Loading Quiz…"} onClose={onClose} width={580}>
      {loading && <div style={{ textAlign:"center", padding:40 }}><Spinner size={32} /></div>}
      {error && <ErrorMsg msg={error} />}
      {quizData && !submitted && q && (
        <>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
            <span style={{ fontSize:11, color:T.textMuted, fontFamily:"'Share Tech Mono', monospace" }}>
              Q{current+1}/{questions.length}
            </span>
            <div style={{ flex:1 }}><ProgressBar value={((current+1)/questions.length)*100} /></div>
            <span style={{ fontSize:11, color:T.textMuted, fontFamily:"'Share Tech Mono', monospace" }}>
              Pass: {quiz.pass_score}%
            </span>
          </div>
          <div style={{ fontSize:15, fontWeight:600, color:T.textPrimary, marginBottom:20, lineHeight:1.5,
            fontFamily:"'Exo 2', sans-serif" }}>{q.question}</div>
          <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:24 }}>
            {(q.options || []).map((opt, i) => (
              <button key={i} onClick={() => setAnswers(a => ({...a, [q.id]: i}))} style={{
                padding:"12px 16px",
                background: answers[q.id] === i ? `${T.cyan}20` : T.surface,
                border: `1px solid ${answers[q.id] === i ? T.cyan : T.border}`,
                borderRadius:10, color: answers[q.id] === i ? T.textPrimary : T.textSecondary,
                cursor:"pointer", textAlign:"left", fontSize:13, fontFamily:"'Exo 2', sans-serif",
                transition:"all 0.15s",
              }}>{opt}</button>
            ))}
          </div>
          <div style={{ display:"flex", justifyContent:"space-between" }}>
            <Btn variant="secondary" onClick={() => setCurrent(c => Math.max(0, c-1))} disabled={current === 0} icon={ChevronLeft}>Prev</Btn>
            {current < questions.length - 1 ? (
              <Btn variant="primary" onClick={() => setCurrent(c => c+1)}
                disabled={answers[q.id] === undefined}>Next →</Btn>
            ) : (
              <Btn variant="primary" icon={CheckSquare} loading={submitting}
                disabled={Object.keys(answers).length < questions.length || submitting}
                onClick={handleSubmit}>Submit Assessment</Btn>
            )}
          </div>
        </>
      )}
      {submitted && result && (
        <div style={{ textAlign:"center", padding:"20px 0" }}>
          <div style={{ width:80, height:80, borderRadius:"50%",
            background: result.passed ? `${T.green}20` : `${T.red}20`,
            border: `2px solid ${result.passed ? T.green : T.red}`,
            display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 20px" }}>
            {result.passed ? <CheckCircle size={36} color={T.green} /> : <XCircle size={36} color={T.red} />}
          </div>
          <div style={{ fontSize:11, color:T.textMuted, fontFamily:"'Share Tech Mono', monospace",
            letterSpacing:"0.08em", marginBottom:8 }}>
            {result.passed ? "ASSESSMENT PASSED" : "ASSESSMENT FAILED"}
          </div>
          <div style={{ fontSize:52, fontWeight:800, color:result.passed ? T.green : T.red,
            fontFamily:"'Exo 2', sans-serif" }}>{result.score}%</div>
          <div style={{ fontSize:13, color:T.textSecondary, marginBottom:8 }}>
            {result.passed
              ? "Congratulations! Certificate has been issued to your account."
              : `Score below ${quiz?.pass_score || 70}%. Review the material and try again.`}
          </div>
          {result.risk_score !== undefined && (
            <div style={{ fontSize:12, color:T.cyan, marginBottom:20, fontFamily:"'Share Tech Mono', monospace" }}>
              Risk score updated → {result.risk_score}
            </div>
          )}

          {/* Per-question feedback */}
          <div style={{ textAlign:"left", background:T.surface, borderRadius:10, padding:16, marginBottom:20, maxHeight:200, overflowY:"auto" }}>
            {(result.feedback || []).map((f, i) => (
              <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start", marginBottom:8 }}>
                {f.isCorrect
                  ? <CheckCircle size={14} color={T.green} style={{ flexShrink:0, marginTop:2 }} />
                  : <XCircle size={14} color={T.red} style={{ flexShrink:0, marginTop:2 }} />}
                <span style={{ fontSize:12, color:f.isCorrect ? T.textSecondary : T.textPrimary }}>
                  {f.question.slice(0, 60)}…
                </span>
              </div>
            ))}
          </div>

          <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
            {result.passed && result.certificate && (
              <Btn variant="success" icon={Award} onClick={() => { onClose(); onComplete(); }}>View Certificate</Btn>
            )}
            <Btn variant="secondary" onClick={onClose}>{result.passed ? "Close" : "Try Again"}</Btn>
          </div>
        </div>
      )}
    </Modal>
  );
};

// ─── Settings Page ────────────────────────────────────────────────────────────
const SettingsPage = ({ user }) => {
  const [saving, setSaving] = useState(false);
  const [pwForm, setPwForm] = useState({ current:"", newPassword:"", confirm:"" });
  const [pwMsg, setPwMsg]   = useState("");

  const handlePwChange = async () => {
    if (pwForm.newPassword !== pwForm.confirm) return setPwMsg("Passwords don't match");
    setSaving(true); setPwMsg("");
    try {
      await apiPut("/auth/password", { current: pwForm.current, newPassword: pwForm.newPassword });
      setPwMsg("Password updated successfully");
      setPwForm({ current:"", newPassword:"", confirm:"" });
    } catch (e) { setPwMsg(e.message); }
    finally { setSaving(false); }
  };

  const configs = [
    { icon: Shield,    title: "Security Policy",    desc: "Password policies, MFA requirements, session timeouts" },
    { icon: Bell,      title: "Notifications",      desc: "Email alerts for training deadlines and simulation results" },
    { icon: UserCheck, title: "SSO Integration",    desc: "Configure SAML/OAuth for seamless authentication" },
    { icon: Database,  title: "Data Retention",     desc: "Policies for training records and simulation data storage" },
    { icon: Key,       title: "API Access",         desc: "API keys for HRIS and LMS integrations" },
    { icon: HardDrive, title: "Audit Log",          desc: "Complete audit trail of all platform actions" },
  ];

  return (
    <div>
      <SectionTitle sub="Platform and organization configuration">Settings</SectionTitle>
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:20 }}>
        <div>
          <div style={{ fontSize:13, fontWeight:600, color:T.textPrimary, marginBottom:16, fontFamily:"'Exo 2', sans-serif" }}>Configuration</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
            {configs.map((s, i) => (
              <div key={i} style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:18, display:"flex", gap:12 }}>
                <div style={{ background:`${T.cyan}15`, border:`1px solid ${T.cyan}30`, borderRadius:9, padding:9, display:"flex", height:"fit-content" }}>
                  <s.icon size={16} color={T.cyan} />
                </div>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:T.textPrimary, marginBottom:4, fontFamily:"'Exo 2', sans-serif" }}>{s.title}</div>
                  <div style={{ fontSize:11, color:T.textSecondary, lineHeight:1.5 }}>{s.desc}</div>
                  <div style={{ marginTop:10 }}><Btn variant="secondary" small>Configure</Btn></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize:13, fontWeight:600, color:T.textPrimary, marginBottom:16, fontFamily:"'Exo 2', sans-serif" }}>Change Password</div>
          <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:20 }}>
            <Field label="CURRENT PASSWORD">
              <Input type="password" value={pwForm.current} onChange={e => setPwForm({...pwForm, current:e.target.value})} placeholder="Current password" />
            </Field>
            <Field label="NEW PASSWORD">
              <Input type="password" value={pwForm.newPassword} onChange={e => setPwForm({...pwForm, newPassword:e.target.value})} placeholder="Min. 8 characters" />
            </Field>
            <Field label="CONFIRM NEW PASSWORD">
              <Input type="password" value={pwForm.confirm} onChange={e => setPwForm({...pwForm, confirm:e.target.value})} placeholder="Repeat new password" />
            </Field>
            {pwMsg && (
              <div style={{ fontSize:12, marginBottom:12, padding:"8px 12px", borderRadius:6,
                color: pwMsg.includes("success") ? T.green : T.red,
                background: pwMsg.includes("success") ? `${T.green}10` : `${T.red}10`,
                border: `1px solid ${pwMsg.includes("success") ? T.green : T.red}30` }}>{pwMsg}</div>
            )}
            <Btn variant="primary" loading={saving} icon={Key}
              disabled={!pwForm.current || !pwForm.newPassword || !pwForm.confirm}
              onClick={handlePwChange}>Update Password</Btn>
          </div>

          <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:12, padding:20, marginTop:16 }}>
            <div style={{ fontSize:13, fontWeight:600, color:T.textPrimary, marginBottom:12, fontFamily:"'Exo 2', sans-serif" }}>Account Info</div>
            {[
              { label:"Name",       value:user.name },
              { label:"Email",      value:user.email },
              { label:"Role",       value:user.role.replace("_"," ") },
              { label:"Risk Score", value:user.risk_score ?? "N/A" },
            ].map(r => (
              <div key={r.label} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0",
                borderBottom:`1px solid ${T.border}`, fontSize:13 }}>
                <span style={{ color:T.textMuted }}>{r.label}</span>
                <span style={{ color:T.textPrimary, fontWeight:500 }}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser]       = useState(null);
  const [org, setOrg]         = useState(null);
  const [page, setPage]       = useState("dashboard");
  const [quiz, setQuiz]       = useState(null);
  const [apiOnline, setApiOnline] = useState(false);
  const [checking, setChecking]  = useState(true);

  // Inject fonts + global styles
  useEffect(() => {
    const link = document.createElement("link");
    link.rel  = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Exo+2:wght@400;600;700;800&family=Share+Tech+Mono&display=swap";
    document.head.appendChild(link);
    const style = document.createElement("style");
    style.textContent = `
      * { box-sizing: border-box; }
      body { margin: 0; background: ${T.bg}; font-family: 'Exo 2', sans-serif; color: ${T.textPrimary}; }
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes pulse { 0%,100% { opacity:.6; } 50% { opacity:.3; } }
      @keyframes slideIn { from { transform: translateX(20px); opacity:0; } to { transform: translateX(0); opacity:1; } }
      ::-webkit-scrollbar { width:6px; } ::-webkit-scrollbar-track { background:${T.surface}; }
      ::-webkit-scrollbar-thumb { background:${T.border}; border-radius:3px; }
      input::placeholder, textarea::placeholder { color: ${T.textMuted} !important; }
      select option { background: ${T.surface}; color: ${T.textPrimary}; }
    `;
    document.head.appendChild(style);
    // Fake toast context
    if (!window.__ToastContext) window.__ToastContext = { Provider: ({ children }) => children };
    // Health check
    fetch(`${API_BASE}/health`).then(r => r.ok && setApiOnline(true)).catch(() => {}).finally(() => setChecking(false));
    // Restore session
    const t = sessionStorage.getItem("cs_token");
    if (t) { _token = t; fetch(`${API_BASE}/auth/me`, { headers:{ Authorization:`Bearer ${t}` } }).then(r => r.json()).then(d => { if (d.user) setUser({ ...d.user, org_name: d.org?.name }); }).catch(() => {}); }
    return () => { document.head.removeChild(link); document.head.removeChild(style); };
  }, []);

  const handleLogin = (u, o) => {
    setUser({ ...u, org_name: o?.name });
    setOrg(o);
    setPage("dashboard");
  };

  const handleLogout = () => { setToken(null); setUser(null); setOrg(null); setPage("dashboard"); };

  if (checking) return (
    <div style={{ minHeight:"100vh", background:T.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ textAlign:"center" }}>
        <Shield size={48} color={T.cyan} style={{ marginBottom:16 }} />
        <div style={{ fontSize:14, color:T.textSecondary }}><Spinner /> Initializing…</div>
      </div>
    </div>
  );

  if (!user) return <LoginPage onLogin={handleLogin} apiOnline={apiOnline} />;

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        if (user.role === "super_admin")  return <SuperAdminDashboard />;
        if (user.role === "org_admin")    return <OrgAdminDashboard user={user} />;
        return <EmployeeDashboard user={user} setPage={setPage} />;
      case "training":      return <TrainingPage user={user} setQuiz={setQuiz} />;
      case "simulations":   return <SimulationsPage user={user} />;
      case "reports":       return <ReportsPage user={user} />;
      case "users":         return <UsersPage user={user} />;
      case "organizations": return <SuperAdminDashboard />;
      case "certificates":  return <CertificatesPage user={user} />;
      case "settings":      return <SettingsPage user={user} />;
      default:              return <EmployeeDashboard user={user} setPage={setPage} />;
    }
  };

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:T.bg }}>
      <Sidebar user={user} page={page} setPage={setPage} onLogout={handleLogout} />
      <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0, overflow:"hidden" }}>
        <TopBar user={user} page={page} />
        <main style={{ flex:1, padding:28, overflowY:"auto" }}>{renderPage()}</main>
      </div>
      {quiz && (
        <QuizModal moduleId={quiz} onClose={() => setQuiz(null)}
          onComplete={() => { setQuiz(null); setPage("certificates"); }} />
      )}
    </div>
  );
}
