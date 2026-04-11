import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  Brain,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Radio,
  User,
  UtensilsCrossed,
} from "lucide-react";
import { useSignOut } from "../hooks/useAuth";
import { skipAuth } from "../lib/authConfig";
import { AiAssistantLauncher } from "./AiAssistantLauncher";
import { Logo } from "./Logo";
import { DigitalClock } from "./DigitalClock";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/nutrition", label: "Nutrition", icon: UtensilsCrossed },
  { to: "/environment", label: "Environment", icon: Radio },
  { to: "/stress", label: "Stress", icon: Brain },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/profile", label: "Profile", icon: User },
];

type AppLayoutProps = {
  studentName: string;
  rollNumber: string;
  avatarUrl?: string | null;
};

export function AppLayoutShell({
  studentName,
  rollNumber,
  avatarUrl,
}: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const signOutEverywhere = useSignOut();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
      isActive
        ? "border-l-2 border-[var(--accent-cyan)] bg-[rgba(0,255,209,0.06)] text-[var(--accent-cyan)] shadow-[inset_0_0_20px_rgba(0,255,209,0.06)]"
        : "border-l-2 border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]"
    }`;

  const logout = async () => {
    await signOutEverywhere();
    navigate("/login");
  };

  return (
    <div className="sp-bg relative min-h-screen">
      <div className="relative z-10 flex min-h-screen">
        {/* Desktop sidebar */}
        <aside
          className={`hidden lg:flex flex-col border-r border-[var(--border-dim)] bg-[#0a101c] shadow-[4px_0_24px_rgba(0,255,209,0.04)] transition-[width] duration-300 ${
            collapsed ? "w-[72px]" : "w-60"
          }`}
        >
          <div className="flex h-14 items-center justify-between gap-2 border-b border-[var(--border-dim)] px-3">
            <NavLink to="/dashboard" className="flex items-center gap-2 min-w-0">
              <Logo size={36} />
              {!collapsed && (
                <span className="font-heading truncate text-sm font-semibold tracking-wide text-[var(--text-primary)]">
                  StudentPulse
                </span>
              )}
            </NavLink>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-card)] hover:text-[var(--accent-cyan)]"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>
          <nav className="flex flex-1 flex-col gap-1 p-3">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClass} title={label}>
                <Icon size={18} className="shrink-0" />
                {!collapsed && (
                  <span className="font-heading text-xs uppercase tracking-wider">
                    {label}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-[var(--border-dim)] p-3">
            {!collapsed && (
              <div className="mb-3 font-data text-[11px] text-[var(--text-muted)]">
                <div className="truncate text-[var(--text-primary)]">{studentName}</div>
                <div>{rollNumber}</div>
              </div>
            )}
            {skipAuth ? (
              <p className="font-data px-1 text-center text-[10px] leading-tight text-[var(--text-muted)]">
                {!collapsed && " "}
              </p>
            ) : (
              <button
                type="button"
                onClick={logout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-dim)] py-2 text-xs text-[var(--text-muted)] transition hover:border-[var(--border-glow)] hover:text-[var(--accent-cyan)]"
              >
                <LogOut size={14} />
                {!collapsed && "Logout"}
              </button>
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col pb-16 lg:pb-0">
          <header className="sticky top-0 z-20 border-b border-[var(--border-dim)] bg-[rgba(6,11,20,0.85)] backdrop-blur-md">
            <div className="flex h-14 items-center justify-between gap-4 px-4 lg:px-6">
              <div className="flex min-w-0 items-center gap-3 lg:hidden">
                <Logo size={32} />
                <span className="font-heading truncate text-sm font-semibold">
                  StudentPulse
                </span>
              </div>
              <div className="hidden lg:block" />
              <DigitalClock />
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-heading text-xs text-[var(--text-primary)]">
                    {studentName}
                  </div>
                  <div className="flex items-center justify-end gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="blink-live absolute inline-flex h-full w-full rounded-full bg-[var(--accent-green)] opacity-80" />
                    </span>
                    <span className="font-data text-[10px] tracking-widest text-[var(--accent-green)]">
                      ONLINE
                    </span>
                  </div>
                </div>
                <div
                  className="h-9 w-9 overflow-hidden rounded-full border border-[var(--border-dim)] bg-[var(--bg-card)]"
                  style={{
                    backgroundImage: avatarUrl ? `url(${avatarUrl})` : undefined,
                    backgroundSize: "cover",
                  }}
                >
                  {!avatarUrl && (
                    <User className="m-1.5 text-[var(--text-muted)]" size={22} />
                  )}
                </div>
              </div>
            </div>
            <div className="stream-line w-full" />
          </header>
          <main className="flex-1 px-4 py-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-[var(--border-dim)] bg-[rgba(10,16,28,0.95)] px-1 py-2 backdrop-blur lg:hidden">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] ${
                isActive
                  ? "text-[var(--accent-cyan)]"
                  : "text-[var(--text-muted)]"
              }`
            }
          >
            <Icon size={20} />
            <span className="font-heading max-w-[52px] truncate uppercase tracking-tighter">
              {label}
            </span>
          </NavLink>
        ))}
      </nav>

      <AiAssistantLauncher />
    </div>
  );
}
