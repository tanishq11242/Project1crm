import { useState, useEffect, useCallback, useRef } from "react";

// ============================================================
// DESIGN TOKENS
// ============================================================
const TOKEN = {
  bg: "#0A0D14",
  surface: "#111827",
  surfaceHover: "#1a2234",
  border: "#1E2D45",
  borderLight: "#243447",
  accent: "#3B82F6",
  accentGlow: "rgba(59,130,246,0.15)",
  accentDark: "#1D4ED8",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  purple: "#8B5CF6",
  cyan: "#06B6D4",
  textPrimary: "#F1F5F9",
  textSecondary: "#94A3B8",
  textMuted: "#4B5563",
};

// ============================================================
// MOCK DATA
// ============================================================
const MOCK_CONTACTS = [
  { id: 1, name: "Sarah Chen", email: "sarah.chen@techcorp.io", phone: "+1 (555) 234-5678", company: "TechCorp Inc.", source: "LinkedIn", score: 92, status: "Hot", lastContact: "2h ago", avatar: "SC" },
  { id: 2, name: "Marcus Webb", email: "m.webb@globalventures.com", phone: "+1 (555) 876-5432", company: "Global Ventures", source: "Referral", score: 78, status: "Warm", lastContact: "1d ago", avatar: "MW" },
  { id: 3, name: "Priya Patel", email: "priya@startupxyz.co", phone: "+1 (555) 345-6789", company: "StartupXYZ", source: "Website", score: 85, status: "Hot", lastContact: "3h ago", avatar: "PP" },
  { id: 4, name: "James Thornton", email: "j.thornton@enterprise.com", phone: "+1 (555) 654-3210", company: "Enterprise Solutions", source: "Cold Outreach", score: 55, status: "Cold", lastContact: "5d ago", avatar: "JT" },
  { id: 5, name: "Aisha Okafor", email: "aisha@fintech.ng", phone: "+1 (555) 789-0123", company: "FinTech Africa", source: "Conference", score: 71, status: "Warm", lastContact: "2d ago", avatar: "AO" },
  { id: 6, name: "Ryan Kowalski", email: "rkowalski@mediaco.com", phone: "+1 (555) 456-7890", company: "MediaCo", source: "LinkedIn", score: 63, status: "Warm", lastContact: "4d ago", avatar: "RK" },
];

const MOCK_DEALS = {
  lead: [
    { id: 1, title: "TechCorp SaaS License", contact: "Sarah Chen", value: 48000, prob: 20, close: "2024-08-15", company: "TechCorp Inc.", avatar: "SC" },
    { id: 2, title: "MediaCo Annual Contract", contact: "Ryan Kowalski", value: 22000, prob: 15, close: "2024-09-01", company: "MediaCo", avatar: "RK" },
  ],
  qualified: [
    { id: 3, title: "FinTech Africa Platform", contact: "Aisha Okafor", value: 67000, prob: 40, close: "2024-07-30", company: "FinTech Africa", avatar: "AO" },
    { id: 4, title: "StartupXYZ Growth Pack", contact: "Priya Patel", value: 15000, prob: 50, close: "2024-07-20", company: "StartupXYZ", avatar: "PP" },
  ],
  proposal: [
    { id: 5, title: "Global Ventures Suite", contact: "Marcus Webb", value: 134000, prob: 65, close: "2024-07-25", company: "Global Ventures", avatar: "MW" },
  ],
  negotiation: [
    { id: 6, title: "Enterprise CRM Integration", contact: "James Thornton", value: 89000, prob: 80, close: "2024-07-18", company: "Enterprise Solutions", avatar: "JT" },
  ],
  closedWon: [
    { id: 7, title: "TechCorp Pilot License", contact: "Sarah Chen", value: 12000, prob: 100, close: "2024-06-30", company: "TechCorp Inc.", avatar: "SC" },
  ],
  closedLost: [
    { id: 8, title: "OldCo Migration Project", contact: "Bob Lee", value: 45000, prob: 0, close: "2024-06-15", company: "OldCo", avatar: "BL" },
  ],
};

const STAGE_CONFIG = {
  lead: { label: "Lead", color: TOKEN.textSecondary, bg: "rgba(148,163,184,0.1)" },
  qualified: { label: "Qualified", color: TOKEN.cyan, bg: "rgba(6,182,212,0.1)" },
  proposal: { label: "Proposal", color: TOKEN.purple, bg: "rgba(139,92,246,0.1)" },
  negotiation: { label: "Negotiation", color: TOKEN.warning, bg: "rgba(245,158,11,0.1)" },
  closedWon: { label: "Closed Won", color: TOKEN.success, bg: "rgba(16,185,129,0.1)" },
  closedLost: { label: "Closed Lost", color: TOKEN.danger, bg: "rgba(239,68,68,0.1)" },
};

const TIMELINE_DATA = [
  { id: 1, type: "email", title: "Follow-up email sent", desc: "Sent proposal details and pricing breakdown", time: "2 hours ago", contact: "Sarah Chen" },
  { id: 2, type: "call", title: "Discovery call completed", desc: "45-minute call discussing platform requirements", time: "Yesterday, 2:30 PM", contact: "Marcus Webb" },
  { id: 3, type: "meeting", title: "Demo scheduled", desc: "Product demo booked for next Tuesday 10 AM", time: "2 days ago", contact: "Priya Patel" },
  { id: 4, type: "note", title: "Deal note added", desc: "Client expressed interest in enterprise tier", time: "3 days ago", contact: "James Thornton" },
];

// ============================================================
// UTILITY HELPERS
// ============================================================
const fmt = {
  currency: (v) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v),
  number: (v) => new Intl.NumberFormat("en-US").format(v),
  pct: (v) => `${v}%`,
};

const scoreColor = (s) => s >= 80 ? TOKEN.success : s >= 60 ? TOKEN.warning : TOKEN.danger;
const statusColor = (s) => s === "Hot" ? TOKEN.danger : s === "Warm" ? TOKEN.warning : TOKEN.textSecondary;

