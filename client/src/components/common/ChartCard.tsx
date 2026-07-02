import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "./EmptyState";

interface ChartCardProps {
  title: string;
  description?: string;
  loading?: boolean;
  isEmpty?: boolean;
  emptyMessage?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export default function ChartCard({
  title,
  description,
  loading = false,
  isEmpty = false,
  emptyMessage = "No data available for this timeframe",
  headerActions,
  children,
}: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <Card className="backdrop-blur-xl bg-card/65 border-border/80 shadow-md">
        <CardHeader className="flex flex-row items-center justify-between pb-4 space-y-0">
          <div className="space-y-1.5 flex-1 pr-4">
            <CardTitle className="text-base font-semibold tracking-tight">{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          {headerActions && <div className="flex-shrink-0">{headerActions}</div>}
        </CardHeader>
        <CardContent className="h-[300px] flex flex-col justify-center relative">
          {loading ? (
            <div className="w-full h-full flex flex-col justify-between py-2">
              <div className="flex gap-2 items-end justify-between h-[200px] px-4">
                <Skeleton className="w-[10%] h-[40%]" />
                <Skeleton className="w-[10%] h-[70%]" />
                <Skeleton className="w-[10%] h-[50%]" />
                <Skeleton className="w-[10%] h-[90%]" />
                <Skeleton className="w-[10%] h-[30%]" />
                <Skeleton className="w-[10%] h-[60%]" />
                <Skeleton className="w-[10%] h-[80%]" />
              </div>
              <div className="flex justify-between px-2 pt-4">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ) : isEmpty ? (
            <div className="w-full h-full flex items-center justify-center">
              <EmptyState title="No metrics found" description={emptyMessage} compact />
            </div>
          ) : (
            <div className="w-full h-full relative">{children}</div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
