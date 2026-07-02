// components/common/Sidebar.tsx (Updated with proper types)
/* eslint-disable react-refresh/only-export-components */
import React, { useState, createContext, useContext, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── TYPES ─────────────────────────────────────────────────────────────────────

interface SidebarLinkType {
  href: string;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
}

interface SidebarContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
  animate: boolean;
}

interface SidebarProviderProps {
  children: ReactNode;
  open?: boolean;
  setOpen?: (open: boolean) => void;
  animate?: boolean;
}

interface SidebarProps {
  children: ReactNode;
  open?: boolean;
  setOpen?: (open: boolean) => void;
  animate?: boolean;
}

interface SidebarBodyProps {
  children: ReactNode;
  className?: string;
}

interface DesktopSidebarProps {
  children: ReactNode;
  className?: string;
}

interface MobileSidebarProps {
  children: ReactNode;
  className?: string;
}

interface SidebarLinkProps {
  link: SidebarLinkType;
  className?: string;
  active?: boolean;
}

// ─── CONTEXT ──────────────────────────────────────────────────────────────────

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const useSidebar = (): SidebarContextType => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used inside SidebarProvider");
  }
  return context;
};

// ─── PROVIDER ─────────────────────────────────────────────────────────────────

export const SidebarProvider: React.FC<SidebarProviderProps> = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}) => {
  const [openState, setOpenState] = useState<boolean>(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────

export const Sidebar: React.FC<SidebarProps> = ({
  children,
  open,
  setOpen,
  animate,
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

// ─── SIDEBAR BODY ─────────────────────────────────────────────────────────────

export const SidebarBody: React.FC<SidebarBodyProps> = (props) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...props} />
    </>
  );
};

// ─── DESKTOP SIDEBAR ─────────────────────────────────────────────────────────

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  className,
  children,
  ...props
}) => {
  const { open, setOpen, animate } = useSidebar();

  return (
    <motion.div
      className={cn(
        "h-full px-4 py-4 hidden md:flex md:flex-col bg-neutral-100 dark:bg-neutral-800 flex-shrink-0",
        className
      )}
      animate={{
        width: animate ? (open ? "280px" : "72px") : "280px",
      }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// ─── MOBILE SIDEBAR ──────────────────────────────────────────────────────────

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  className,
  children,
  ...props
}) => {
  const { open, setOpen } = useSidebar();

  return (
    <div
      className="h-10 px-4 py-4 flex md:hidden items-center justify-between bg-neutral-100 dark:bg-neutral-800 w-full"
      {...props}
    >
      <div className="flex justify-end w-full">
        <Menu
          className="cursor-pointer text-neutral-800 dark:text-neutral-200"
          onClick={() => setOpen(!open)}
        />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className={cn(
              "fixed inset-0 w-full h-full bg-white dark:bg-neutral-900 p-10 z-50 flex flex-col justify-between",
              className
            )}
          >
            <div
              className="absolute right-6 top-6 cursor-pointer"
              onClick={() => setOpen(false)}
            >
              <X className="text-neutral-800 dark:text-neutral-200" />
            </div>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── SIDEBAR LINK ─────────────────────────────────────────────────────────────

export const SidebarLink: React.FC<SidebarLinkProps> = ({
  link,
  className,
  active = false,
}) => {
  const { open, animate } = useSidebar();

  return (
    <a
      href={link.href}
      onClick={(e) => {
        if (link.onClick) {
          e.preventDefault();
          link.onClick();
        }
      }}
      className={cn(
        "flex items-center gap-3 py-2.5 px-3 rounded-lg transition-all duration-200 group/sidebar",
        active
          ? "bg-gradient-to-r from-primary/20 to-primary/10 border border-primary/20 text-foreground"
          : "hover:bg-muted/50 text-muted-foreground hover:text-foreground",
        className
      )}
    >
      <span
        className={cn(
          "flex-shrink-0 transition-colors",
          active && "text-primary"
        )}
      >
        {link.icon}
      </span>

      <motion.span
        animate={{
          display: animate ? (open ? "inline-block" : "none") : "inline-block",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        transition={{ duration: 0.15 }}
        className={cn(
          "text-sm transition-all whitespace-nowrap",
          active ? "font-semibold" : "font-medium"
        )}
      >
        {link.label}
      </motion.span>
    </a>
  );
};