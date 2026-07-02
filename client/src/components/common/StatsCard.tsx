import { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatsCardProps {
  title: string;
  value?: string | number;
  description?: string;
  icon?: ReactNode;
  loading?: boolean;
  trend?: {
    value: number; // percentage change, e.g. 12.5 or -3.2
    label?: string; // e.g. "from yesterday"
  };
}

export default function StatsCard({
  title,
  value,
  description,
  icon,
  loading = false,
  trend,
}: StatsCardProps) {
  if (loading) {
    return (
      <Card className="overflow-hidden backdrop-blur-xl bg-card/65 border-border/80 shadow-md">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-3.5 w-48" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const isPositive = trend ? trend.value >= 0 : true;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden backdrop-blur-xl bg-card/65 border-border/80 hover:border-border transition-all duration-300 shadow-md hover:shadow-lg relative group">
        {/* Glow effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted-foreground tracking-wider uppercase">
              {title}
            </span>
            {icon && (
              <div className="h-8 w-8 rounded-lg bg-accent/50 text-muted-foreground flex items-center justify-center border border-border/40 group-hover:border-border/80 group-hover:text-foreground transition-colors duration-300">
                {icon}
              </div>
            )}
          </div>

          <div className="mt-4 space-y-1">
            <h3 className="text-2xl font-bold tracking-tight text-foreground">
              {value}
            </h3>
            
            <div className="flex items-center gap-1.5 flex-wrap">
              {trend && (
                <span
                  className={`inline-flex items-center text-xs font-semibold px-1.5 py-0.5 rounded ${
                    isPositive
                      ? "text-emerald-500 bg-emerald-500/10 border border-emerald-500/20"
                      : "text-rose-500 bg-rose-500/10 border border-rose-500/20"
                  }`}
                >
                  {isPositive ? (
                    <ArrowUpRight className="h-3 w-3 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 mr-0.5" />
                  )}
                  {Math.abs(trend.value)}%
                </span>
              )}
              {description && (
                <span className="text-xs text-muted-foreground">
                  {trend?.label ? `${trend.label} ` : ""}
                  {description}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
