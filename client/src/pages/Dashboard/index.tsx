import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ShieldCheck,
  ShieldAlert,
  Key,
  CheckCircle2,
  Zap,
  ArrowRight,
  RefreshCw,
  Clock,
  Plus,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useDashboard } from "../../hooks/useDashboard";
import { useApiKeys } from "../../hooks/useApiKeys";
import { useUiStore } from "../../store/ui.store";
import { ROUTES } from "../../constants/routes";
import { Button } from "@/components/ui/button";
import { RATE_LIMIT_ALGORITHMS } from "../../constants/algorithms";
import { Badge } from "@/components/ui/badge";
import StatsCard from "../../components/common/StatsCard";
import ChartCard from "../../components/common/ChartCard";
import ErrorState from "../../components/common/ErrorState";
import { apiClient } from "../../api/axios";
import { API_ENDPOINTS } from "../../constants/api";

export default function Dashboard() {
  const {
    timeframe,
    setTimeframe,
    overview,
    topEndpoints,
    trends,
    recentActivity,
    isLoading,
    isError,
    refetchAll,
  } = useDashboard();

  const { activeApiKey } = useApiKeys();
  const setApiKeyModalOpen = useUiStore((state) => state.setApiKeyModalOpen);
  const [avgResponseTime, setAvgResponseTime] = useState<number>(0);
  const [loadingStats, setLoadingStats] = useState<boolean>(false);

  // Fetch average response time from analytics stats since it is not in the overview endpoint
  useEffect(() => {
    const fetchResponseTime = async () => {
      setLoadingStats(true);
      try {
        const response = await apiClient.get(API_ENDPOINTS.ANALYTICS.STATS, {
          params: { timeframe },
        });
        if (response.data?.success && response.data?.data) {
          setAvgResponseTime(response.data.data.averageResponseTime || 0);
        }
      } catch (err) {
        console.log(err)
      } finally {
        setLoadingStats(false);
      }
    };
    fetchResponseTime();
  }, [timeframe]);

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
        <ErrorState onRetry={refetchAll} />
      </div>
    );
  }

  // Calculate Success Rate
  const totalRequests = overview?.totalRequests || 0;
  const allowedRequests = overview?.allowedRequests || 0;
  const blockedRequests = overview?.blockedRequests || 0;
  const successRate = totalRequests > 0 ? Math.round((allowedRequests / totalRequests) * 1000) / 10 : 100;

  // Prepare Pie Chart data (Allowed vs Blocked)
  const pieData = [
    { name: "Allowed", value: allowedRequests, color: "oklch(0.627 0.194 149.251)" }, // Tailwind green
    { name: "Blocked", value: blockedRequests, color: "oklch(0.637 0.237 25.331)" }, // Tailwind red
  ];

  // Formatting helper for date labels
  const formatChartDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      
      if (timeframe === "24h") {
        return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
      return date.toLocaleDateString([], { month: "short", day: "numeric" });
    } catch {
      return dateStr;
    }
  };

  const activeAlgoOption = activeApiKey ? RATE_LIMIT_ALGORITHMS.find((a) => a.value === activeApiKey.algorithm) : null;
  const activeKeyDesc = activeApiKey 
    ? `${activeApiKey.name} (${activeAlgoOption?.label || activeApiKey.algorithm})` 
    : "authorized clients";

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Top Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            Overview
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Real-time API performance analytics and logs.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Timeframe Selectors */}
          <div className="inline-flex rounded-lg border border-border p-1 bg-muted/30 backdrop-blur-sm">
            {(["24h", "7d", "30d"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTimeframe(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  timeframe === t
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t === "24h" ? "24 Hours" : t === "7d" ? "7 Days" : "30 Days"}
              </button>
            ))}
          </div>

          <Button variant="outline" size="icon" onClick={refetchAll} className="h-9 w-9 flex-shrink-0" disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 text-muted-foreground ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Total Requests"
          value={totalRequests.toLocaleString()}
          icon={<Activity className="h-4 w-4" />}
          loading={isLoading}
          description="calls recorded"
        />
        <StatsCard
          title="Allowed Requests"
          value={allowedRequests.toLocaleString()}
          icon={<ShieldCheck className="h-4 w-4 text-emerald-500" />}
          loading={isLoading}
          description="authorized hits"
        />
        <StatsCard
          title="Blocked Requests"
          value={blockedRequests.toLocaleString()}
          icon={<ShieldAlert className="h-4 w-4 text-destructive" />}
          loading={isLoading}
          description="rate limited hits"
        />
        <StatsCard
          title="Active Keys"
          value={overview?.activeApiKey || 0}
          icon={<Key className="h-4 w-4 text-amber-500" />}
          loading={isLoading}
          description={activeKeyDesc}
        />
        <StatsCard
          title="Success Rate"
          value={`${successRate}%`}
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />}
          loading={isLoading}
          description="allowed ratio"
        />
        <StatsCard
          title="Avg Latency"
          value={`${avgResponseTime}ms`}
          icon={<Zap className="h-4 w-4 text-violet-500" />}
          loading={isLoading || loadingStats}
          description="response delay"
        />
      </div>

      {/* Charts Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timeline Area Chart */}
        <div className="lg:col-span-2">
          <ChartCard
            title="Requests Timeline"
            description="Allowed and blocked API traffic volume"
            loading={isLoading}
            isEmpty={!trends || trends.length === 0}
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAllowed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.627 0.194 149.251)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="oklch(0.627 0.194 149.251)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.637 0.237 25.331)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="oklch(0.637 0.237 25.331)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatChartDate}
                  className="text-[10px] fill-muted-foreground"
                  stroke="oklch(1 0 0 / 10%)"
                />
                <YAxis className="text-[10px] fill-muted-foreground" stroke="oklch(1 0 0 / 10%)" />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.205 0 0)",
                    borderColor: "oklch(1 0 0 / 10%)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                  labelFormatter={(lbl) => `Time: ${new Date(lbl).toLocaleString()}`}
                />
                <Area
                  type="monotone"
                  dataKey="allowedRequests"
                  name="Allowed"
                  stroke="oklch(0.627 0.194 149.251)"
                  fillOpacity={1}
                  fill="url(#colorAllowed)"
                />
                <Area
                  type="monotone"
                  dataKey="blockedRequests"
                  name="Blocked (Rate Limited)"
                  stroke="oklch(0.637 0.237 25.331)"
                  fillOpacity={1}
                  fill="url(#colorBlocked)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Ratio Pie Chart */}
        <div className="lg:col-span-1">
          <ChartCard
            title="Allowed vs Blocked"
            description="Ratio of accepted vs rejected API calls"
            loading={isLoading}
            isEmpty={totalRequests === 0}
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData.filter((d) => d.value > 0)}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.205 0 0)",
                    borderColor: "oklch(1 0 0 / 10%)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Custom Legend */}
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-6 text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
                <span>Allowed: {allowedRequests.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-destructive" />
                <span>Blocked: {blockedRequests.toLocaleString()}</span>
              </div>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Endpoints & Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hot Endpoints Bar Chart */}
        <div className="lg:col-span-1">
          <ChartCard
            title="Top Endpoints"
            description="Most requested API paths"
            loading={isLoading}
            isEmpty={!topEndpoints || topEndpoints.length === 0}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topEndpoints} layout="vertical" margin={{ top: 5, right: 10, left: 30, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" horizontal={false} />
                <XAxis type="number" className="text-[10px] fill-muted-foreground" stroke="oklch(1 0 0 / 10%)" />
                <YAxis
                  type="category"
                  dataKey="endpoint"
                  className="text-[9px] fill-muted-foreground font-mono"
                  stroke="oklch(1 0 0 / 10%)"
                  width={80}
                />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.205 0 0)",
                    borderColor: "oklch(1 0 0 / 10%)",
                    borderRadius: "8px",
                    color: "#fff",
                  }}
                />
                <Bar dataKey="requests" name="Total Requests" fill="oklch(0.488 0.243 264.376)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Recent Activity Table */}
        <div className="lg:col-span-2">
          <div className="border border-border/80 rounded-xl bg-card/45 backdrop-blur-xl p-5 shadow-md flex flex-col justify-between h-[364px]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold tracking-tight">Recent Activity</h3>
                  <p className="text-xs text-muted-foreground">Latest API operations processed</p>
                </div>
                <Button variant="outline" size="sm" asChild className="h-8 text-xs font-semibold">
                  <Link to={ROUTES.ANALYTICS} className="inline-flex items-center gap-1.5">
                    View Full Logs
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/50 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      <th className="py-2.5">Key Name</th>
                      <th className="py-2.5">Method</th>
                      <th className="py-2.5">Endpoint</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5">Latency</th>
                      <th className="py-2.5 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/30 text-xs font-medium">
                    {isLoading ? (
                      Array.from({ length: 5 }).map((_, idx) => (
                        <tr key={idx} className="animate-pulse">
                          <td className="py-2.5"><div className="h-3 w-16 bg-muted rounded" /></td>
                          <td className="py-2.5"><div className="h-3 w-8 bg-muted rounded" /></td>
                          <td className="py-2.5"><div className="h-3 w-28 bg-muted rounded" /></td>
                          <td className="py-2.5"><div className="h-3 w-12 bg-muted rounded" /></td>
                          <td className="py-2.5"><div className="h-3 w-10 bg-muted rounded" /></td>
                          <td className="py-2.5 text-right"><div className="h-3 w-16 bg-muted rounded ml-auto" /></td>
                        </tr>
                      ))
                    ) : !recentActivity || recentActivity.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-xs text-muted-foreground font-normal">
                          No requests recorded. Trigger some endpoints to populate logs.
                        </td>
                      </tr>
                    ) : (
                      recentActivity.slice(0, 5).map((log) => (
                        <tr key={log.id} className="hover:bg-accent/10 transition-colors">
                          <td className="py-2.5 font-semibold text-foreground truncate max-w-[100px]" title={log.apiKeyName}>
                            {log.apiKeyName}
                          </td>
                          <td className="py-2.5">
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted font-bold text-foreground">
                              {log.method}
                            </span>
                          </td>
                          <td className="py-2.5 font-mono text-[11px] truncate max-w-[120px]" title={log.endpoint}>
                            {log.endpoint}
                          </td>
                          <td className="py-2.5">
                            <Badge
                              variant={log.allowed ? "outline" : "destructive"}
                              className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold uppercase tracking-wider ${
                                log.allowed 
                                  ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/5" 
                                  : "text-rose-500 border-rose-500/20 bg-rose-500/5"
                              }`}
                            >
                              {log.statusCode}
                            </Badge>
                          </td>
                          <td className="py-2.5 text-muted-foreground font-mono">
                            {log.responseTime}ms
                          </td>
                          <td className="py-2.5 text-right text-muted-foreground font-mono text-[10px]">
                            {new Date(log.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="pt-4 border-t border-border/50 flex flex-wrap gap-2 items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> Quick Operations
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setApiKeyModalOpen(true)} className="h-8 text-xs font-semibold gap-1.5">
                  <Plus className="h-3.5 w-3.5" /> Create API Key
                </Button>
                <Button variant="secondary" size="sm" asChild className="h-8 text-xs font-semibold">
                  <Link to={ROUTES.API_KEYS}>Manage Keys</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
