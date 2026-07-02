import { ReactNode } from "react";
import { HelpCircle } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: ReactNode;
  compact?: boolean;
}

export default function EmptyState({
  title,
  description,
  icon,
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-6 ${compact ? "max-w-xs mx-auto" : "py-16 max-w-md mx-auto"}`}>
      <div className={`rounded-full bg-accent/40 text-muted-foreground flex items-center justify-center border border-border/40 ${compact ? "h-10 w-10 mb-3" : "h-14 w-14 mb-5"}`}>
        {icon || <HelpCircle className={compact ? "h-5 w-5" : "h-7 w-7"} />}
      </div>
      
      <h3 className={`font-semibold text-foreground tracking-tight ${compact ? "text-sm" : "text-lg"}`}>
        {title}
      </h3>
      
      <p className={`text-muted-foreground mt-1.5 ${compact ? "text-xs leading-relaxed" : "text-sm leading-relaxed mb-6"}`}>
        {description}
      </p>

      {!compact && action && <div className="mt-2">{action}</div>}
      {compact && action && <div className="mt-3">{action}</div>}
    </div>
  );
}
