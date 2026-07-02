import { useState } from "react";
import {
  Activity,
  RefreshCw,
  Download,
  Wifi,
  WifiOff,
  Search,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useAnalytics } from "../../hooks/useAnalytics";
import { useApiKeys } from "../../hooks/useApiKeys";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import StatsCard from "../../components/common/StatsCard";
import ChartCard from "../../components/common/ChartCard";
import DataTable, { ColumnDef } from "../../components/common/DataTable";
import ErrorState from "../../components/common/ErrorState";
import { RequestLog } from "../../types";

export default function Analytics() {
  const {
    logs,
    pagination,
    stats,
    isLoadingLogs,
    isLoadingStats,
    isError,
    page,
    setPage,
    limit,
    apiKeyId,
    setApiKeyId,
    endpoint,
    setEndpoint,
    method,
    setMethod,
    allowed,
    setAllowed,
    timeframe,
    setTimeframe,
    liveMode,
    setLiveMode,
    liveEvents,
    resetFilters,
    refetchAll,
  } = useAnalytics();

  const { apiKeys } = useApiKeys();
  const [showFilters, setShowFilters] = useState(true);

  // CSV Exporter
  const handleExportCSV = () => {
    if (logs.length === 0) return;
    
    const headers = ["ID", "API Key ID", "Method", "Endpoint", "Status Code", "Allowed", "Latency (ms)", "User Agent", "Timestamp"];
    const rows = logs.map((log) => [
      log.id,
      log.apiKeyId,
      log.method,
      log.endpoint,
      log.statusCode,
      log.allowed,
      log.responseTime,
      `"${log.userAgent || ""}"`,
      new Date(log.createdAt).toISOString(),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `analytics_logs_page_${page}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON Exporter
  const handleExportJSON = () => {
    if (logs.length === 0) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(logs, null, 2)
    )}`;
    const link = document.createElement("a");
    link.setAttribute("href", jsonString);
    link.setAttribute("download", `analytics_logs_page_${page}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Define Columns for the Paginated logs
  const columns: ColumnDef<RequestLog>[] = [
    {
      id: "key",
      header: "API Key",
      cell: (log) => {
        const associatedKey = apiKeys.find((k) => k.id === log.apiKeyId);
        return (
          <span className="font-semibold text-foreground" title={log.apiKeyId}>
            {associatedKey ? associatedKey.name : log.apiKeyId.substring(0, 8)}
          </span>
        );
      },
    },
    {
      id: "method",
      header: "Method",
      cell: (log) => (
        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-muted font-bold text-foreground">
          {log.method}
        </span>
      ),
    },
    {
      id: "endpoint",
      header: "Endpoint",
      cell: (log) => (
        <span className="font-mono text-xs text-foreground tracking-tight break-all max-w-[200px] inline-block">
          {log.endpoint}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (log) => (
        <Badge
          variant={log.allowed ? "outline" : "destructive"}
          className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase tracking-wider ${
            log.allowed
              ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/5"
              : "text-rose-500 border-rose-500/20 bg-rose-500/5"
          }`}
        >
          {log.statusCode}
        </Badge>
      ),
    },
    {
      id: "latency",
      header: "Latency",
      cell: (log) => <span className="font-mono text-muted-foreground">{log.responseTime}ms</span>,
    },
    {
      id: "useragent",
      header: "User Agent",
      cell: (log) => (
        <span className="text-muted-foreground text-xs truncate max-w-[150px] inline-block" title={log.userAgent}>
          {log.userAgent || "Unknown"}
        </span>
      ),
    },
    {
      id: "timestamp",
      header: "Timestamp",
      cell: (log) => (
        <span className="text-muted-foreground font-mono text-[11px]">
          {new Date(log.createdAt).toLocaleString()}
        </span>
      ),
    },
  ];

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
        <ErrorState onRetry={refetchAll} />
      </div>
    );
  }

  // Calculate stats KPIs
  const totalStatsRequests = stats?.totalRequests || 0;
  const statsAllowed = stats?.allowedRequests || 0;
  const statsBlocked = stats?.blockedRequests || 0;
  const statsSuccessRate = totalStatsRequests > 0 ? Math.round((statsAllowed / totalStatsRequests) * 1000) / 10 : 100;
  const statsAvgLatency = stats?.averageResponseTime || 0;

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Top Title bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
            Analytics
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Deep dive into request histories, traffic rates, and latency trends.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Socket.IO Live Toggle */}
          <Button
            variant={liveMode ? "default" : "outline"}
            size="sm"
            onClick={() => setLiveMode(!liveMode)}
            className={`gap-1.5 h-9 font-semibold text-xs transition-all ${
              liveMode
                ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/25 border-emerald-500/25"
                : ""
            }`}
          >
            {liveMode ? (
              <>
                <Wifi className="h-4 w-4 animate-pulse text-white" />
                Live: On
              </>
            ) : (
              <>
                <WifiOff className="h-4 w-4 text-muted-foreground" />
                Live: Off
              </>
            )}
          </Button>

          <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="gap-1.5 h-9 font-semibold text-xs text-muted-foreground">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </Button>

          <Button variant="outline" size="icon" onClick={refetchAll} className="h-9 w-9 flex-shrink-0" disabled={isLoadingLogs || isLoadingStats}>
            <RefreshCw className={`h-4 w-4 text-muted-foreground ${isLoadingLogs || isLoadingStats ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      {/* Live Mode Activity Banner */}
      {liveMode && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between gap-3 text-xs text-emerald-500 font-semibold animate-pulse">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Streaming live traffic. Log table updates automatically as requests hit the limiter.</span>
          </div>
          {liveEvents.length > 0 && (
            <div className="font-mono text-[10px]">
              Last Event: {liveEvents[0].method} {liveEvents[0].endpoint} ({liveEvents[0].allowed ? "Allowed" : "Blocked"})
            </div>
          )}
        </div>
      )}

      {/* Filters Form */}
      {showFilters && (
        <Card className="backdrop-blur-xl bg-card/65 border-border/80 p-5 shadow-sm space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {/* Search Path */}
            <div className="space-y-1.5">
              <Label htmlFor="search-endpoint" className="text-xs font-semibold text-muted-foreground">Path Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  id="search-endpoint"
                  placeholder="/api/v1/..."
                  value={endpoint}
                  onChange={(e) => {
                    setEndpoint(e.target.value);
                    setPage(1);
                  }}
                  className="pl-9 h-9 text-xs"
                />
              </div>
            </div>

            {/* API Key selector */}
            <div className="space-y-1.5">
              <Label htmlFor="filter-apikey" className="text-xs font-semibold text-muted-foreground">API Key</Label>
              <Select
                value={apiKeyId}
                onValueChange={(val) => {
                  setApiKeyId(val === "all" ? "" : val);
                  setPage(1);
                }}
              >
                <SelectTrigger id="filter-apikey" className="h-9 text-xs">
                  <SelectValue placeholder="All Keys" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Keys</SelectItem>
                  {apiKeys.map((key) => (
                    <SelectItem key={key.id} value={key.id}>
                      {key.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* HTTP Method selector */}
            <div className="space-y-1.5">
              <Label htmlFor="filter-method" className="text-xs font-semibold text-muted-foreground">HTTP Method</Label>
              <Select
                value={method}
                onValueChange={(val) => {
                  setMethod(val === "all" ? "" : val);
                  setPage(1);
                }}
              >
                <SelectTrigger id="filter-method" className="h-9 text-xs">
                  <SelectValue placeholder="All Methods" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Methods</SelectItem>
                  <SelectItem value="GET">GET</SelectItem>
                  <SelectItem value="POST">POST</SelectItem>
                  <SelectItem value="PUT">PUT</SelectItem>
                  <SelectItem value="DELETE">DELETE</SelectItem>
                  <SelectItem value="PATCH">PATCH</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Allowed/Blocked selector */}
            <div className="space-y-1.5">
              <Label htmlFor="filter-status" className="text-xs font-semibold text-muted-foreground">Limiter Status</Label>
              <Select
                value={allowed === undefined ? "all" : allowed ? "true" : "false"}
                onValueChange={(val) => {
                  setAllowed(val === "all" ? undefined : val === "true");
                  setPage(1);
                }}
              >
                <SelectTrigger id="filter-status" className="h-9 text-xs">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="true">Allowed Only</SelectItem>
                  <SelectItem value="false">Rate Limited Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Timeframe selector (for charts) */}
            <div className="space-y-1.5">
              <Label htmlFor="filter-timeframe" className="text-xs font-semibold text-muted-foreground">Analytics Window</Label>
              <Select
                value={timeframe}
                onValueChange={(val: "24h" | "7d" | "30d") => setTimeframe(val)}
              >
                <SelectTrigger id="filter-timeframe" className="h-9 text-xs">
                  <SelectValue placeholder="24 Hours" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">Last 24 Hours</SelectItem>
                  <SelectItem value="7d">Last 7 Days</SelectItem>
                  <SelectItem value="30d">Last 30 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="xs" onClick={resetFilters} className="gap-1.5 h-8 font-semibold text-xs text-muted-foreground">
              <RotateCcw className="h-3 w-3" /> Reset Filters
            </Button>
          </div>
        </Card>
      )}

      {/* Aggregate stats dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard
          title="Window Volume"
          value={totalStatsRequests.toLocaleString()}
          icon={<Activity className="h-4 w-4" />}
          loading={isLoadingStats}
          description="total hits in window"
        />
        <StatsCard
          title="Allowed ratio"
          value={`${statsSuccessRate}%`}
          icon={<Badge variant="outline" className="text-emerald-500 border-emerald-500/20 bg-emerald-500/5 text-[9px] font-bold py-0 leading-none">Accept</Badge>}
          loading={isLoadingStats}
          description={`${statsAllowed.toLocaleString()} hits allowed`}
        />
        <StatsCard
          title="Blocked ratio"
          value={`${Math.round((100 - statsSuccessRate) * 10) / 10}%`}
          icon={<Badge variant="destructive" className="text-rose-500 border-rose-500/20 bg-rose-500/5 text-[9px] font-bold py-0 leading-none">Limit</Badge>}
          loading={isLoadingStats}
          description={`${statsBlocked.toLocaleString()} hits blocked`}
        />
        <StatsCard
          title="Average Latency"
          value={`${statsAvgLatency}ms`}
          icon={<Badge variant="outline" className="text-violet-500 border-violet-500/20 bg-violet-500/5 text-[9px] font-bold py-0 leading-none">Delay</Badge>}
          loading={isLoadingStats}
          description="backend process time"
        />
      </div>

      {/* Aggregate stats timeline graph */}
      <div className="grid grid-cols-1 gap-6">
        <ChartCard
          title="Traffic Volumetrics"
          description="Aggregate allowed vs rate-limited request trends over selected window"
          loading={isLoadingStats}
          isEmpty={!stats?.usageOverTime || stats.usageOverTime.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats?.usageOverTime || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAllowedStats" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.627 0.194 149.251)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="oklch(0.627 0.194 149.251)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorBlockedStats" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.637 0.237 25.331)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="oklch(0.637 0.237 25.331)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" vertical={false} />
              <XAxis
                dataKey="date"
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
              />
              <Area
                type="monotone"
                dataKey="allowedRequests"
                name="Allowed"
                stroke="oklch(0.627 0.194 149.251)"
                fillOpacity={1}
                fill="url(#colorAllowedStats)"
              />
              <Area
                type="monotone"
                dataKey="blockedRequests"
                name="Blocked"
                stroke="oklch(0.637 0.237 25.331)"
                fillOpacity={1}
                fill="url(#colorBlockedStats)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Main Datatable logs listings */}
      <Card className="backdrop-blur-xl bg-card/65 border-border/80 shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-4 space-y-0 flex-wrap gap-4">
          <div className="space-y-1">
            <CardTitle className="text-lg font-bold tracking-tight">Request logs</CardTitle>
            <CardDescription className="text-xs">
              Showing detailed log entries for matched filters
            </CardDescription>
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              disabled={logs.length === 0 || isLoadingLogs}
              className="gap-1.5 h-8 font-semibold text-xs"
            >
              <Download className="h-3.5 w-3.5" /> CSV Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportJSON}
              disabled={logs.length === 0 || isLoadingLogs}
              className="gap-1.5 h-8 font-semibold text-xs"
            >
              <Download className="h-3.5 w-3.5" /> JSON Export
            </Button>
          </div>
        </CardHeader>

        <CardContent className="px-5 pb-5">
          <DataTable
            data={logs}
            columns={columns}
            loading={isLoadingLogs}
            page={page}
            limit={limit}
            total={pagination.total}
            onPageChange={setPage}
            emptyTitle="No traffic records"
            emptyDescription="There are no API requests matching your selected search criteria."
          />
        </CardContent>
      </Card>
    </div>
  );
}
