import { useEffect, useState } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Offline() {
  const [checking, setChecking] = useState(false);

  const checkConnection = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      if (navigator.onLine) {
        window.location.reload();
      }
    }, 1000);
  };

  useEffect(() => {
    const handleOnline = () => {
      window.location.reload();
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center space-y-5 max-w-sm mx-auto">
        <div className="h-16 w-16 rounded-full bg-muted text-muted-foreground flex items-center justify-center border border-border/80 mb-4 mx-auto animate-pulse">
          <WifiOff className="h-8 w-8" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Offline Mode</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          You are currently offline. Please check your network connection or try reloading.
        </p>
        <div className="pt-4">
          <Button onClick={checkConnection} disabled={checking} className="inline-flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${checking ? "animate-spin" : ""}`} />
            Check Connection
          </Button>
        </div>
      </div>
    </div>
  );
}
