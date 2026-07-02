// layouts/DashboardLayout.tsx
import { useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LayoutDashboard,
  BarChart3,
  Key,
  User,
  Settings,
  LogOut,
  Sun,
  Moon,
  Monitor,
  Activity,
  UserCheck,
  Menu,
  Bell,
  Search,
} from "lucide-react";
import { useAuthStore } from "../store/auth.store";
import { useUiStore } from "../store/ui.store";
import { useThemeStore } from "../store/theme.store";
import { authService } from "../services/auth.service";
import { ROUTES } from "../constants/routes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Sidebar,
  SidebarBody,
  SidebarLink,
} from "../components/common/Sidebar";
import { cn } from "@/lib/utils";

// ─── TYPES ─────────────────────────────────────────────────────────────────────

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

// ─── CONSTANTS ────────────────────────────────────────────────────────────────

const navigation: NavigationItem[] = [
  { name: "Dashboard", href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { name: "Analytics", href: ROUTES.ANALYTICS, icon: BarChart3, badge: 3 },
  { name: "API Keys", href: ROUTES.API_KEYS, icon: Key },
  { name: "Profile", href: ROUTES.PROFILE, icon: User },
  { name: "Settings", href: ROUTES.SETTINGS, icon: Settings },
];

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

// Breadcrumb Component
const Breadcrumbs = ({ items }: { items: string[] }) => {
  return (
    <nav className="flex items-center gap-1.5 text-sm font-medium" aria-label="Breadcrumb">
      <span className="text-muted-foreground whitespace-nowrap">TokenBucket</span>
      <span className="text-muted-foreground/50">/</span>
      {items.map((item, idx) => (
        <div key={item} className="flex items-center gap-1.5">
          {idx > 0 && <span className="text-muted-foreground/50">/</span>}
          <span
            className={cn(
              "truncate max-w-[120px]",
              idx === items.length - 1 ? "text-foreground font-semibold" : "text-muted-foreground"
            )}
            aria-current={idx === items.length - 1 ? "page" : undefined}
          >
            {item}
          </span>
        </div>
      ))}
    </nav>
  );
};

// Theme Toggle Component
const ThemeToggle = () => {
  const { theme, setTheme } = useThemeStore();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9 relative">
          {theme === "light" && <Sun className="h-4 w-4 text-amber-500" />}
          {theme === "dark" && <Moon className="h-4 w-4 text-violet-400" />}
          {theme === "system" && <Monitor className="h-4 w-4 text-muted-foreground" />}
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Theme Preference</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setTheme("light")} className="flex items-center gap-2 cursor-pointer">
          <Sun className="h-4 w-4 text-amber-500" /> Light Mode
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")} className="flex items-center gap-2 cursor-pointer">
          <Moon className="h-4 w-4 text-violet-400" /> Dark Mode
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")} className="flex items-center gap-2 cursor-pointer">
          <Monitor className="h-4 w-4 text-muted-foreground" /> System Preference
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// User Menu Component
const UserMenu = ({ user, onLogout }: { user: any; onLogout: () => void }) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-9 w-9 rounded-full border border-border p-0 hover:bg-muted/50">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/10 text-primary text-xs uppercase font-semibold">
              {user?.name?.substring(0, 2) || "US"}
            </AvatarFallback>
          </Avatar>
          <span className="sr-only">User menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-semibold leading-none text-foreground truncate">
              {user?.name || "User"}
            </p>
            <p className="text-xs leading-none text-muted-foreground truncate">
              {user?.email || "user@example.com"}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={ROUTES.PROFILE} className="flex items-center gap-2 cursor-pointer w-full">
            <UserCheck className="h-4 w-4" /> Profile Details
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={ROUTES.SETTINGS} className="flex items-center gap-2 cursor-pointer w-full">
            <Settings className="h-4 w-4" /> Settings Panel
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="flex items-center gap-2 text-destructive cursor-pointer">
          <LogOut className="h-4 w-4" /> Log Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────

export default function DashboardLayout() {
  const { user, logoutStore } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useUiStore();
  const { initializeTheme } = useThemeStore();
  const location = useLocation();
  const navigate = useNavigate();

  // ─── EFFECTS ────────────────────────────────────────────────────────────────

  useEffect(() => {
    initializeTheme();
  }, [initializeTheme]);

  // ─── HANDLERS ───────────────────────────────────────────────────────────────

  const handleLogout = async () => {
    const logoutPromise = authService.logout();
    toast.promise(logoutPromise, {
      loading: "Logging out...",
      success: () => {
        logoutStore();
        navigate(ROUTES.LANDING);
        return "Logged out successfully.";
      },
      error: () => {
        logoutStore();
        navigate(ROUTES.LANDING);
        return "Logged out with session cleanup.";
      },
    });
  };

  const getBreadcrumbs = (): string[] => {
    const path = location.pathname;
    if (path === ROUTES.DASHBOARD) return ["Overview"];
    const activeItem = navigation.find((item) => item.href === path);
    return activeItem ? [activeItem.name] : ["Page"];
  };

  // ─── RENDER ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} animate={true}>
        <SidebarBody className="justify-between gap-10 dark:bg-neutral-950 dark:border-r dark:border-border/30 bg-neutral-50 border-r border-border/80">
          {/* Logo Section */}
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            <div className="flex items-center gap-2 px-2 py-3 border-b border-border/10 mb-4">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center flex-shrink-0 shadow-md">
                <Activity className="h-4 w-4 text-primary-foreground" />
              </div>
              <span
                className={cn(
                  "font-bold tracking-tight text-sm text-foreground whitespace-nowrap transition-opacity duration-200",
                  !sidebarOpen && "opacity-0 md:opacity-100"
                )}
              >
                RateLimiter
              </span>
            </div>

            {/* Navigation */}
            <div className="mt-4 flex flex-col gap-1">
              {navigation.map((item) => {
                const isActive =
                  item.href === ROUTES.DASHBOARD
                    ? location.pathname === ROUTES.DASHBOARD
                    : location.pathname.startsWith(item.href);

                return (
                  <SidebarLink
                    key={item.name}
                    active={isActive}
                    link={{
                      href: item.href,
                      label: item.name,
                      icon: (
                        <div className="relative">
                          <item.icon className="h-5 w-5" />
                          {item.badge && item.badge > 0 && (
                            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[8px] font-bold text-destructive-foreground flex items-center justify-center">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      ),
                      onClick: () => navigate(item.href),
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-1 border-t border-border/10 pt-4">
            <SidebarLink
              link={{
                href: ROUTES.PROFILE,
                label: user?.name || "Profile",
                icon: (
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-bold uppercase leading-none flex items-center justify-center">
                      {user?.name?.substring(0, 2) || "US"}
                    </AvatarFallback>
                  </Avatar>
                ),
                onClick: () => navigate(ROUTES.PROFILE),
              }}
            />
            <SidebarLink
              link={{
                href: "#",
                label: "Log Out",
                icon: <LogOut className="h-5 w-5 text-rose-500" />,
                onClick: handleLogout,
              }}
            />
          </div>
        </SidebarBody>
      </Sidebar>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-background">
        {/* Header */}
        <header className="h-16 border-b border-border/80 bg-card/45 backdrop-blur-xl flex items-center justify-between px-4 md:px-6 sticky top-0 z-10 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden h-9 w-9"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle sidebar</span>
            </Button>

            <Breadcrumbs items={getBreadcrumbs()} />
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Status Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Connected
            </div>

            {/* Quick Actions */}
            <Button variant="ghost" size="icon" className="h-9 w-9 hidden md:flex">
              <Search className="h-4 w-4 text-muted-foreground" />
              <span className="sr-only">Search</span>
            </Button>

            <Button variant="ghost" size="icon" className="h-9 w-9 hidden md:flex relative">
              <Bell className="h-4 w-4 text-muted-foreground" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
              <span className="sr-only">Notifications</span>
            </Button>

            <ThemeToggle />
            <UserMenu user={user} onLogout={handleLogout} />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-muted/10 dark:bg-transparent p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}