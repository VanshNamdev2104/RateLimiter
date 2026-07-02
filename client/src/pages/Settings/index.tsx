import { useState } from "react";
import { toast } from "sonner";
import {
  Sun,
  Moon,
  Monitor,
  Link2,
  Activity,
  Bell,
  Lock,
  Loader2,
  Info,
  Network,
} from "lucide-react";
import { useThemeStore } from "../../store/theme.store";
import { useSocket } from "../../hooks/useSocket";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Settings() {
  const { theme, setTheme } = useThemeStore();
  const { isConnected, isReconnecting } = useSocket();

  // Local settings placeholders
  const [emailNotify, setEmailNotify] = useState(true);
  const [limitWarn, setLimitWarn] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const backendUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const handleSavePlaceholders = () => {
    setSavingSettings(true);
    setTimeout(() => {
      setSavingSettings(false);
      toast.success("Preferences saved successfully (local simulation).");
    }, 800);
  };

  return (
    <div className="p-6 space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
          Settings Panel
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Configure interface options, notifications, and monitor server configurations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Appearance Configuration Card */}
        <Card className="backdrop-blur-xl bg-card/65 border-border/80 shadow-md">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Appearance Preference</CardTitle>
            <CardDescription>Select the default color theme for the dashboard</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <button
              onClick={() => setTheme("light")}
              className={`flex-1 min-w-[120px] p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                theme === "light"
                  ? "border-primary bg-primary/5 text-primary shadow-sm"
                  : "border-border/60 bg-muted/20 text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              <Sun className="h-6 w-6 text-amber-500" />
              <span className="text-xs font-semibold">Light Mode</span>
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`flex-1 min-w-[120px] p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                theme === "dark"
                  ? "border-primary bg-primary/5 text-primary shadow-sm"
                  : "border-border/60 bg-muted/20 text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              <Moon className="h-6 w-6 text-violet-400" />
              <span className="text-xs font-semibold">Dark Mode</span>
            </button>
            <button
              onClick={() => setTheme("system")}
              className={`flex-1 min-w-[120px] p-4 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                theme === "system"
                  ? "border-primary bg-primary/5 text-primary shadow-sm"
                  : "border-border/60 bg-muted/20 text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              <Monitor className="h-6 w-6 text-muted-foreground" />
              <span className="text-xs font-semibold">System Theme</span>
            </button>
          </CardContent>
        </Card>

        {/* Server & Connection Health Configuration Card */}
        <Card className="backdrop-blur-xl bg-card/65 border-border/80 shadow-md">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Connection Configuration</CardTitle>
            <CardDescription>Network details and connectivity checks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground">API Backend Endpoint</Label>
                <div className="relative">
                  <Link2 className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input value={backendUrl} readOnly className="pl-10 bg-muted/40 text-muted-foreground" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground">Socket Connection Status</Label>
                <div className="h-9.5 flex items-center">
                  {isReconnecting ? (
                    <Badge variant="outline" className="bg-amber-500/5 text-amber-500 border-amber-500/20 text-[10px] uppercase font-bold py-1.5 px-3 tracking-wider flex gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" /> Reconnecting
                    </Badge>
                  ) : isConnected ? (
                    <Badge variant="outline" className="bg-emerald-500/5 text-emerald-500 border-emerald-500/20 text-[10px] uppercase font-bold py-1.5 px-3 tracking-wider flex gap-1.5">
                      <Network className="h-3.5 w-3.5 animate-pulse" /> Connected
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="bg-rose-500/5 text-rose-500 border-rose-500/20 text-[10px] uppercase font-bold py-1.5 px-3 tracking-wider flex gap-1.5">
                      <Activity className="h-3.5 w-3.5" /> Disconnected
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="p-3 bg-muted/30 border border-border/60 rounded-lg text-xs leading-relaxed text-muted-foreground flex gap-2">
              <Info className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Application Connectivity:</strong> All client queries are executed against the VITE_API_URL. The Socket.IO connection facilitates real-time streaming updates of API request logs inside the Analytics board.
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Future-Ready Local Placeholders Card */}
        <Card className="backdrop-blur-xl bg-card/65 border-border/80 shadow-md">
          <CardHeader>
            <CardTitle className="text-base font-semibold">User Preferences</CardTitle>
            <CardDescription>Future-ready notifications settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Bell className="h-3.5 w-3.5 text-primary" /> Email Notifications
                  </span>
                  <p className="text-[10px] text-muted-foreground">Receive weekly aggregate analytics reports via email.</p>
                </div>
                <input
                  type="checkbox"
                  checked={emailNotify}
                  onChange={(e) => setEmailNotify(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary h-4 w-4"
                />
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-rose-500" /> Rate Limit Alerts
                  </span>
                  <p className="text-[10px] text-muted-foreground">Receive critical UI notices when rate limit thresholds exceed 90%.</p>
                </div>
                <input
                  type="checkbox"
                  checked={limitWarn}
                  onChange={(e) => setLimitWarn(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary h-4 w-4"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="pt-2 border-t border-border/30 bg-accent/5 flex justify-end">
            <Button onClick={handleSavePlaceholders} disabled={savingSettings}>
              {savingSettings ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                  Saving
                </>
              ) : (
                "Save Preferences"
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
