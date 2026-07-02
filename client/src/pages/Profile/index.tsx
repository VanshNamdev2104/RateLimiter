import { Mail, User, Shield, Calendar, Info } from "lucide-react";
import { useAuthStore } from "../../store/auth.store";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function Profile() {
  const { user } = useAuthStore();

  const getRoleLabel = (role?: string) => {
    if (role === "admin") return "System Administrator";
    return "Developer (User)";
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString([], {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
          Profile Details
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Review your account identity, roles, and registration metadata.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Identity Details Card */}
        <Card className="md:col-span-2 backdrop-blur-xl bg-card/65 border-border/80 shadow-md">
          <CardHeader>
            <CardTitle className="text-base font-semibold">General Information</CardTitle>
            <CardDescription>Your registered account credentials</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-lg text-xs leading-relaxed text-amber-600 flex gap-2 mb-2">
              <Info className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Notice:</strong> Profile modifications (such as changing your name or resetting your password) are currently unavailable as the backend does not expose these endpoints. Editing is set to read-only.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name" className="text-xs font-semibold text-muted-foreground">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground/60 pointer-events-none" />
                  <Input
                    id="profile-name"
                    value={user?.name || ""}
                    readOnly
                    className="pl-10 bg-muted/30 text-muted-foreground border-border/40 select-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-email" className="text-xs font-semibold text-muted-foreground">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground/60 pointer-events-none" />
                  <Input
                    id="profile-email"
                    value={user?.email || ""}
                    readOnly
                    className="pl-10 bg-muted/30 text-muted-foreground border-border/40 select-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="profile-role" className="text-xs font-semibold text-muted-foreground">Account Role</Label>
                <div className="relative">
                  <Shield className="absolute left-3 top-3 h-4 w-4 text-muted-foreground/60 pointer-events-none" />
                  <Input
                    id="profile-role"
                    value={getRoleLabel(user?.role)}
                    readOnly
                    className="pl-10 bg-muted/30 text-muted-foreground border-border/40"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-date" className="text-xs font-semibold text-muted-foreground">Member Since</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground/60 pointer-events-none" />
                  <Input
                    id="profile-date"
                    value={formatDate(user?.createdAt)}
                    readOnly
                    className="pl-10 bg-muted/30 text-muted-foreground border-border/40"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* User Quick Info Summary Card */}
        <Card className="md:col-span-1 backdrop-blur-xl bg-card/65 border-border/80 shadow-md flex flex-col justify-center items-center p-6">
          <div className="h-20 w-20 rounded-full border-2 border-primary bg-primary/5 flex items-center justify-center text-primary font-bold text-3xl shadow-lg shadow-primary/10 select-none">
            {user?.name?.substring(0, 2).toUpperCase() || "US"}
          </div>
          <h3 className="font-bold text-lg mt-4 text-foreground text-center truncate max-w-full">
            {user?.name}
          </h3>
          <Badge className="mt-1 text-[10px] font-bold tracking-wider bg-primary/10 text-primary hover:bg-primary/20 border border-primary/20">
            {user?.role?.toUpperCase()}
          </Badge>
          <div className="w-full border-t border-border/50 mt-6 pt-4 text-center text-xs text-muted-foreground">
            User ID: <span className="font-mono text-[10px] select-all font-semibold block mt-1">{user?.id}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
