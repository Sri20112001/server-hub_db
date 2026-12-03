import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import {
  Activity,
  AlertTriangle,
  BarChart2,
  BellRing,
  Check,
  Database,
  FolderGit2,
  LayoutGrid,
  Search,
  Server,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useUi } from "../../stores/store";
import { useTheme } from "../../lib/useTheme";
import { DeckMenu } from "../SystemDeck";
import { Brand } from "./Brand";
import { CommandPalette } from "./CommandPalette";

/* ---------- app shell ---------- */

export function AppShell({ online: _online }: { online: boolean }) {
  const nav = useNavigate();
  const loc = useLocation();
  const { theme, setTheme } = useTheme();
  const { toasts, dismissToast, paletteOpen, setPaletteOpen } = useUi();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(!paletteOpen);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [paletteOpen, setPaletteOpen]);

  const onDock = (path: string) => {
    if (loc.pathname !== path) nav(path);
  };

  const dockBtn = (active: boolean) =>
    `relative px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full flex flex-col items-center justify-center gap-0.5 shrink-0 bg-transparent border-0 cursor-pointer hover:bg-paper dark:hover:bg-emboss hover:text-ink dark:hover:text-bone transition-all ${
      active
        ? "text-accent-deep dark:text-ember bg-paper/80 dark:bg-emboss/80"
        : "text-muted dark:text-fog"
    }`;

  const navGroups = [
    [
      { path: "/", label: "Home", title: "Dashboard", icon: LayoutGrid, exact: true },
      { path: "/fleet", label: "Projects", title: "Projects", icon: FolderGit2, exact: false },
      { path: "/servers", label: "Servers", title: "Servers", icon: Server, exact: false },
      { path: "/databases", label: "Databases", title: "Databases", icon: Database, exact: true },
    ],
    [
      { path: "/telemetry", label: "Telemetry", title: "Telemetry", icon: Activity, exact: true },
      { path: "/monitoring", label: "Monitor", title: "Monitoring", icon: BarChart2, exact: true },
      { path: "/alerts", label: "Alerts", title: "Alerts", icon: AlertTriangle, exact: true },
      { path: "/alert-rules", label: "Rules", title: "Alert Rules", icon: BellRing, exact: true },
    ],
    [
      { path: "/settings", label: "Settings", title: "Settings", icon: SlidersHorizontal, exact: true },
    ],
  ];

  return (
    <>
      {/* Unified top bar — frosted backdrop appears on scroll so content never collides with floating controls */}
      <header
        className={`fixed top-0 inset-x-0 z-40 px-3 sm:px-6 py-2.5 sm:py-3 border-b transition-colors duration-200 ${
          scrolled
            ? "bg-paper/85 dark:bg-abyss/85 backdrop-blur-md border-line/80 dark:border-edge/80 shadow-sm"
            : "bg-transparent border-transparent pointer-events-none"
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand */}
          <div className="pointer-events-auto flex items-center shrink-0">
            <Brand />
          </div>

          {/* Search Action */}
          <div className="pointer-events-auto flex-1 flex justify-center max-w-2xl min-w-0 mx-2">
            <button
              className="bg-white dark:bg-panel border border-line dark:border-edge rounded-full shadow-chrome flex items-center justify-center sm:justify-between gap-2 h-9 sm:h-[42px] px-2.5 sm:px-4 w-9 sm:w-auto max-w-full text-muted dark:text-fog text-[13px] cursor-pointer hover:border-accent dark:hover:border-ember transition-all"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search projects, pages, and actions"
              title="Search (⌘K)"
            >
              <div className="flex items-center justify-center gap-2 min-w-0">
                <Search size={15} className="shrink-0" />
                <span className="truncate hidden sm:inline">Search projects, actions…</span>
              </div>

              <span className="hidden md:flex items-center justify-center font-mono text-[11px] bg-paper dark:bg-abyss border border-line dark:border-edge rounded-md px-2 py-0.5 text-muted dark:text-fog shrink-0 ml-2">
                ⌘ K
              </span>
            </button>
          </div>

          {/* Account & theme */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
            <DeckMenu theme={theme} setTheme={setTheme} />
          </div>
        </div>
      </header>

      <Outlet />

      <nav
        className="bg-white/95 dark:bg-panel/95 backdrop-blur-md border border-line dark:border-edge rounded-full shadow-chrome fixed bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-0.5 sm:gap-1 px-2 sm:px-3 py-1.5 max-w-[calc(100vw-1rem)] overflow-x-auto [padding-bottom:calc(0.375rem+env(safe-area-inset-bottom,0px))] sm:[padding-bottom:calc(0.375rem+env(safe-area-inset-bottom,0px))] scrollbar-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        aria-label="Primary"
      >
        {navGroups.map((group, gi) => (
          <div key={gi} className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            {gi > 0 && (
              <span
                className="w-px h-5 bg-line dark:bg-edge mx-0.5 sm:mx-1 shrink-0"
                aria-hidden="true"
              />
            )}
            {group.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? loc.pathname === item.path
                : loc.pathname.startsWith(item.path);
              return (
                <button
                  key={item.path}
                  className={dockBtn(active)}
                  title={item.title}
                  aria-label={item.title}
                  onClick={() => onDock(item.path)}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[10px] leading-none font-medium whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}

      <div className="fixed bottom-20 sm:bottom-6 right-3 sm:right-6 z-[80] flex flex-col gap-2 max-w-[min(360px,calc(100vw-1.5rem))]">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-xl px-4 py-2.5 text-[13px] flex gap-2.5 items-center shadow-chrome ${
              t.bad
                ? "bg-red-900 dark:bg-red-900 text-white dark:text-red-100"
                : "bg-ink dark:bg-bone text-paper dark:text-ink"
            }`}
          >
            {t.bad ? <X size={14} /> : <Check size={14} />}
            <span>{t.text}</span>
            <button
              onClick={() => dismissToast(t.id)}
              className="bg-transparent border-0 text-inherit cursor-pointer"
              aria-label="Dismiss"
            >
              <X size={13} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
