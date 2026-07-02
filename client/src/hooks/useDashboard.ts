import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "../constants/queryKeys";
import { dashboardService } from "../services/dashboard.service";

export function useDashboard() {
  const [timeframe, setTimeframe] = useState<"24h" | "7d" | "30d">("24h");
  const [activityLimit] = useState<number>(10);

  const overviewQuery = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD.OVERVIEW,
    queryFn: () => dashboardService.getOverview(),
    select: (res) => res.data,
  });

  const topEndpointsQuery = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD.TOP_ENDPOINTS(timeframe),
    queryFn: () => dashboardService.getTopEndpoints(timeframe),
    select: (res) => res.data,
  });

  const trendsQuery = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD.TRENDS(timeframe),
    queryFn: () => dashboardService.getRequestsOverTime(timeframe),
    select: (res) => res.data,
  });

  const recentActivityQuery = useQuery({
    queryKey: QUERY_KEYS.DASHBOARD.RECENT(activityLimit),
    queryFn: () => dashboardService.getRecentActivity(activityLimit),
    select: (res) => res.data,
  });

  const isLoading =
    overviewQuery.isLoading ||
    topEndpointsQuery.isLoading ||
    trendsQuery.isLoading ||
    recentActivityQuery.isLoading;

  const isError =
    overviewQuery.isError ||
    topEndpointsQuery.isError ||
    trendsQuery.isError ||
    recentActivityQuery.isError;

  const refetchAll = () => {
    overviewQuery.refetch();
    topEndpointsQuery.refetch();
    trendsQuery.refetch();
    recentActivityQuery.refetch();
  };

  return {
    timeframe,
    setTimeframe,
    overview: overviewQuery.data,
    topEndpoints: topEndpointsQuery.data,
    trends: trendsQuery.data,
    recentActivity: recentActivityQuery.data,
    isLoading,
    isError,
    refetchAll,
  };
}
