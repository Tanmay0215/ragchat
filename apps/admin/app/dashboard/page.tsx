"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdmin, logout } from "@/lib/auth-client";
import { API_URL } from "@/lib/utils";
import {
  Users, Bot, MessageCircle, Zap, DollarSign, Ticket,
  Calendar, FileText, Building2, TrendingUp, Activity,
  LogOut, RefreshCw, Shield, ShieldCheck,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  LineChart, Line, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

/* ─── helpers ────────────────────────────────────────── */
function fmtDate(d: any) {
  if (typeof d !== "string") return String(d ?? "");
  const p = d.split("-");
  return p.length === 3 ? `${p[1]}/${p[2]}` : d;
}
const fmtNum = (n: number) => n.toLocaleString();
const fmtCost = (v: number) =>
  v === 0 ? "$0.00" : v < 0.01 ? `$${v.toFixed(6)}` : `$${v.toFixed(4)}`;

const C = {
  indigo: "#6366f1", emerald: "#22c55e", amber: "#f59e0b",
  rose: "#ef4444", sky: "#0ea5e9", violet: "#8b5cf6",
  slate: "#475569", teal: "#14b8a6", pink: "#ec4899",
};

const TT = {
  backgroundColor: "#1a1d28",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: 8, fontSize: 11, color: "#f0f2f8",
};

/* ─── sub-components ─────────────────────────────────── */
function StatCard({ icon: Icon, label, value, sub, accent }:
  { icon: any; label: string; value: string | number; sub?: string; accent: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 flex items-start justify-between gap-3 hover:border-white/10 transition-colors">
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">{label}</p>
        <p className="text-2xl font-black truncate" style={{ color: accent }}>{value}</p>
        {sub && <p className="text-[10px] text-muted-foreground mt-0.5">{sub}</p>}
      </div>
      <div className="p-2 rounded-lg shrink-0" style={{ background: `${accent}18` }}>
        <Icon size={18} style={{ color: accent }} />
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, height = 220, children }:
  { title: string; subtitle?: string; height?: number; children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="px-5 pt-4 pb-2 border-b border-border/60">
        <p className="text-sm font-bold text-foreground">{title}</p>
        {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
      </div>
      <div style={{ height }} className="p-4">{children}</div>
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
      No {label} data yet
    </div>
  );
}

function Divider({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="h-px flex-1 bg-border" />
      <span className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground px-2">{children}</span>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

/* ─── page ───────────────────────────────────────────── */
export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: sessionLoading } = useAdmin();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  const fetchStats = () => {
    setLoading(true);
    setError(null);
    fetch(`${API_URL}/api/admin/stats`, { credentials: "include" })
      .then(r => r.ok ? r.json() : r.json().then((e: any) => { throw new Error(e.error || "Failed"); }))
      .then(data => { setStats(data); setLastRefresh(new Date()); })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (sessionLoading) return;
    if (!user) { router.replace("/login"); return; }
    fetchStats();
  }, [user, sessionLoading]);

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  if (sessionLoading || (loading && !stats)) {
    return (
      <div className="flex h-screen items-center justify-center bg-background flex-col gap-3">
        <Shield className="h-10 w-10 text-primary animate-pulse" />
        <p className="text-sm text-muted-foreground">Loading superadmin data…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center flex-col gap-4">
        <p className="text-2xl font-black text-rose-500">Error</p>
        <p className="text-sm text-muted-foreground">{error}</p>
        <button onClick={fetchStats} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold">
          Retry
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const { overview, users, conversations, messages, tickets, bookings, documents, demoRequests, chatbots, organizations } = stats;

  /* ── chart data ── */
  const convStatusPie = [
    { name: "Open", value: conversations.byStatus.open, fill: C.indigo },
    { name: "Closed", value: conversations.byStatus.closed, fill: C.slate },
  ];
  const convModePie = [
    { name: "AI", value: conversations.byMode.ai, fill: C.emerald },
    { name: "Human", value: conversations.byMode.human, fill: C.amber },
  ];
  const msgRoleBar = [
    { name: "User", value: messages.byRole.user, fill: C.indigo },
    { name: "AI", value: messages.byRole.model, fill: C.emerald },
    { name: "Agent", value: messages.byRole.agent, fill: C.amber },
  ];
  const ticketStatusBar = [
    { name: "To Do", value: tickets.byStatus.todo, fill: C.slate },
    { name: "In Progress", value: tickets.byStatus.inProgress, fill: C.sky },
    { name: "Done", value: tickets.byStatus.done, fill: C.emerald },
  ];
  const ticketPriorityPie = [
    { name: "Low", value: tickets.byPriority.low, fill: C.emerald },
    { name: "Medium", value: tickets.byPriority.medium, fill: C.amber },
    { name: "High", value: tickets.byPriority.high, fill: C.rose },
  ];
  const bookingStatusBar = [
    { name: "Pending", value: bookings.byStatus.pending, fill: C.amber },
    { name: "Confirmed", value: bookings.byStatus.confirmed, fill: C.emerald },
    { name: "Cancelled", value: bookings.byStatus.cancelled, fill: C.rose },
    { name: "Completed", value: bookings.byStatus.completed, fill: C.indigo },
    { name: "G-Busy", value: bookings.byStatus.googleBusy, fill: C.slate },
  ];
  const docStatusPie = [
    { name: "Ready", value: documents.byStatus.ready, fill: C.emerald },
    { name: "Processing", value: documents.byStatus.processing, fill: C.amber },
    { name: "Error", value: documents.byStatus.error, fill: C.rose },
  ];
  const demoFunnel = [
    { name: "New", value: demoRequests.byStatus.new, fill: C.indigo },
    { name: "Contacted", value: demoRequests.byStatus.contacted, fill: C.amber },
    { name: "Done", value: demoRequests.byStatus.done, fill: C.emerald },
  ];
  const orgRolePie = [
    { name: "Owner", value: organizations.roleDistribution.owner, fill: C.indigo },
    { name: "Admin", value: organizations.roleDistribution.admin, fill: C.violet },
    { name: "Agent", value: organizations.roleDistribution.agent, fill: C.emerald },
  ];
  const radarData = [
    { metric: "Users", value: Math.min(100, overview.totalUsers * 5) },
    { metric: "Chatbots", value: Math.min(100, overview.totalChatbots * 10) },
    { metric: "Convs", value: Math.min(100, overview.totalConversations) },
    { metric: "Tickets", value: Math.min(100, overview.totalTickets * 5) },
    { metric: "Bookings", value: Math.min(100, overview.totalBookings * 5) },
    { metric: "Docs", value: Math.min(100, overview.totalDocuments * 5) },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border flex items-center justify-between px-6 py-3 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
            <ShieldCheck size={16} className="text-primary" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-none">RAGChat Superadmin</h1>
            <p className="text-[10px] text-muted-foreground">
              {user?.email} · updated {lastRefresh.toLocaleTimeString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchStats} disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-border hover:bg-accent transition disabled:opacity-50"
          >
            <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-rose-400 border border-rose-500/20 hover:bg-rose-500/10 transition"
          >
            <LogOut size={12} /> Sign out
          </button>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-10">

        {/* KPIs */}
        <section>
          <Divider>Platform Overview</Divider>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            <StatCard icon={Users} label="Users" value={fmtNum(overview.totalUsers)} accent={C.indigo} />
            <StatCard icon={Building2} label="Orgs" value={fmtNum(overview.totalOrganizations)} accent={C.violet} />
            <StatCard icon={Bot} label="Chatbots" value={fmtNum(overview.totalChatbots)} accent={C.emerald} />
            <StatCard icon={MessageCircle} label="Conversations" value={fmtNum(overview.totalConversations)} sub={`${conversations.byStatus.open} open`} accent={C.sky} />
            <StatCard icon={Activity} label="Messages" value={fmtNum(overview.totalMessages)} accent={C.teal} />
            <StatCard icon={Zap} label="Tokens" value={fmtNum(overview.totalTokens)} accent={C.amber} />
            <StatCard icon={DollarSign} label="Est. Cost" value={fmtCost(overview.estimatedCostUSD)} sub="$0.15 / 1M tokens" accent={C.rose} />
            <StatCard icon={Ticket} label="Tickets" value={fmtNum(overview.totalTickets)} sub={`${tickets.byStatus.done} resolved`} accent="#f97316" />
            <StatCard icon={Calendar} label="Bookings" value={fmtNum(overview.totalBookings)} sub={`${bookings.byStatus.confirmed} confirmed`} accent={C.teal} />
            <StatCard icon={FileText} label="Documents" value={fmtNum(overview.totalDocuments)} sub={`${fmtNum(overview.totalChunks)} chunks`} accent={C.violet} />
            <StatCard icon={TrendingUp} label="Demo Requests" value={fmtNum(overview.totalDemoRequests)} sub={`${demoRequests.byStatus.new} new`} accent={C.pink} />
          </div>
        </section>

        {/* Growth */}
        <section>
          <Divider>Growth — Last 30 Days</Divider>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { title: "New Users / Day", data: users.growth, color: C.indigo, id: "gU", label: "New Users", type: "area" },
              { title: "New Conversations / Day", data: conversations.growth, color: C.emerald, id: "gC", label: "Conversations", type: "area" },
              { title: "Token Usage / Day", data: messages.tokenGrowth, color: C.amber, id: "gT", label: "Tokens", type: "area" },
            ].map(({ title, data, color, id, label, type }) => (
              <ChartCard key={title} title={title}>
                {data.every((d: any) => d.count === 0) ? <Empty label={label.toLowerCase()} /> :
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                          <stop offset="100%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                      <XAxis dataKey="date" tickFormatter={fmtDate} tick={{ fontSize: 10, fill: "#7c8399" }} interval={4} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: "#7c8399" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={TT} labelFormatter={fmtDate} formatter={(v: any) => [typeof v === 'number' ? v.toLocaleString() : v, label]} />
                      <Area type="monotone" dataKey="count" stroke={color} strokeWidth={2} fill={`url(#${id})`} dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                }
              </ChartCard>
            ))}

            <ChartCard title="Messages / Day">
              {messages.growth.every((d: any) => d.count === 0) ? <Empty label="messages" /> :
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={messages.growth} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={fmtDate} tick={{ fontSize: 10, fill: "#7c8399" }} interval={4} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#7c8399" }} allowDecimals={false} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={TT} labelFormatter={fmtDate} formatter={(v: any) => [v, "Messages"]} />
                    <Bar dataKey="count" fill={C.sky} radius={[3, 3, 0, 0]} maxBarSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              }
            </ChartCard>
          </div>
        </section>

        {/* Conversations */}
        <section>
          <Divider>Conversations</Divider>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <ChartCard title="By Status">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={convStatusPie} dataKey="value" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                    {convStatusPie.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={TT} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="By Mode">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={convModePie} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={70} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                    {convModePie.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={TT} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
            <ChartCard title="Message Role Breakdown">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={msgRoleBar} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#7c8399" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#7c8399" }} allowDecimals={false} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TT} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {msgRoleBar.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>

        {/* Tickets */}
        <section>
          <Divider>Support Tickets</Divider>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ChartCard title="By Status">
              {overview.totalTickets === 0 ? <Empty label="ticket" /> :
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ticketStatusBar} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#7c8399" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#7c8399" }} allowDecimals={false} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={TT} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {ticketStatusBar.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              }
            </ChartCard>
            <ChartCard title="By Priority">
              {overview.totalTickets === 0 ? <Empty label="ticket" /> :
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={ticketPriorityPie} dataKey="value" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                      {ticketPriorityPie.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={TT} />
                  </PieChart>
                </ResponsiveContainer>
              }
            </ChartCard>
          </div>
        </section>

        {/* Bookings */}
        <section>
          <Divider>Bookings</Divider>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ChartCard title="By Status">
              {overview.totalBookings === 0 ? <Empty label="booking" /> :
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={bookingStatusBar} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#7c8399" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#7c8399" }} allowDecimals={false} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={TT} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {bookingStatusBar.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              }
            </ChartCard>
            <ChartCard title="Booking Progress">
              <div className="flex flex-col justify-center gap-4 h-full">
                {[
                  { label: "Confirmed", val: bookings.byStatus.confirmed, color: C.emerald },
                  { label: "Completed", val: bookings.byStatus.completed, color: C.indigo },
                  { label: "Pending", val: bookings.byStatus.pending, color: C.amber },
                  { label: "Cancelled", val: bookings.byStatus.cancelled, color: C.rose },
                ].map(({ label, val, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-bold">{val}</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all"
                        style={{ width: overview.totalBookings ? `${(val / overview.totalBookings) * 100}%` : "0%", background: color }} />
                    </div>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>
        </section>

        {/* KB & Orgs */}
        <section>
          <Divider>Knowledge Base & Organizations</Divider>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <ChartCard title="Document Status">
              {overview.totalDocuments === 0 ? <Empty label="document" /> :
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={docStatusPie} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={70} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                      {docStatusPie.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={TT} />
                  </PieChart>
                </ResponsiveContainer>
              }
            </ChartCard>
            <ChartCard title="KB Summary">
              <div className="flex flex-col justify-center gap-3 h-full">
                {[
                  { label: "Total Documents", val: fmtNum(overview.totalDocuments), color: "" },
                  { label: "Total Chunks", val: fmtNum(overview.totalChunks), color: "" },
                  { label: "Public Articles", val: fmtNum(documents.publicCount), color: C.indigo },
                  { label: "Ready", val: fmtNum(documents.byStatus.ready), color: C.emerald },
                  { label: "Processing", val: fmtNum(documents.byStatus.processing), color: C.amber },
                  { label: "Errors", val: fmtNum(documents.byStatus.error), color: C.rose },
                ].map(({ label, val, color }) => (
                  <div key={label} className="flex justify-between text-xs border-b border-border/40 pb-2">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-bold" style={color ? { color } : {}}>{val}</span>
                  </div>
                ))}
              </div>
            </ChartCard>
            <ChartCard title="Org Role Distribution">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={orgRolePie} dataKey="value" cx="50%" cy="50%" outerRadius={70} label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                    {orgRolePie.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Pie>
                  <Tooltip contentStyle={TT} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </section>

        {/* Top Chatbots & Demo */}
        <section>
          <Divider>Chatbots & Lead Pipeline</Divider>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ChartCard title="Top Chatbots by Conversations" height={280}>
              {chatbots.topByConversations.every((d: any) => d.conversations === 0) ? <Empty label="chatbot activity" /> :
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chatbots.topByConversations} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10, fill: "#7c8399" }} allowDecimals={false} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 10, fill: "#7c8399" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={TT} />
                    <Bar dataKey="conversations" fill={C.indigo} radius={[0, 5, 5, 0]} maxBarSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              }
            </ChartCard>
            <ChartCard title="Demo Request Pipeline" subtitle="conversion funnel" height={280}>
              {overview.totalDemoRequests === 0 ? <Empty label="demo request" /> :
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={demoFunnel} dataKey="value" cx="50%" cy="50%" outerRadius={95} label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                      {demoFunnel.map((e, i) => <Cell key={i} fill={e.fill} />)}
                    </Pie>
                    <Tooltip contentStyle={TT} />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "#7c8399" }} />
                  </PieChart>
                </ResponsiveContainer>
              }
            </ChartCard>
          </div>
        </section>

        {/* Radar */}
        <section>
          <Divider>Platform Health Radar</Divider>
          <ChartCard title="Engagement Score (normalized)" subtitle="higher = more activity relative to platform scale" height={320}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12, fontWeight: 600, fill: "#7c8399" }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: "#475569" }} />
                <Radar name="Score" dataKey="value" stroke={C.indigo} fill={C.indigo} fillOpacity={0.2} strokeWidth={2} />
                <Tooltip contentStyle={TT} formatter={(v: any) => [`${Number(v).toFixed(0)}`, "Score"]} />
              </RadarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>

        {/* Bookings timeline */}
        <section>
          <Divider>Bookings Timeline</Divider>
          <ChartCard title="New Bookings / Day" height={200}>
            {bookings.growth.every((d: any) => d.count === 0) ? <Empty label="booking" /> :
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bookings.growth} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={fmtDate} tick={{ fontSize: 10, fill: "#7c8399" }} interval={4} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#7c8399" }} allowDecimals={false} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TT} labelFormatter={fmtDate} formatter={(v: any) => [v, "Bookings"]} />
                  <Line type="monotone" dataKey="count" stroke={C.teal} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            }
          </ChartCard>
        </section>

        <div className="pb-8 text-center text-xs text-muted-foreground border-t border-border pt-6">
          RAGChat Superadmin · {user?.email} · Internal use only
        </div>
      </div>
    </div>
  );
}
