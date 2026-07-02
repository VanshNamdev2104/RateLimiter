import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "../constants/queryKeys";
import { analyticsService, GetAnalyticsLogsParams, GetAnalyticsStatsParams } from "../services/analytics.service";
import { useSocket } from "./useSocket";

export function useAnalytics() {
  const queryClient = useQueryClient();
  const { listen, isConnected } = useSocket();

  // Filters State
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [apiKeyId, setApiKeyId] = useState<string>("");
  const [endpoint, setEndpoint] = useState<string>("");
  const [method, setMethod] = useState<string>("");
  const [allowed, setAllowed] = useState<boolean | undefined>(undefined);
  const [timeframe, setTimeframe] = useState<"24h" | "7d" | "30d" | "custom">("24h");
  const [dateRange, setDateRange] = useState<{ start?: string; end?: string }>({});
  
  // Real-time toggle state
  const [liveMode, setLiveMode] = useState(false);
  const [liveEvents, setLiveEvents] = useState<Array<{
    endpoint: string;
    method: string;
    allowed: boolean;
    timestamp: string;
  }>>([]);

  const logsParams: GetAnalyticsLogsParams = {
    page,
    limit,
    ...(apiKeyId && { apiKeyId }),
    ...(endpoint && { endpoint }),
    ...(method && { method }),
    ...(allowed !== undefined && { allowed }),
    ...(dateRange.start && { startDate: dateRange.start }),
    ...(dateRange.end && { endDate: dateRange.end }),
  };

  const statsParams: GetAnalyticsStatsParams = {
    timeframe,
    ...(apiKeyId && { apiKeyId }),
    ...(dateRange.start && { startDate: dateRange.start }),
    ...(dateRange.end && { endDate: dateRange.end }),
  };

  // Queries
  const logsQuery = useQuery({
    queryKey: QUERY_KEYS.ANALYTICS.HISTORY(logsParams),
    queryFn: () => analyticsService.getLogs(logsParams),
    placeholderData: (prev) => prev, // Smooth pagination transition
  });

  const statsQuery = useQuery({
    queryKey: QUERY_KEYS.ANALYTICS.STATS(statsParams),
    queryFn: () => analyticsService.getStats(statsParams),
  });

  // Handle live updates from web sockets
  useEffect(() => {
    if (!liveMode || !isConnected) return;

    // Listen to "analytics_events" channel
    const unsubscribe = listen<{
      endpoint: string;
      method: string;
      allowed: boolean;
      timestamp: string;
    }>("analytics_events", (event) => {
      // 1. Add to live events feed
      setLiveEvents((prev) => [event, ...prev.slice(0, 19)]);
      
      // 2. Refetch the active page data and statistics to update charts
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    });

    return () => {
      unsubscribe();
    };
  }, [liveMode, isConnected, listen, queryClient]);

  const resetFilters = () => {
    setPage(1);
    setApiKeyId("");
    setEndpoint("");
    setMethod("");
    setAllowed(undefined);
    setTimeframe("24h");
    setDateRange({});
  };

  return {
    // Data
    logs: logsQuery.data?.data?.logs || [],
    pagination: logsQuery.data?.data?.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 },
    stats: statsQuery.data?.data || null,
    
    // States
    isLoadingLogs: logsQuery.isLoading,
    isLoadingStats: statsQuery.isLoading,
    isError: logsQuery.isError || statsQuery.isError,
    
    // Filters & Setters
    page,
    setPage,
    limit,
    setLimit,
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
    dateRange,
    setDateRange,
    
    // Live Options
    liveMode,
    setLiveMode,
    liveEvents,
    setLiveEvents,
    clearLiveEvents: () => setLiveEvents([]),
    socketActive: isConnected,
    
    // Actions
    resetFilters,
    refetchAll: () => {
      logsQuery.refetch();
      statsQuery.refetch();
    },
  };
}
