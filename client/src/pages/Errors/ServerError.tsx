import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ServerErrorProps {
  title?: string;
  description?: string;
  onReset?: () => void;
}

export default function ServerError({
  title = "Internal Server Error",
  description = "An unexpected error occurred while executing the request. We have logged this issue and our team is investigating.",
  onReset,
}: ServerErrorProps) {
  const handleReload = () => {
    if (onReset) {
      onReset();
    } else {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center space-y-5 max-w-md mx-auto">
        <div className="h-16 w-16 rounded-full bg-destructive/10 text-destructive flex items-center justify-center border border-destructive/20 mb-4 mx-auto animate-pulse">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">500</h1>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {description}
        </p>
        <div className="pt-4">
          <Button onClick={handleReload} className="inline-flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Reload Application
          </Button>
        </div>
      </div>
    </div>
  );
}
