export interface Dashboardoverview {
    totalRequests: number;
    allowedRequests: number;
    blockedRequests: number;
    activeApiKey: number;
    topApiKeys: {
        apiKey: string;
        requests: number;
    }[];
}

export interface DashboardTimeframeQuery {
    timeframe: "24h" | "7d" | "30d" | "custom";
    startDate?: Date;
    endDate?: Date;
}

export interface TopEndpointItem {
    endpoint: string;
    requests: number;
    allowedRequests: number;
    blockedRequests: number;
}

export interface RequestOverTimeItem {
    date: string;
    totalRequests: number;
    allowedRequests: number;
    blockedRequests: number;
}

export interface RecentActivityItem {
    id: string;
    apiKeyName: string;
    endpoint: string;
    method: string;
    allowed: boolean;
    statusCode: number;
    responseTime: number;
    createdAt: Date;
}