// ============================================================
// GLOBAL STYLES
// ============================================================
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
  
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  body {
    font-family: 'Inter', sans-serif;
    background: ${TOKEN.bg};
    color: ${TOKEN.textPrimary};
    min-height: 100vh;
    overflow-x: hidden;
  }
  
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: ${TOKEN.surface}; }
  ::-webkit-scrollbar-thumb { background: ${TOKEN.border}; border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: ${TOKEN.accent}; }
  
  .mono { font-family: 'JetBrains Mono', monospace; }
  
  .fade-in {
    animation: fadeIn 0.3s ease forwards;
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .pulse-dot {
    animation: pulseDot 2s infinite;
  }
  @keyframes pulseDot {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(0.85); }
  }
  
  .glow-accent {
    box-shadow: 0 0 20px rgba(59,130,246,0.25);
  }
  
  .shimmer {
    background: linear-gradient(90deg, ${TOKEN.surface} 25%, ${TOKEN.surfaceHover} 50%, ${TOKEN.surface} 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
  }
  @keyframes shimmer {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  }

  .kanban-card-drag { cursor: grab; }
  .kanban-card-drag:active { cursor: grabbing; }
  
  .nav-item {
    transition: all 0.15s ease;
  }
  .nav-item:hover {
    background: rgba(59,130,246,0.08);
    color: ${TOKEN.textPrimary};
  }
  
  input, textarea, select {
    font-family: 'Inter', sans-serif;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  input:focus, textarea:focus, select:focus {
    border-color: ${TOKEN.accent} !important;
    box-shadow: 0 0 0 3px rgba(59,130,246,0.15);
  }
  
  button { cursor: pointer; font-family: 'Inter', sans-serif; transition: all 0.15s ease; }
  button:active { transform: scale(0.97); }
  
  .typing-dots span {
    animation: typingDot 1.4s infinite;
    opacity: 0;
  }
  .typing-dots span:nth-child(2) { animation-delay: 0.2s; }
  .typing-dots span:nth-child(3) { animation-delay: 0.4s; }
  @keyframes typingDot {
    0%, 80%, 100% { opacity: 0; }
    40% { opacity: 1; }
  }

  .chart-bar {
    transition: opacity 0.15s ease;
  }
  .chart-bar:hover { opacity: 0.85; }
`;

// ============================================================
// REUSABLE UI COMPONENTS
// ============================================================
const Badge = ({ children, color = TOKEN.accent, size = "sm" }) => (
  <span style={{
    display: "inline-flex", alignItems: "center",
    padding: size === "sm" ? "2px 8px" : "4px 12px",
    borderRadius: 20,
    fontSize: size === "sm" ? 11 : 12,
    fontWeight: 600,
    letterSpacing: "0.04em",
    color,
    background: `${color}18`,
    border: `1px solid ${color}30`,
  }}>{children}</span>
);

const Card = ({ children, style = {}, className = "" }) => (
  <div className={className} style={{
    background: TOKEN.surface,
    border: `1px solid ${TOKEN.border}`,
    borderRadius: 12,
    ...style,
  }}>{children}</div>
);

const Avatar = ({ initials, size = 36, color = TOKEN.accent }) => (
  <div style={{
    width: size, height: size,
    borderRadius: "50%",
    background: `${color}20`,
    border: `1.5px solid ${color}40`,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: size * 0.33,
    fontWeight: 700,
    color,
    flexShrink: 0,
    letterSpacing: "0.02em",
  }}>{initials}</div>
);

const Btn = ({ children, onClick, variant = "primary", size = "md", style = {}, disabled = false }) => {
  const base = {
    display: "inline-flex", alignItems: "center", gap: 6,
    fontWeight: 600, borderRadius: 8, border: "none",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    transition: "all 0.15s ease",
    whiteSpace: "nowrap",
    padding: size === "sm" ? "6px 14px" : size === "lg" ? "12px 24px" : "8px 18px",
    fontSize: size === "sm" ? 12 : size === "lg" ? 15 : 13,
  };
  const variants = {
    primary: { background: TOKEN.accent, color: "#fff" },
    secondary: { background: TOKEN.surfaceHover, color: TOKEN.textPrimary, border: `1px solid ${TOKEN.border}` },
    ghost: { background: "transparent", color: TOKEN.textSecondary, border: `1px solid ${TOKEN.border}` },
    danger: { background: TOKEN.danger, color: "#fff" },
    success: { background: TOKEN.success, color: "#fff" },
  };
  return (
    <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
};

const Input = ({ label, value, onChange, placeholder, type = "text", style = {} }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    {label && <label style={{ fontSize: 12, fontWeight: 600, color: TOKEN.textSecondary, letterSpacing: "0.06em", textTransform: "uppercase" }}>{label}</label>}
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        background: TOKEN.bg,
        border: `1px solid ${TOKEN.border}`,
        borderRadius: 8,
        padding: "10px 14px",
        color: TOKEN.textPrimary,
        fontSize: 14,
        width: "100%",
        ...style,
      }}
    />
  </div>
);

const MetricCard = ({ label, value, sub, icon, color = TOKEN.accent, trend }) => (
  <Card style={{ padding: 20, position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${color}, transparent)` }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <div style={{ fontSize: 12, color: TOKEN.textSecondary, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 10 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: TOKEN.textPrimary, lineHeight: 1, letterSpacing: "-0.02em" }}>{value}</div>
        {sub && <div style={{ fontSize: 12, color: TOKEN.textSecondary, marginTop: 6 }}>{sub}</div>}
        {trend && (
          <div style={{ fontSize: 12, color: trend > 0 ? TOKEN.success : TOKEN.danger, marginTop: 6, fontWeight: 600 }}>
            {trend > 0 ? "↑" : "↓"} {Math.abs(trend)}% vs last month
          </div>
        )}
      </div>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
        {icon}
      </div>
    </div>
  </Card>
);

const Modal = ({ title, children, onClose, width = 600 }) => (
  <div style={{
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", backdropFilter: "blur(4px)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20,
  }} onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="fade-in" style={{
      background: TOKEN.surface, border: `1px solid ${TOKEN.border}`,
      borderRadius: 16, width: "100%", maxWidth: width,
      maxHeight: "90vh", overflow: "auto",
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: `1px solid ${TOKEN.border}` }}>
        <h3 style={{ fontSize: 16, fontWeight: 700 }}>{title}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", color: TOKEN.textSecondary, fontSize: 20, cursor: "pointer", lineHeight: 1, padding: 4 }}>×</button>
      </div>
      <div style={{ padding: 24 }}>{children}</div>
    </div>
  </div>
);

// ============================================================
// MINI BAR CHART
// ============================================================
const BarChart = ({ data, color = TOKEN.accent, height = 120 }) => {
  const max = Math.max(...data.map(d => d.value));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, height: "100%" }}>
          <div style={{ flex: 1, display: "flex", alignItems: "flex-end", width: "100%" }}>
            <div className="chart-bar" style={{
              width: "100%",
              height: `${(d.value / max) * 100}%`,
              background: `linear-gradient(180deg, ${color}, ${color}60)`,
              borderRadius: "4px 4px 0 0",
              minHeight: 4,
              position: "relative",
            }}>
              <div style={{
                position: "absolute", top: -20, left: "50%", transform: "translateX(-50%)",
                fontSize: 10, color: TOKEN.textSecondary, whiteSpace: "nowrap",
              }}>{fmt.currency(d.value).replace("$", "").replace(",000", "k")}</div>
            </div>
          </div>
          <div style={{ fontSize: 10, color: TOKEN.textMuted, textAlign: "center" }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
};

// ============================================================
// SCORE RING
// ============================================================
const ScoreRing = ({ score, size = 48 }) => {
  const r = (size / 2) - 4;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const color = scoreColor(score);
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={`${color}20`} strokeWidth={3.5} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={3.5}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" />
      <text x={size/2} y={size/2} dominantBaseline="middle" textAnchor="middle"
        style={{ transform: "rotate(90deg)", transformOrigin: `${size/2}px ${size/2}px` }}
        fill={color} fontSize={size * 0.22} fontWeight="700" fontFamily="Inter">
        {score}
      </text>
    </svg>
  );
};

// ============================================================
// SIDEBAR
// ============================================================
const NAV_ITEMS = [
  { id: "dashboard", icon: "⊞", label: "Dashboard" },
  { id: "contacts", icon: "◉", label: "Contacts" },
  { id: "pipeline", icon: "⊟", label: "Pipeline" },
  { id: "ai-assistant", icon: "✦", label: "AI Assistant" },
  { id: "comms", icon: "◈", label: "Communications" },
  { id: "analytics", icon: "◫", label: "Analytics" },
];

const Sidebar = ({ active, setActive, collapsed, setCollapsed }) => (
  <aside style={{
    width: collapsed ? 64 : 220,
    background: TOKEN.surface,
    borderRight: `1px solid ${TOKEN.border}`,
    display: "flex", flexDirection: "column",
    transition: "width 0.2s ease",
    flexShrink: 0,
    position: "relative",
    zIndex: 10,
  }}>
    {/* Logo */}
    <div style={{ padding: "20px 16px", borderBottom: `1px solid ${TOKEN.border}`, display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: `linear-gradient(135deg, ${TOKEN.accent}, ${TOKEN.purple})`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 14, fontWeight: 800, color: "#fff", flexShrink: 0,
      }}>N</div>
      {!collapsed && (
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: TOKEN.textPrimary, letterSpacing: "-0.02em" }}>NexusCRM</div>
          <div style={{ fontSize: 10, color: TOKEN.textSecondary, fontWeight: 500 }}>AI-Powered Sales</div>
        </div>
      )}
    </div>

    {/* Nav */}
    <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 2 }}>
      {NAV_ITEMS.map(item => {
        const isActive = active === item.id;
        return (
          <button key={item.id} onClick={() => setActive(item.id)} className="nav-item" style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "9px 10px", borderRadius: 8,
            background: isActive ? TOKEN.accentGlow : "transparent",
            border: isActive ? `1px solid ${TOKEN.accent}30` : "1px solid transparent",
            color: isActive ? TOKEN.accent : TOKEN.textSecondary,
            fontSize: 13, fontWeight: isActive ? 600 : 500,
            textAlign: "left", width: "100%",
            overflow: "hidden",
          }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
            {!collapsed && <span style={{ whiteSpace: "nowrap" }}>{item.label}</span>}
            {!collapsed && isActive && <span style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: TOKEN.accent }} />}
          </button>
        );
      })}
    </nav>

    {/* Collapse btn */}
    <div style={{ padding: "12px 8px", borderTop: `1px solid ${TOKEN.border}` }}>
      <button onClick={() => setCollapsed(!collapsed)} className="nav-item" style={{
        width: "100%", padding: "8px 10px", borderRadius: 8,
        background: "transparent", border: `1px solid transparent`,
        color: TOKEN.textSecondary, display: "flex", alignItems: "center", gap: 10, fontSize: 13,
      }}>
        <span>{collapsed ? "→" : "←"}</span>
        {!collapsed && <span>Collapse</span>}
      </button>
      {/* User */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 6px", marginTop: 4 }}>
        <Avatar initials="AJ" size={28} color={TOKEN.purple} />
        {!collapsed && (
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: TOKEN.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Alex Johnson</div>
            <div style={{ fontSize: 10, color: TOKEN.textSecondary }}>Sales Manager</div>
          </div>
        )}
      </div>
    </div>
  </aside>
);

// ============================================================
// TOPBAR
// ============================================================
const TopBar = ({ page }) => {
  const titles = { dashboard: "Dashboard", contacts: "Contacts & Leads", pipeline: "Sales Pipeline", "ai-assistant": "AI Sales Assistant", comms: "Communications", analytics: "Analytics & Reports" };
  return (
    <div style={{
      height: 60, background: TOKEN.surface, borderBottom: `1px solid ${TOKEN.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 24px", flexShrink: 0,
    }}>
      <div>
        <h1 style={{ fontSize: 16, fontWeight: 700, color: TOKEN.textPrimary }}>{titles[page]}</h1>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ position: "relative" }}>
          <input placeholder="Search anything..." style={{
            background: TOKEN.bg, border: `1px solid ${TOKEN.border}`,
            borderRadius: 8, padding: "7px 14px 7px 34px",
            color: TOKEN.textPrimary, fontSize: 13, width: 220,
          }} />
          <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: TOKEN.textMuted, fontSize: 14 }}>⌕</span>
        </div>
        <div style={{ position: "relative" }}>
          <button style={{ background: TOKEN.surfaceHover, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: "7px 12px", color: TOKEN.textSecondary, fontSize: 18 }}>🔔</button>
          <span className="pulse-dot" style={{ position: "absolute", top: 6, right: 6, width: 8, height: 8, borderRadius: "50%", background: TOKEN.danger, border: `2px solid ${TOKEN.surface}` }} />
        </div>
        <Avatar initials="AJ" size={34} color={TOKEN.purple} />
      </div>
    </div>
  );
};

// ============================================================
// MODULE: DASHBOARD
// ============================================================
const Dashboard = () => {
  const metrics = [
    { label: "Pipeline Value", value: "$1.24M", icon: "◈", color: TOKEN.accent, trend: 18, sub: "Across 8 active deals" },
    { label: "Win Rate", value: "64%", icon: "◎", color: TOKEN.success, trend: 5, sub: "Last 30 days" },
    { label: "Active Deals", value: "23", icon: "⊟", color: TOKEN.purple, trend: -2, sub: "4 need attention" },
    { label: "AI Forecast", value: "$892K", icon: "✦", color: TOKEN.warning, sub: "Q3 projected close" },
  ];

  const revenueData = [
    { label: "Jan", value: 82000 }, { label: "Feb", value: 95000 }, { label: "Mar", value: 110000 },
    { label: "Apr", value: 88000 }, { label: "May", value: 135000 }, { label: "Jun", value: 162000 },
  ];

  const funnelData = [
    { stage: "Lead", count: 48, value: 1840000, color: TOKEN.textSecondary },
    { stage: "Qualified", count: 31, value: 1240000, color: TOKEN.cyan },
    { stage: "Proposal", count: 18, value: 890000, color: TOKEN.purple },
    { stage: "Negotiation", count: 9, value: 520000, color: TOKEN.warning },
    { stage: "Closed Won", count: 14, value: 380000, color: TOKEN.success },
  ];

  return (
    <div className="fade-in" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
      {/* AI Forecast Banner */}
      <div style={{
        background: `linear-gradient(135deg, ${TOKEN.accent}18, ${TOKEN.purple}18)`,
        border: `1px solid ${TOKEN.accent}30`,
        borderRadius: 12, padding: "14px 20px",
        display: "flex", alignItems: "center", gap: 16,
      }}>
        <div style={{ fontSize: 24 }}>✦</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: TOKEN.textPrimary }}>AI Revenue Forecast</div>
          <div style={{ fontSize: 12, color: TOKEN.textSecondary, marginTop: 2 }}>
            Based on pipeline velocity, seasonality, and rep performance — Q3 close probability is <strong style={{ color: TOKEN.success }}>73%</strong> for $892K target.
            3 deals at risk require immediate follow-up: <strong style={{ color: TOKEN.warning }}>Global Ventures Suite</strong>, <strong style={{ color: TOKEN.warning }}>Enterprise CRM Integration</strong>.
          </div>
        </div>
        <Btn size="sm" variant="secondary">View Details →</Btn>
      </div>

      {/* Metric Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {metrics.map((m, i) => <MetricCard key={i} {...m} />)}
      </div>

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Revenue This Year</div>
            <div style={{ fontSize: 12, color: TOKEN.textSecondary }}>Monthly closed won · 2024</div>
          </div>
          <BarChart data={revenueData} color={TOKEN.accent} height={140} />
        </Card>

        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Sales Funnel</div>
          {funnelData.map((f, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
                <span style={{ color: TOKEN.textSecondary }}>{f.stage}</span>
                <span style={{ color: TOKEN.textPrimary, fontWeight: 600 }}>{f.count} · {fmt.currency(f.value)}</span>
              </div>
              <div style={{ height: 6, background: TOKEN.bg, borderRadius: 3, overflow: "hidden" }}>
                <div style={{
                  height: "100%",
                  width: `${(f.count / 48) * 100}%`,
                  background: f.color,
                  borderRadius: 3,
                  transition: "width 0.6s ease",
                }} />
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Recent Activity + Top Leads */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Recent Activity</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {TIMELINE_DATA.map(ev => (
              <div key={ev.id} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                  background: ev.type === "email" ? `${TOKEN.accent}20` : ev.type === "call" ? `${TOKEN.success}20` : `${TOKEN.purple}20`,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
                }}>
                  {ev.type === "email" ? "✉" : ev.type === "call" ? "☏" : ev.type === "meeting" ? "◷" : "✎"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: TOKEN.textPrimary }}>{ev.title}</div>
                  <div style={{ fontSize: 12, color: TOKEN.textSecondary, marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.desc}</div>
                  <div style={{ fontSize: 11, color: TOKEN.textMuted, marginTop: 3 }}>{ev.time} · {ev.contact}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Top Leads by AI Score</div>
            <Badge color={TOKEN.purple}>AI Ranked</Badge>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {MOCK_CONTACTS.slice(0, 4).map(c => (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 10px", borderRadius: 8, background: TOKEN.bg }}>
                <Avatar initials={c.avatar} size={34} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: TOKEN.textSecondary }}>{c.company}</div>
                </div>
                <ScoreRing score={c.score} size={42} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

// ============================================================
// MODULE: CONTACTS
// ============================================================
const Contacts = () => {
  const [contacts, setContacts] = useState(MOCK_CONTACTS);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", source: "Website" });

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.company.toLowerCase().includes(search.toLowerCase())
  );

  const addContact = () => {
    if (!form.name || !form.email) return;
    const nc = { id: Date.now(), ...form, score: Math.floor(Math.random() * 40) + 50, status: "Warm", lastContact: "Just now", avatar: form.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) };
    setContacts(prev => [nc, ...prev]);
    setForm({ name: "", email: "", phone: "", company: "", source: "Website" });
    setShowModal(false);
  };

  return (
    <div className="fade-in" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Toolbar */}
      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1, maxWidth: 360 }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search contacts or companies…"
            style={{ width: "100%", background: TOKEN.surface, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: "9px 14px 9px 36px", color: TOKEN.textPrimary, fontSize: 13 }} />
          <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: TOKEN.textMuted, fontSize: 14 }}>⌕</span>
        </div>
        <Btn onClick={() => setShowModal(true)}>+ Add Contact</Btn>
      </div>

      {/* Table */}
      <Card>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${TOKEN.border}` }}>
                {["Contact", "Company", "Email", "Source", "AI Score", "Status", "Last Contact", ""].map((h, i) => (
                  <th key={i} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: TOKEN.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} onClick={() => setSelected(c)} style={{ borderBottom: `1px solid ${TOKEN.border}`, cursor: "pointer", transition: "background 0.1s" }}
                  onMouseEnter={e => e.currentTarget.style.background = TOKEN.surfaceHover}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar initials={c.avatar} size={32} />
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{c.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: TOKEN.textSecondary }}>{c.company}</td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: TOKEN.accent, fontFamily: "monospace" }}>{c.email}</td>
                  <td style={{ padding: "12px 16px" }}><Badge color={TOKEN.cyan}>{c.source}</Badge></td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ height: 4, width: 60, background: TOKEN.bg, borderRadius: 2, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${c.score}%`, background: scoreColor(c.score) }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: scoreColor(c.score) }}>{c.score}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: statusColor(c.status), padding: "3px 8px", borderRadius: 20, background: `${statusColor(c.status)}15` }}>{c.status}</span>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: TOKEN.textSecondary }}>{c.lastContact}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={{ padding: "4px 8px", fontSize: 11, background: TOKEN.surfaceHover, border: `1px solid ${TOKEN.border}`, borderRadius: 6, color: TOKEN.textSecondary }}>✉</button>
                      <button style={{ padding: "4px 8px", fontSize: 11, background: TOKEN.surfaceHover, border: `1px solid ${TOKEN.border}`, borderRadius: 6, color: TOKEN.textSecondary }}>☏</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Contact Modal */}
      {showModal && (
        <Modal title="Add New Contact" onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input label="Full Name" value={form.name} onChange={v => setForm(p => ({ ...p, name: v }))} placeholder="Sarah Chen" />
              <Input label="Email" value={form.email} onChange={v => setForm(p => ({ ...p, email: v }))} type="email" placeholder="sarah@company.com" />
              <Input label="Phone" value={form.phone} onChange={v => setForm(p => ({ ...p, phone: v }))} placeholder="+1 (555) 000-0000" />
              <Input label="Company" value={form.company} onChange={v => setForm(p => ({ ...p, company: v }))} placeholder="TechCorp Inc." />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: TOKEN.textSecondary, letterSpacing: "0.06em", textTransform: "uppercase" }}>Lead Source</label>
              <select value={form.source} onChange={e => setForm(p => ({ ...p, source: e.target.value }))}
                style={{ background: TOKEN.bg, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: "10px 14px", color: TOKEN.textPrimary, fontSize: 14 }}>
                {["Website", "LinkedIn", "Referral", "Cold Outreach", "Conference", "Partner"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
              <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn onClick={addContact}>Save Contact</Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Contact Detail Modal */}
      {selected && (
        <Modal title="Contact Details" onClose={() => setSelected(null)} width={700}>
          <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
            <Avatar initials={selected.avatar} size={56} />
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800 }}>{selected.name}</h2>
              <div style={{ color: TOKEN.textSecondary, fontSize: 13 }}>{selected.company}</div>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <Badge color={statusColor(selected.status)}>{selected.status} Lead</Badge>
                <Badge color={TOKEN.cyan}>{selected.source}</Badge>
              </div>
            </div>
            <div style={{ marginLeft: "auto" }}>
              <ScoreRing score={selected.score} size={60} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
            {[["Email", selected.email], ["Phone", selected.phone], ["Company", selected.company], ["Last Contact", selected.lastContact]].map(([l, v]) => (
              <div key={l} style={{ background: TOKEN.bg, borderRadius: 8, padding: "10px 14px" }}>
                <div style={{ fontSize: 11, color: TOKEN.textSecondary, marginBottom: 2, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.06em" }}>{l}</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Activity Timeline</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {TIMELINE_DATA.slice(0, 3).map(ev => (
              <div key={ev.id} style={{ display: "flex", gap: 10, padding: "10px 12px", background: TOKEN.bg, borderRadius: 8 }}>
                <span style={{ fontSize: 16 }}>{ev.type === "email" ? "✉" : ev.type === "call" ? "☏" : "◷"}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{ev.title}</div>
                  <div style={{ fontSize: 12, color: TOKEN.textSecondary }}>{ev.desc}</div>
                  <div style={{ fontSize: 11, color: TOKEN.textMuted, marginTop: 2 }}>{ev.time}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16, justifyContent: "flex-end" }}>
            <Btn variant="ghost" size="sm">Log Activity</Btn>
            <Btn size="sm">Compose Email</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ============================================================
// MODULE: PIPELINE (KANBAN)
// ============================================================
const Pipeline = () => {
  const [deals, setDeals] = useState(MOCK_DEALS);
  const [dragInfo, setDragInfo] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);

  const totalPipeline = Object.values(deals).flat().reduce((s, d) => s + d.value, 0);

  const onDragStart = (e, deal, fromStage) => {
    setDragInfo({ deal, fromStage });
    e.dataTransfer.effectAllowed = "move";
  };

  const onDrop = (e, toStage) => {
    e.preventDefault();
    if (!dragInfo || dragInfo.fromStage === toStage) return;
    const { deal, fromStage } = dragInfo;
    setDeals(prev => ({
      ...prev,
      [fromStage]: prev[fromStage].filter(d => d.id !== deal.id),
      [toStage]: [...prev[toStage], { ...deal, prob: STAGE_CONFIG[toStage].label === "Closed Won" ? 100 : STAGE_CONFIG[toStage].label === "Closed Lost" ? 0 : deal.prob }],
    }));
    setDragInfo(null);
  };

  return (
    <div className="fade-in" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 20 }}>
          <div><span style={{ fontSize: 12, color: TOKEN.textSecondary }}>Total Pipeline · </span><span style={{ fontWeight: 700, color: TOKEN.accent }}>{fmt.currency(totalPipeline)}</span></div>
          <div><span style={{ fontSize: 12, color: TOKEN.textSecondary }}>Active Deals · </span><span style={{ fontWeight: 700 }}>{Object.values(deals).flat().length}</span></div>
        </div>
        <Btn onClick={() => setShowModal(true)}>+ New Deal</Btn>
      </div>

      {/* Kanban Board */}
      <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 12 }}>
        {Object.entries(STAGE_CONFIG).map(([stageId, stage]) => {
          const stageDeals = deals[stageId] || [];
          const stageTotal = stageDeals.reduce((s, d) => s + d.value, 0);
          return (
            <div key={stageId}
              onDragOver={e => e.preventDefault()}
              onDrop={e => onDrop(e, stageId)}
              style={{ minWidth: 240, flex: "0 0 240px", display: "flex", flexDirection: "column", gap: 8 }}>

              {/* Column Header */}
              <div style={{ padding: "10px 14px", borderRadius: 10, background: stage.bg, border: `1px solid ${stage.color}30` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: stage.color, textTransform: "uppercase", letterSpacing: "0.06em" }}>{stage.label}</span>
                  <span style={{ fontSize: 11, background: `${stage.color}20`, color: stage.color, padding: "2px 7px", borderRadius: 10, fontWeight: 700 }}>{stageDeals.length}</span>
                </div>
                {stageTotal > 0 && <div style={{ fontSize: 11, color: TOKEN.textSecondary, marginTop: 4 }}>{fmt.currency(stageTotal)}</div>}
              </div>

              {/* Cards */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, minHeight: 80 }}>
                {stageDeals.map(deal => (
                  <div key={deal.id} draggable className="kanban-card-drag"
                    onDragStart={e => onDragStart(e, deal, stageId)}
                    onClick={() => setSelectedDeal({ ...deal, stage: stageId })}
                    style={{
                      background: TOKEN.surface, border: `1px solid ${TOKEN.border}`,
                      borderRadius: 10, padding: 14, cursor: "pointer",
                      transition: "all 0.15s ease", borderLeft: `3px solid ${stage.color}`,
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = TOKEN.surfaceHover; e.currentTarget.style.transform = "translateY(-1px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = TOKEN.surface; e.currentTarget.style.transform = "none"; }}>
                    <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, lineHeight: 1.3 }}>{deal.title}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                      <Avatar initials={deal.avatar} size={20} />
                      <span style={{ fontSize: 11, color: TOKEN.textSecondary }}>{deal.contact}</span>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: TOKEN.textPrimary, marginBottom: 6 }}>{fmt.currency(deal.value)}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ height: 3, width: 80, background: TOKEN.bg, borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${deal.prob}%`, background: stage.color }} />
                        </div>
                        <div style={{ fontSize: 10, color: TOKEN.textSecondary, marginTop: 2 }}>{deal.prob}% probability</div>
                      </div>
                      <div style={{ fontSize: 10, color: TOKEN.textMuted }}>{deal.close}</div>
                    </div>
                  </div>
                ))}

                {/* Drop zone placeholder */}
                <div style={{
                  border: `2px dashed ${TOKEN.border}`, borderRadius: 10, height: 50,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, color: TOKEN.textMuted,
                }}>
                  Drop here
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deal Detail Modal */}
      {selectedDeal && (
        <Modal title="Deal Details" onClose={() => setSelectedDeal(null)} width={580}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 800 }}>{selectedDeal.title}</h2>
                <div style={{ color: TOKEN.textSecondary, fontSize: 13, marginTop: 4 }}>{selectedDeal.company} · {selectedDeal.contact}</div>
              </div>
              <Badge color={STAGE_CONFIG[selectedDeal.stage]?.color}>{STAGE_CONFIG[selectedDeal.stage]?.label}</Badge>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              {[["Deal Value", fmt.currency(selectedDeal.value)], ["Win Probability", fmt.pct(selectedDeal.prob)], ["Expected Close", selectedDeal.close]].map(([l, v]) => (
                <div key={l} style={{ background: TOKEN.bg, borderRadius: 8, padding: "12px 14px" }}>
                  <div style={{ fontSize: 11, color: TOKEN.textSecondary, marginBottom: 4, textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.06em" }}>{l}</div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <Btn variant="ghost" size="sm">Log Activity</Btn>
              <Btn variant="secondary" size="sm">Edit Deal</Btn>
              <Btn size="sm">✦ AI Follow-up</Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* New Deal Modal */}
      {showModal && (
        <Modal title="Create New Deal" onClose={() => setShowModal(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="Deal Title" value="" onChange={() => {}} placeholder="Enterprise License - Acme Corp" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              <Input label="Deal Value ($)" value="" onChange={() => {}} placeholder="50000" type="number" />
              <Input label="Win Probability (%)" value="" onChange={() => {}} placeholder="60" type="number" />
              <Input label="Expected Close Date" value="" onChange={() => {}} type="date" />
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: TOKEN.textSecondary, letterSpacing: "0.06em", textTransform: "uppercase" }}>Stage</label>
                <select style={{ background: TOKEN.bg, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: "10px 14px", color: TOKEN.textPrimary, fontSize: 14 }}>
                  {Object.entries(STAGE_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <Btn variant="ghost" onClick={() => setShowModal(false)}>Cancel</Btn>
              <Btn onClick={() => setShowModal(false)}>Create Deal</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ============================================================
// MODULE: AI ASSISTANT
// ============================================================
const AIAssistant = () => {
  const [tab, setTab] = useState("email");
  const [emailContext, setEmailContext] = useState({ deal: "Global Ventures Suite", contact: "Marcus Webb", stage: "Proposal" });
  const [emailResult, setEmailResult] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [meetingNotes, setMeetingNotes] = useState("");
  const [meetingResult, setMeetingResult] = useState(null);
  const [meetingLoading, setMeetingLoading] = useState(false);
  const [scoreResult, setScoreResult] = useState(null);
  const [scoreLoading, setScoreLoading] = useState(false);
  const [selectedLead, setSelectedLead] = useState(MOCK_CONTACTS[0]);

  const callClaude = async (prompt, systemPrompt = "") => {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: systemPrompt || "You are an expert AI Sales Assistant for a B2B SaaS CRM platform. Be concise, professional, and actionable.",
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await response.json();
    return data.content?.[0]?.text || "Unable to generate response.";
  };

  const generateEmail = async () => {
    setEmailLoading(true);
    setEmailResult("");
    try {
      const prompt = `Generate a professional, personalized follow-up sales email for the following context:
- Contact: ${emailContext.contact}
- Company: ${emailContext.deal.split(" ")[0]}
- Deal: ${emailContext.deal}
- Current Stage: ${emailContext.stage}
- Goal: Move the deal forward to the next stage

Write a concise, compelling follow-up email with subject line. Be specific to their deal context.`;
      const result = await callClaude(prompt);
      setEmailResult(result);
    } catch {
      setEmailResult("Error connecting to AI. Please check your API configuration.");
    }
    setEmailLoading(false);
  };

  const analyzeMeeting = async () => {
    if (!meetingNotes.trim()) return;
    setMeetingLoading(true);
    setMeetingResult(null);
    try {
      const prompt = `Analyze these meeting notes and extract structured insights:

MEETING NOTES:
${meetingNotes}

Return a JSON object with:
{
  "summary": "2-3 sentence executive summary",
  "sentiment": "Positive/Neutral/Negative",
  "sentimentScore": 0-100,
  "actionItems": ["list of specific action items"],
  "dealUpdates": ["key deal status updates mentioned"],
  "nextSteps": ["recommended next steps"],
  "risks": ["any risks or objections mentioned"]
}

Return ONLY valid JSON, no markdown.`;
      const raw = await callClaude(prompt, "You are an expert sales intelligence analyst. Extract precise, actionable insights from meeting notes. Return only valid JSON.");
      const cleaned = raw.replace(/```json|```/g, "").trim();
      setMeetingResult(JSON.parse(cleaned));
    } catch {
      setMeetingResult({ summary: "Analysis failed. Please try again.", sentiment: "Neutral", sentimentScore: 50, actionItems: [], dealUpdates: [], nextSteps: [], risks: [] });
    }
    setMeetingLoading(false);
  };

  const scoreLead = async () => {
    setScoreLoading(true);
    setScoreResult(null);
    try {
      const c = selectedLead;
      const prompt = `Score this sales lead on a scale of 0-100 and provide analysis:

Lead Data:
- Name: ${c.name}
- Company: ${c.company}
- Lead Source: ${c.source}
- Current Status: ${c.status}
- Last Contact: ${c.lastContact}
- Current Score: ${c.score}

Return a JSON object:
{
  "finalScore": 0-100,
  "tier": "Hot/Warm/Cold",
  "conversionProbability": "percentage string",
  "reasoning": ["list of 3-4 scoring factors"],
  "recommendedActions": ["list of 2-3 immediate actions"],
  "estimatedDealSize": "dollar range",
  "urgency": "High/Medium/Low",
  "winFactors": ["positive signals"],
  "riskFactors": ["concerns or blockers"]
}

Return ONLY valid JSON.`;
      const raw = await callClaude(prompt, "You are an expert B2B sales intelligence system. Score leads based on engagement signals, company profile, and conversion patterns. Return only valid JSON.");
      const cleaned = raw.replace(/```json|```/g, "").trim();
      setScoreResult(JSON.parse(cleaned));
    } catch {
      setScoreResult({ finalScore: selectedLead.score, tier: selectedLead.status, conversionProbability: "65%", reasoning: ["Based on engagement data"], recommendedActions: ["Follow up within 24 hours"], estimatedDealSize: "$20K-$50K", urgency: "Medium", winFactors: [], riskFactors: [] });
    }
    setScoreLoading(false);
  };

  const TABS = [
    { id: "email", icon: "✉", label: "Email Composer" },
    { id: "meeting", icon: "◷", label: "Meeting Analyzer" },
    { id: "scoring", icon: "◎", label: "Lead Scoring" },
  ];

  const sentimentColor = (s) => {
    if (!s) return TOKEN.textSecondary;
    return s === "Positive" ? TOKEN.success : s === "Negative" ? TOKEN.danger : TOKEN.warning;
  };

  return (
    <div className="fade-in" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
      {/* AI Header */}
      <div style={{
        background: `linear-gradient(135deg, ${TOKEN.purple}18, ${TOKEN.accent}18)`,
        border: `1px solid ${TOKEN.purple}30`, borderRadius: 12, padding: "16px 20px",
        display: "flex", alignItems: "center", gap: 14,
      }}>
        <div style={{ fontSize: 28 }}>✦</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: TOKEN.textPrimary }}>NexusAI Sales Assistant</div>
          <div style={{ fontSize: 12, color: TOKEN.textSecondary, marginTop: 2 }}>Powered by Claude · Generate emails, analyze meetings, and score leads in seconds</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          <span className="pulse-dot" style={{ width: 8, height: 8, borderRadius: "50%", background: TOKEN.success, display: "inline-block" }} />
          <span style={{ fontSize: 12, color: TOKEN.success, fontWeight: 600 }}>AI Online</span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, padding: 4, background: TOKEN.surface, borderRadius: 10, border: `1px solid ${TOKEN.border}`, width: "fit-content" }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            display: "flex", alignItems: "center", gap: 7, padding: "8px 18px",
            borderRadius: 7, border: "none", fontSize: 13, fontWeight: 600,
            background: tab === t.id ? TOKEN.accent : "transparent",
            color: tab === t.id ? "#fff" : TOKEN.textSecondary,
          }}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {/* Email Composer */}
      {tab === "email" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Card style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Deal Context</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: TOKEN.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Select Deal</label>
              <select value={emailContext.deal} onChange={e => setEmailContext(p => ({ ...p, deal: e.target.value }))}
                style={{ background: TOKEN.bg, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: "10px 14px", color: TOKEN.textPrimary, fontSize: 13 }}>
                {Object.values(MOCK_DEALS).flat().map(d => <option key={d.id} value={d.title}>{d.title}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: TOKEN.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Contact Name</label>
              <input value={emailContext.contact} onChange={e => setEmailContext(p => ({ ...p, contact: e.target.value }))}
                style={{ background: TOKEN.bg, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: "10px 14px", color: TOKEN.textPrimary, fontSize: 13 }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: TOKEN.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Deal Stage</label>
              <select value={emailContext.stage} onChange={e => setEmailContext(p => ({ ...p, stage: e.target.value }))}
                style={{ background: TOKEN.bg, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: "10px 14px", color: TOKEN.textPrimary, fontSize: 13 }}>
                {Object.values(STAGE_CONFIG).map(s => <option key={s.label}>{s.label}</option>)}
              </select>
            </div>
            <Btn onClick={generateEmail} disabled={emailLoading} style={{ marginTop: 4 }}>
              {emailLoading ? "Generating…" : "✦ Generate Email"}
            </Btn>
          </Card>

          <Card style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Generated Email</div>
            {emailLoading && (
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                {[100, 85, 90, 70, 95, 60].map((w, i) => (
                  <div key={i} className="shimmer" style={{ height: 14, borderRadius: 4, width: `${w}%` }} />
                ))}
              </div>
            )}
            {emailResult && !emailLoading && (
              <div style={{ flex: 1 }}>
                <textarea readOnly value={emailResult}
                  style={{
                    width: "100%", minHeight: 280, background: TOKEN.bg,
                    border: `1px solid ${TOKEN.border}`, borderRadius: 8,
                    padding: 14, color: TOKEN.textPrimary, fontSize: 13,
                    lineHeight: 1.7, resize: "vertical",
                  }} />
                <div style={{ display: "flex", gap: 8, marginTop: 10, justifyContent: "flex-end" }}>
                  <Btn size="sm" variant="ghost" onClick={() => navigator.clipboard?.writeText(emailResult)}>Copy</Btn>
                  <Btn size="sm">Send Email</Btn>
                </div>
              </div>
            )}
            {!emailResult && !emailLoading && (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: TOKEN.textMuted, fontSize: 13, textAlign: "center", padding: 40 }}>
                Select a deal and click "Generate Email" to create a personalized follow-up
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Meeting Analyzer */}
      {tab === "meeting" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Card style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Paste Meeting Notes</div>
            <textarea
              value={meetingNotes}
              onChange={e => setMeetingNotes(e.target.value)}
              placeholder="Paste your meeting notes here…&#10;&#10;Example: Had a 45-min call with Marcus from Global Ventures today. He seemed very interested in the enterprise tier but was concerned about the implementation timeline. His team needs it live by Q4. Budget is approved at $130K. He wants to see a detailed roadmap by Friday. Main competitor is Salesforce but he finds it too complex for his team size. Follow up with technical docs and ROI calculator."
              style={{
                width: "100%", minHeight: 240, background: TOKEN.bg,
                border: `1px solid ${TOKEN.border}`, borderRadius: 8,
                padding: 14, color: TOKEN.textPrimary, fontSize: 13, lineHeight: 1.7,
                resize: "vertical",
              }}
            />
            <Btn onClick={analyzeMeeting} disabled={meetingLoading || !meetingNotes.trim()}>
              {meetingLoading ? "Analyzing…" : "✦ Analyze Meeting"}
            </Btn>
          </Card>

          <Card style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Analysis Results</div>
            {meetingLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[100, 70, 85, 90, 60].map((w, i) => (
                  <div key={i} className="shimmer" style={{ height: 14, borderRadius: 4, width: `${w}%` }} />
                ))}
              </div>
            )}
            {meetingResult && !meetingLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12, overflow: "auto" }}>
                <div style={{ background: TOKEN.bg, borderRadius: 8, padding: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: TOKEN.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>Summary</div>
                  <div style={{ fontSize: 13, lineHeight: 1.6 }}>{meetingResult.summary}</div>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <div style={{ flex: 1, background: TOKEN.bg, borderRadius: 8, padding: 12, textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: TOKEN.textSecondary, marginBottom: 4 }}>Sentiment</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: sentimentColor(meetingResult.sentiment) }}>{meetingResult.sentiment}</div>
                  </div>
                  <div style={{ flex: 1, background: TOKEN.bg, borderRadius: 8, padding: 12, textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: TOKEN.textSecondary, marginBottom: 4 }}>Score</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: sentimentColor(meetingResult.sentiment) }}>{meetingResult.sentimentScore}/100</div>
                  </div>
                  <div style={{ flex: 1, background: TOKEN.bg, borderRadius: 8, padding: 12, textAlign: "center" }}>
                    <div style={{ fontSize: 11, color: TOKEN.textSecondary, marginBottom: 4 }}>Urgency</div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: TOKEN.warning }}>{meetingResult.urgency || "Medium"}</div>
                  </div>
                </div>
                {[
                  { label: "Action Items", items: meetingResult.actionItems, color: TOKEN.accent, icon: "✓" },
                  { label: "Deal Updates", items: meetingResult.dealUpdates, color: TOKEN.success, icon: "◈" },
                  { label: "Risks & Objections", items: meetingResult.risks, color: TOKEN.danger, icon: "⚠" },
                ].map(section => section.items?.length > 0 && (
                  <div key={section.label} style={{ background: TOKEN.bg, borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: section.color, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>{section.label}</div>
                    {section.items.map((item, i) => (
                      <div key={i} style={{ fontSize: 12, color: TOKEN.textSecondary, marginBottom: 4, display: "flex", gap: 6 }}>
                        <span style={{ color: section.color }}>{section.icon}</span> {item}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
            {!meetingResult && !meetingLoading && (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: TOKEN.textMuted, fontSize: 13, textAlign: "center", padding: 40 }}>
                Paste meeting notes and click "Analyze Meeting" to extract insights
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Lead Scoring */}
      {tab === "scoring" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <Card style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Select Lead to Score</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {MOCK_CONTACTS.map(c => (
                <div key={c.id} onClick={() => setSelectedLead(c)} style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "10px 12px",
                  borderRadius: 8, cursor: "pointer",
                  background: selectedLead?.id === c.id ? TOKEN.accentGlow : TOKEN.bg,
                  border: `1px solid ${selectedLead?.id === c.id ? TOKEN.accent + "40" : TOKEN.border}`,
                  transition: "all 0.1s ease",
                }}>
                  <Avatar initials={c.avatar} size={34} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: TOKEN.textSecondary }}>{c.company} · {c.source}</div>
                  </div>
                  <ScoreRing score={c.score} size={38} />
                </div>
              ))}
            </div>
            <Btn onClick={scoreLead} disabled={scoreLoading || !selectedLead}>
              {scoreLoading ? "Scoring…" : "✦ AI Score Lead"}
            </Btn>
          </Card>

          <Card style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>AI Score Report</div>
            {scoreLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {[100, 70, 85, 60, 90].map((w, i) => (
                  <div key={i} className="shimmer" style={{ height: 14, borderRadius: 4, width: `${w}%` }} />
                ))}
              </div>
            )}
            {scoreResult && !scoreLoading && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, padding: "16px 0" }}>
                  <ScoreRing score={scoreResult.finalScore} size={80} />
                  <div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: scoreColor(scoreResult.finalScore) }}>{scoreResult.tier} Lead</div>
                    <div style={{ fontSize: 13, color: TOKEN.textSecondary }}>{scoreResult.conversionProbability} conversion probability</div>
                    <div style={{ fontSize: 12, color: TOKEN.textSecondary, marginTop: 2 }}>Est. deal: {scoreResult.estimatedDealSize}</div>
                    <Badge color={scoreResult.urgency === "High" ? TOKEN.danger : scoreResult.urgency === "Medium" ? TOKEN.warning : TOKEN.textSecondary} size="sm">{scoreResult.urgency} Urgency</Badge>
                  </div>
                </div>
                {[
                  { label: "Scoring Factors", items: scoreResult.reasoning, color: TOKEN.accent },
                  { label: "Recommended Actions", items: scoreResult.recommendedActions, color: TOKEN.success },
                  { label: "Win Factors", items: scoreResult.winFactors, color: TOKEN.cyan },
                  { label: "Risk Factors", items: scoreResult.riskFactors, color: TOKEN.danger },
                ].map(s => s.items?.length > 0 && (
                  <div key={s.label} style={{ background: TOKEN.bg, borderRadius: 8, padding: 12 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: s.color, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>{s.label}</div>
                    {s.items.map((item, i) => (
                      <div key={i} style={{ fontSize: 12, color: TOKEN.textSecondary, marginBottom: 4, paddingLeft: 10 }}>• {item}</div>
                    ))}
                  </div>
                ))}
              </div>
            )}
            {!scoreResult && !scoreLoading && (
              <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: TOKEN.textMuted, fontSize: 13, textAlign: "center", padding: 40 }}>
                Select a lead and click "AI Score Lead" for detailed scoring analysis
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};

// ============================================================
// MODULE: COMMUNICATIONS
// ============================================================
const Communications = () => {
  const [activeEmail, setActiveEmail] = useState(null);
  const [compose, setCompose] = useState(false);
  const [composeData, setComposeData] = useState({ to: "", subject: "", body: "" });

  const emails = [
    { id: 1, from: "Marcus Webb", email: "m.webb@globalventures.com", subject: "Re: Global Ventures Suite Proposal", preview: "Thanks for the detailed proposal. I've reviewed the pricing with our finance team and we have a few questions about the implementation timeline...", time: "10:34 AM", unread: true, avatar: "MW", tag: "Deal" },
    { id: 2, from: "Priya Patel", email: "priya@startupxyz.co", subject: "Quick question about Enterprise Features", preview: "Hi, we're really interested in moving forward but wanted to clarify a couple of points about the API rate limits and custom integrations...", time: "Yesterday", unread: true, avatar: "PP", tag: "Hot" },
    { id: 3, from: "Sarah Chen", email: "sarah.chen@techcorp.io", subject: "Pilot renewal discussion", preview: "The pilot has been going great! The team loves the AI features. We'd like to discuss upgrading to the full enterprise license before the pilot ends...", time: "Mon", unread: false, avatar: "SC", tag: "Renewal" },
    { id: 4, from: "James Thornton", email: "j.thornton@enterprise.com", subject: "Integration requirements document", preview: "Please find attached our technical requirements document. Our IT team has reviewed your API docs and has some compatibility questions...", time: "Sun", unread: false, avatar: "JT", tag: "Technical" },
    { id: 5, from: "Aisha Okafor", email: "aisha@fintech.ng", subject: "Meeting recap & next steps", preview: "Thank you for yesterday's demo session. We're aligned on the platform capabilities. Here's my summary of what we discussed and the next steps...", time: "Fri", unread: false, avatar: "AO", tag: "Follow-up" },
  ];

  const scheduledCalls = [
    { id: 1, contact: "Marcus Webb", company: "Global Ventures", time: "Today, 3:00 PM", duration: "45 min", type: "Negotiation Call", avatar: "MW" },
    { id: 2, contact: "Priya Patel", company: "StartupXYZ", time: "Tomorrow, 10:00 AM", duration: "30 min", type: "Discovery Call", avatar: "PP" },
    { id: 3, contact: "Aisha Okafor", company: "FinTech Africa", time: "Thu, Jun 20, 2:00 PM", duration: "60 min", type: "Technical Demo", avatar: "AO" },
  ];

  const tagColor = (t) => ({ Deal: TOKEN.accent, Hot: TOKEN.danger, Renewal: TOKEN.success, Technical: TOKEN.purple, "Follow-up": TOKEN.warning }[t] || TOKEN.textSecondary);

  return (
    <div className="fade-in" style={{ padding: 24, display: "flex", gap: 16 }}>
      {/* Inbox */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <Card style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 180px)" }}>
          <div style={{ padding: "16px 20px", borderBottom: `1px solid ${TOKEN.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>Unified Inbox</div>
            <Btn size="sm" onClick={() => setCompose(true)}>+ Compose</Btn>
          </div>
          <div style={{ overflowY: "auto", flex: 1 }}>
            {emails.map(email => (
              <div key={email.id} onClick={() => setActiveEmail(email)} style={{
                padding: "14px 20px", borderBottom: `1px solid ${TOKEN.border}`, cursor: "pointer",
                background: activeEmail?.id === email.id ? TOKEN.accentGlow : email.unread ? `${TOKEN.accent}06` : "transparent",
                transition: "background 0.1s",
                borderLeft: email.unread ? `3px solid ${TOKEN.accent}` : "3px solid transparent",
              }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <Avatar initials={email.avatar} size={36} color={email.unread ? TOKEN.accent : TOKEN.textSecondary} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: email.unread ? 700 : 500, color: email.unread ? TOKEN.textPrimary : TOKEN.textSecondary }}>{email.from}</span>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <Badge color={tagColor(email.tag)}>{email.tag}</Badge>
                        <span style={{ fontSize: 11, color: TOKEN.textMuted }}>{email.time}</span>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: email.unread ? 600 : 400, marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email.subject}</div>
                    <div style={{ fontSize: 12, color: TOKEN.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email.preview}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Email Detail / Scheduled Calls */}
      <div style={{ width: 360, flexShrink: 0, display: "flex", flexDirection: "column", gap: 14 }}>
        {activeEmail ? (
          <Card style={{ padding: 20, flex: 1 }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 8 }}>{activeEmail.subject}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <Avatar initials={activeEmail.avatar} size={28} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{activeEmail.from}</div>
                  <div style={{ fontSize: 11, color: TOKEN.textSecondary }}>{activeEmail.email}</div>
                </div>
              </div>
              <div style={{ height: 1, background: TOKEN.border, marginBottom: 14 }} />
              <div style={{ fontSize: 13, color: TOKEN.textSecondary, lineHeight: 1.7 }}>{activeEmail.preview}</div>
              <div style={{ fontSize: 13, color: TOKEN.textSecondary, lineHeight: 1.7, marginTop: 12 }}>
                Please let me know if you need any additional information or documentation.
                <br /><br />
                Best regards,<br />{activeEmail.from}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
              <Btn size="sm" variant="secondary">Reply</Btn>
              <Btn size="sm" variant="ghost">Forward</Btn>
              <Btn size="sm">✦ AI Reply</Btn>
            </div>
          </Card>
        ) : (
          <Card style={{ padding: 20, flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ textAlign: "center", color: TOKEN.textMuted }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>✉</div>
              <div style={{ fontSize: 13 }}>Select an email to read</div>
            </div>
          </Card>
        )}

        {/* Scheduled Calls */}
        <Card style={{ padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Upcoming Calls</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {scheduledCalls.map(call => (
              <div key={call.id} style={{ display: "flex", gap: 10, padding: "10px 12px", background: TOKEN.bg, borderRadius: 8 }}>
                <Avatar initials={call.avatar} size={32} color={TOKEN.success} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{call.contact}</div>
                  <div style={{ fontSize: 11, color: TOKEN.textSecondary }}>{call.type}</div>
                  <div style={{ fontSize: 11, color: TOKEN.accent, marginTop: 2 }}>{call.time} · {call.duration}</div>
                </div>
                <button style={{ background: TOKEN.success, border: "none", borderRadius: 6, padding: "4px 8px", fontSize: 11, color: "#fff", fontWeight: 600 }}>Join</button>
              </div>
            ))}
          </div>
          <Btn size="sm" variant="ghost" style={{ width: "100%", marginTop: 10, justifyContent: "center" }}>+ Schedule Call</Btn>
        </Card>
      </div>

      {/* Compose Modal */}
      {compose && (
        <Modal title="New Email" onClose={() => setCompose(false)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Input label="To" value={composeData.to} onChange={v => setComposeData(p => ({ ...p, to: v }))} placeholder="recipient@company.com" />
            <Input label="Subject" value={composeData.subject} onChange={v => setComposeData(p => ({ ...p, subject: v }))} placeholder="Email subject" />
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: TOKEN.textSecondary, textTransform: "uppercase", letterSpacing: "0.06em" }}>Message</label>
              <textarea value={composeData.body} onChange={e => setComposeData(p => ({ ...p, body: e.target.value }))}
                rows={8} placeholder="Write your message…"
                style={{ background: TOKEN.bg, border: `1px solid ${TOKEN.border}`, borderRadius: 8, padding: 14, color: TOKEN.textPrimary, fontSize: 13, lineHeight: 1.7, resize: "vertical" }} />
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <Btn size="sm" variant="ghost" onClick={() => setCompose(false)}>Discard</Btn>
              <Btn size="sm" variant="secondary">Save Draft</Btn>
              <Btn size="sm">Send Email</Btn>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ============================================================
// MODULE: ANALYTICS
// ============================================================
const Analytics = () => {
  const repData = [
    { name: "Alex J.", deals: 14, revenue: 286000, winRate: 72, avatar: "AJ", color: TOKEN.accent },
    { name: "Maria K.", deals: 11, revenue: 241000, winRate: 68, avatar: "MK", color: TOKEN.purple },
    { name: "Tom R.", deals: 9, revenue: 198000, winRate: 61, avatar: "TR", color: TOKEN.cyan },
    { name: "Lisa M.", deals: 8, revenue: 174000, winRate: 55, avatar: "LM", color: TOKEN.warning },
    { name: "Jake S.", deals: 7, revenue: 143000, winRate: 49, avatar: "JS", color: TOKEN.success },
  ];

  const forecastData = [
    { label: "Jul", actual: null, forecast: 145000 },
    { label: "Aug", actual: null, forecast: 168000 },
    { label: "Sep", actual: null, forecast: 192000 },
    { label: "Oct", actual: null, forecast: 178000 },
    { label: "Nov", actual: null, forecast: 215000 },
    { label: "Dec", actual: null, forecast: 248000 },
  ];

  const sourceData = [
    { label: "LinkedIn", value: 38, color: TOKEN.accent },
    { label: "Referral", value: 27, color: TOKEN.success },
    { label: "Website", value: 18, color: TOKEN.purple },
    { label: "Conference", value: 11, color: TOKEN.warning },
    { label: "Cold Outreach", value: 6, color: TOKEN.cyan },
  ];

  const conversionData = [
    { label: "Lead→Qual", value: 65 },
    { label: "Qual→Prop", value: 58 },
    { label: "Prop→Neg", value: 50 },
    { label: "Neg→Won", value: 78 },
  ];

  return (
    <div className="fade-in" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Top KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {[
          { label: "Total Revenue YTD", value: "$1.04M", trend: 22, color: TOKEN.accent, icon: "◈" },
          { label: "Avg Deal Size", value: "$54.2K", trend: 8, color: TOKEN.success, icon: "◎" },
          { label: "Sales Cycle", value: "28 days", trend: -12, color: TOKEN.purple, icon: "◷" },
          { label: "Customer LTV", value: "$186K", trend: 15, color: TOKEN.warning, icon: "✦" },
        ].map((m, i) => <MetricCard key={i} {...m} />)}
      </div>

      {/* Revenue Forecast + Rep Leaderboard */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 700 }}>H2 Revenue Forecast</div>
            <div style={{ fontSize: 12, color: TOKEN.textSecondary }}>AI-projected · 73% confidence</div>
          </div>
          <BarChart data={forecastData.map(d => ({ ...d, value: d.forecast }))} color={TOKEN.purple} height={140} />
          <div style={{ marginTop: 12, padding: "10px 14px", background: `${TOKEN.purple}10`, borderRadius: 8, border: `1px solid ${TOKEN.purple}20` }}>
            <div style={{ fontSize: 12, color: TOKEN.textSecondary }}>AI Insight · The forecast shows a <strong style={{ color: TOKEN.success }}>+71% acceleration</strong> in H2 driven by 3 high-value enterprise deals in negotiation.</div>
          </div>
        </Card>

        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Rep Performance Leaderboard</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {repData.map((rep, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: TOKEN.textMuted, width: 16, textAlign: "right" }}>{i + 1}</div>
                <Avatar initials={rep.avatar} size={32} color={rep.color} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{rep.name}</span>
                    <span style={{ fontSize: 12, color: TOKEN.textSecondary }}>{fmt.currency(rep.revenue)}</span>
                  </div>
                  <div style={{ height: 4, background: TOKEN.bg, borderRadius: 2, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${(rep.revenue / 286000) * 100}%`, background: `linear-gradient(90deg, ${rep.color}, ${rep.color}80)`, borderRadius: 2 }} />
                  </div>
                </div>
                <div style={{ fontSize: 11, color: rep.winRate >= 65 ? TOKEN.success : TOKEN.warning, fontWeight: 700, width: 40, textAlign: "right" }}>{rep.winRate}%</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Source Attribution + Stage Conversion */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Lead Source Attribution</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {sourceData.map((s, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 5 }}>
                  <span style={{ color: TOKEN.textSecondary }}>{s.label}</span>
                  <span style={{ fontWeight: 700 }}>{s.value}%</span>
                </div>
                <div style={{ height: 6, background: TOKEN.bg, borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${s.value}%`, background: s.color, borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Stage Conversion Rates</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {conversionData.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: TOKEN.textSecondary, width: 90 }}>{c.label}</div>
                <div style={{ flex: 1, height: 24, background: TOKEN.bg, borderRadius: 6, overflow: "hidden", position: "relative" }}>
                  <div style={{
                    height: "100%", width: `${c.value}%`,
                    background: c.value >= 70 ? `linear-gradient(90deg, ${TOKEN.success}, ${TOKEN.success}80)` : `linear-gradient(90deg, ${TOKEN.accent}, ${TOKEN.accent}80)`,
                    borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8,
                  }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>{c.value}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: "10px 14px", background: `${TOKEN.success}10`, borderRadius: 8, border: `1px solid ${TOKEN.success}20` }}>
            <div style={{ fontSize: 12, color: TOKEN.textSecondary }}>✦ AI Insight · Proposal-to-Negotiation conversion at 50% is below benchmark (65%). Consider adding ROI calculators to proposals.</div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// ============================================================
// AUTH SCREEN
// ============================================================
const AuthScreen = ({ onLogin }) => {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = () => {
    if (!email || !password) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 1200);
  };

  return (
    <div style={{
      minHeight: "100vh", background: TOKEN.bg, display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20, position: "relative", overflow: "hidden",
    }}>
      {/* Background glows */}
      <div style={{ position: "absolute", top: "20%", left: "20%", width: 400, height: 400, borderRadius: "50%", background: `${TOKEN.accent}08`, filter: "blur(80px)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "20%", right: "20%", width: 300, height: 300, borderRadius: "50%", background: `${TOKEN.purple}08`, filter: "blur(60px)", pointerEvents: "none" }} />

      <div className="fade-in" style={{ width: "100%", maxWidth: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: `linear-gradient(135deg, ${TOKEN.accent}, ${TOKEN.purple})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 900, color: "#fff", margin: "0 auto 16px",
            boxShadow: `0 8px 32px ${TOKEN.accent}40`,
          }}>N</div>
          <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: "-0.03em", color: TOKEN.textPrimary }}>NexusCRM</div>
          <div style={{ fontSize: 13, color: TOKEN.textSecondary, marginTop: 4 }}>AI-Powered Sales Intelligence Platform</div>
        </div>

        <Card style={{ padding: 32 }}>
          {/* Mode toggle */}
          <div style={{ display: "flex", gap: 0, marginBottom: 28, background: TOKEN.bg, borderRadius: 8, padding: 4 }}>
            {[["login", "Sign In"], ["signup", "Create Account"]].map(([m, l]) => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex: 1, padding: "8px 0", borderRadius: 6, border: "none", fontSize: 13, fontWeight: 600,
                background: mode === m ? TOKEN.surface : "transparent",
                color: mode === m ? TOKEN.textPrimary : TOKEN.textSecondary,
                boxShadow: mode === m ? "0 1px 4px rgba(0,0,0,0.3)" : "none",
              }}>{l}</button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "signup" && <Input label="Full Name" value={name} onChange={setName} placeholder="Alex Johnson" />}
            <Input label="Email Address" value={email} onChange={setEmail} type="email" placeholder="you@company.com" />
            <Input label="Password" value={password} onChange={setPassword} type="password" placeholder="••••••••" />

            {mode === "login" && (
              <div style={{ textAlign: "right", marginTop: -6 }}>
                <button onClick={() => setMode("reset")} style={{ background: "none", border: "none", color: TOKEN.accent, fontSize: 12, cursor: "pointer" }}>Forgot password?</button>
              </div>
            )}

            <Btn onClick={handle} disabled={loading} size="lg" style={{ width: "100%", justifyContent: "center", marginTop: 4 }}>
              {loading ? "Signing in…" : mode === "login" ? "Sign In →" : "Create Account →"}
            </Btn>
          </div>

          <div style={{ textAlign: "center", marginTop: 24, padding: "16px 0", borderTop: `1px solid ${TOKEN.border}` }}>
            <div style={{ fontSize: 11, color: TOKEN.textMuted, marginBottom: 10 }}>Demo credentials pre-filled</div>
            <Btn variant="secondary" onClick={handle} style={{ width: "100%", justifyContent: "center" }}>
              Continue with Demo Account
            </Btn>
          </div>
        </Card>

        <div style={{ textAlign: "center", marginTop: 16, fontSize: 11, color: TOKEN.textMuted }}>
          Secured with enterprise-grade encryption · SOC 2 Type II
        </div>
      </div>
    </div>
  );
};

// ============================================================
// ROOT APP
// ============================================================
export default function App() {
  const [authed, setAuthed] = useState(false);
  const [page, setPage] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);

  const PAGES = { dashboard: Dashboard, contacts: Contacts, pipeline: Pipeline, "ai-assistant": AIAssistant, comms: Communications, analytics: Analytics };
  const PageComponent = PAGES[page] || Dashboard;

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      {!authed ? (
        <AuthScreen onLogin={() => setAuthed(true)} />
      ) : (
        <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
          <Sidebar active={page} setActive={setPage} collapsed={collapsed} setCollapsed={setCollapsed} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
            <TopBar page={page} />
            <main style={{ flex: 1, overflowY: "auto" }}>
              <PageComponent />
            </main>
          </div>
        </div>
      )}
    </>
  );
}
