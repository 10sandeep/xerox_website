"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  IndianRupee,
  Loader2,
  LogOut,
  MapPin,
  Package,
  Phone,
  Printer,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  Truck,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/misc";
import { authService, type UserProfile } from "@/lib/services/auth";
import { adminService, type AdminStats, type AdminUser } from "@/lib/services/admin";
import type { OrderRecord, OrderStatus } from "@/types/order";

// Super admin emails — must match NEXT_PUBLIC_ADMIN_EMAILS env var
const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

const STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string;
    variant: "default" | "outline" | "muted" | "success" | "warning" | "destructive";
    icon: typeof Clock;
    next?: { status: OrderStatus; label: string; action: string };
  }
> = {
  placed: { label: "Placed", variant: "warning", icon: Clock, next: { status: "accepted", label: "Accept Order", action: "Accept" } },
  accepted: { label: "Accepted", variant: "default", icon: CheckCircle2, next: { status: "printing", label: "Start Printing", action: "Print" } },
  printing: { label: "Printing", variant: "default", icon: Printer, next: { status: "printed", label: "Mark Printed", action: "Done Printing" } },
  printed: { label: "Printed & Packed", variant: "muted", icon: Package, next: { status: "out_for_delivery", label: "Send for Delivery", action: "Dispatch" } },
  out_for_delivery: { label: "Out for Delivery", variant: "default", icon: Truck, next: { status: "delivered", label: "Mark Delivered", action: "Deliver" } },
  delivered: { label: "Delivered", variant: "success", icon: Check },
  cancelled: { label: "Cancelled", variant: "destructive", icon: XCircle },
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function StatCard({ label, value, sub, icon: Icon, color = "primary" }: {
  label: string; value: string | number; sub?: string;
  icon: typeof IndianRupee; color?: string;
}) {
  return (
    <div className="rounded-[16px] border-2 border-border bg-bw p-4 sm:p-5 shadow-shadow">
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider">{label}</span>
        <div className={`grid size-8 place-items-center rounded-base border-2 border-border bg-${color}-soft`}>
          <Icon className={`size-4 text-${color}`} />
        </div>
      </div>
      <p className="mt-2 text-2xl sm:text-3xl font-bold font-heading">{value}</p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

export default function SuperAdminPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  // OTP state — pendingUser is set after credentials pass, cleared after OTP verified
  const [otpStep, setOtpStep] = useState(false);
  const [pendingUser, setPendingUser] = useState<UserProfile | null>(null);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  const [activeTab, setActiveTab] = useState<"orders" | "revenue" | "users" | "partners">("orders");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);
  const [viewingUserOrders, setViewingUserOrders] = useState<OrderRecord[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [ordersPage, setOrdersPage] = useState(1);
  const [usersPage, setUsersPage] = useState(1);
  const ORDERS_PER_PAGE = 10;
  const USERS_PER_PAGE = 10;

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearLoading, setClearLoading] = useState(false);
  const [clearResult, setClearResult] = useState<string | null>(null);

  // Partner applications
  const [applications, setApplications] = useState<{
    _id: string; name: string; shopName: string; email: string; phone?: string;
    status: "pending" | "approved" | "rejected"; createdAt: string;
  }[]>([]);
  const [appActionLoading, setAppActionLoading] = useState<string | null>(null);

  useEffect(() => {
    // Use Firebase's own onAuthStateChanged to wait for it to finish initialising
    // (it may silently restore a persisted session). Once we know the state,
    // sign out immediately — superadmin must always go through fresh login + OTP.
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      unsubscribe(); // only run once
      if (firebaseUser) {
        await authService.signOut();
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const isSuperAdmin = Boolean(user && ADMIN_EMAILS.includes(user.email.toLowerCase()));

  const loadDashboard = async () => {
    if (!isSuperAdmin) return;
    setIsRefreshing(true);
    try {
      const [statsRes, ordersRes] = await Promise.all([
        adminService.getStats(),
        adminService.getOrders(selectedStatus === "all" ? undefined : selectedStatus),
      ]);
      if (statsRes.ok && statsRes.data) setStats(statsRes.data);
      if (ordersRes.ok && ordersRes.data) setOrders(ordersRes.data);
    } finally {
      setIsRefreshing(false);
    }
  };

  const loadUsers = async () => {
    if (!isSuperAdmin) return;
    const res = await adminService.getUsers();
    if (res.ok && res.data) setUsers(res.data);
  };

  useEffect(() => {
    if (isSuperAdmin) {
      loadDashboard();
      loadApplications(); // load eagerly so badge shows on all tabs
    }
  }, [isSuperAdmin, selectedStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadApplications = async () => {
    if (!isSuperAdmin) return;
    const token = authService.getToken();
    try {
      const res = await fetch("/api/admin/applications", {
        headers: { authorization: `Bearer ${token}` },
      });
      const json = await res.json() as { data?: typeof applications };
      if (json.data) setApplications(json.data);
    } catch {}
  };

  const clearTestData = async () => {
    setClearLoading(true);
    setClearResult(null);
    const token = authService.getToken();
    try {
      const res = await fetch("/api/admin/clear-db", {
        method: "DELETE",
        headers: { authorization: `Bearer ${token}` },
      });
      const json = await res.json() as { ok?: boolean; deleted?: Record<string, number>; error?: string };
      if (json.ok) {
        const d = json.deleted ?? {};
        setClearResult(`Deleted: ${d.orders ?? 0} orders, ${d.partnerApplications ?? 0} partner applications, ${d.userProfiles ?? 0} user profiles.`);
        // Reload dashboard data
        await loadDashboard();
        setOrders([]);
        setUsers([]);
      } else {
        setClearResult(`Error: ${json.error ?? "Unknown error"}`);
      }
    } catch (e) {
      setClearResult(`Error: ${e instanceof Error ? e.message : "Failed"}`);
    } finally {
      setClearLoading(false);
      setShowClearConfirm(false);
    }
  };

  const updateApplication = async (id: string, status: "approved" | "rejected") => {
    setAppActionLoading(id);
    const token = authService.getToken();
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      });
      const json = await res.json() as { data?: { _id: string; status: string } };
      if (json.data) {
        setApplications((prev) => prev.map((a) => a._id === id ? { ...a, status } : a));
      }
    } catch {}
    setAppActionLoading(null);
  };

  useEffect(() => {
    if (isSuperAdmin && activeTab === "users" && users.length === 0) loadUsers();
  }, [activeTab, isSuperAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isSuperAdmin && activeTab === "partners") loadApplications();
  }, [activeTab, isSuperAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendOtp = async (email: string): Promise<boolean> => {
    setIsSendingOtp(true);
    try {
      const res = await fetch("/api/admin/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const json = await res.json() as { ok?: boolean; error?: string };
      if (!json.ok) { setLoginError(json.error || "Failed to send OTP"); return false; }
      return true;
    } catch {
      setLoginError("Failed to send OTP. Try again.");
      return false;
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);
    const res = await authService.signInWithEmail(adminEmail, adminPassword);
    setIsLoggingIn(false);
    if (!res.ok) { setLoginError(res.error || "Login failed"); return; }
    const email = res.data.user.email.toLowerCase();
    if (!ADMIN_EMAILS.includes(email)) {
      setLoginError("This account does not have Super Admin access.");
      await authService.signOut();
      return;
    }
    const sent = await sendOtp(email);
    if (!sent) { await authService.signOut(); return; }
    setPendingUser(res.data.user);
    setPendingEmail(email);
    setOtpStep(true);
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError(null);
    const res = await authService.signInWithGoogle();
    setIsLoggingIn(false);
    if (!res.ok) { setLoginError(res.error || "Google login failed"); return; }
    const email = res.data.user.email.toLowerCase();
    if (!ADMIN_EMAILS.includes(email)) {
      setLoginError("This Google account does not have Super Admin access.");
      await authService.signOut();
      return;
    }
    const sent = await sendOtp(email);
    if (!sent) { await authService.signOut(); return; }
    setPendingUser(res.data.user);
    setPendingEmail(email);
    setOtpStep(true);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifyingOtp(true);
    setOtpError(null);
    try {
      const res = await fetch("/api/admin/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: pendingEmail, code: otpCode }),
      });
      const json = await res.json() as { ok?: boolean; error?: string };
      if (!json.ok) {
        setOtpError(json.error || "Invalid OTP");
        setIsVerifyingOtp(false);
        return;
      }
      // OTP correct — grant access
      setUser(pendingUser);
      setOtpStep(false);
      setPendingUser(null);
    } catch {
      setOtpError("Verification failed. Try again.");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleResendOtp = async () => {
    setOtpError(null);
    setOtpCode("");
    await sendOtp(pendingEmail);
  };

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setActionError(null);
    const res = await adminService.updateStatus(orderId, nextStatus);
    if (!res.ok) { setActionError(res.error || "Failed to update status"); return; }
    setActionSuccess(`Order ${orderId} → ${STATUS_CONFIG[nextStatus].label}`);
    startTransition(() => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
      setViewingUserOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
      if (selectedOrder?.id === orderId) setSelectedOrder((p) => p ? { ...p, status: nextStatus } : null);
    });
    loadDashboard();
  };

  const viewUserOrders = async (userId: string) => {
    setViewingUserId(userId);
    const res = await adminService.getOrders(undefined, userId);
    if (res.ok && res.data) setViewingUserOrders(res.data);
  };

  const filteredOrders = (viewingUserId ? viewingUserOrders : orders).filter((o) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      o.id.toLowerCase().includes(q) ||
      o.address.fullName.toLowerCase().includes(q) ||
      o.address.phone.includes(q) ||
      o.address.pincode.includes(q)
    );
  });

  const filteredUsers = users.filter((u) => {
    if (!userSearch) return true;
    const q = userSearch.toLowerCase();
    return u.email.toLowerCase().includes(q) || u.displayName.toLowerCase().includes(q);
  });

  const totalOrderPages = Math.ceil(filteredOrders.length / ORDERS_PER_PAGE);
  const pagedOrders = filteredOrders.slice((ordersPage - 1) * ORDERS_PER_PAGE, ordersPage * ORDERS_PER_PAGE);

  const totalUserPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const pagedUsers = filteredUsers.slice((usersPage - 1) * USERS_PER_PAGE, usersPage * USERS_PER_PAGE);

  const activeOrdersCount =
    (stats?.byStatus.placed ?? 0) + (stats?.byStatus.accepted ?? 0) +
    (stats?.byStatus.printing ?? 0) + (stats?.byStatus.out_for_delivery ?? 0);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  // ── OTP SCREEN ──────────────────────────────────────────────────────────────
  if (otpStep) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[18px] border-2 border-border bg-bw p-6 shadow-shadow sm:p-8">
          <div className="mb-6 flex items-center gap-2">
            <Shield className="size-5 text-primary" />
            <span className="rounded-base border-2 border-border bg-main px-3 py-1 text-xs font-bold uppercase tracking-wider text-mtext">
              Super Admin
            </span>
          </div>

          <h1 className="text-2xl font-bold font-heading">Enter OTP</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            A 6-digit code was sent to <span className="font-semibold">{pendingEmail}</span>. It expires in 10 minutes.
          </p>

          {otpError && (
            <div className="mt-4 flex items-center gap-2 rounded-base border-2 border-border bg-destructive-soft p-3 text-sm font-medium">
              <AlertCircle className="size-4 shrink-0" />
              <span>{otpError}</span>
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="mt-6 grid gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1" htmlFor="otp-code">One-Time Password</label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                autoFocus
                className="w-full rounded-base border-2 border-border bg-bw px-3 py-3 text-center text-2xl font-mono tracking-[0.5em] focus:outline-none focus:ring-2 focus:ring-main"
              />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={isVerifyingOtp || otpCode.length !== 6}>
              {isVerifyingOtp && <Loader2 className="size-4 animate-spin" />}
              Verify & Sign In
            </Button>
          </form>

          <div className="mt-4 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={isSendingOtp}
              className="font-semibold text-primary hover:underline disabled:opacity-50"
            >
              {isSendingOtp ? "Sending…" : "Resend OTP"}
            </button>
            <button
              type="button"
              onClick={async () => { await authService.signOut(); setOtpStep(false); setPendingUser(null); setOtpCode(""); setOtpError(null); }}
              className="text-muted-foreground hover:text-text hover:underline"
            >
              ← Back to login
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── LOGIN SCREEN ────────────────────────────────────────────────────────────
  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[18px] border-2 border-border bg-bw p-6 shadow-shadow sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="size-5 text-primary" />
              <span className="rounded-base border-2 border-border bg-main px-3 py-1 text-xs font-bold uppercase tracking-wider text-mtext">
                Super Admin
              </span>
            </div>
            <Link href="/" className="text-sm font-semibold text-muted-foreground hover:text-text hover:underline">
              ← Back to Site
            </Link>
          </div>

          <h1 className="text-2xl font-bold font-heading">Super Admin Sign In</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Only authorised super-admin accounts can access this portal.
          </p>

          {loginError && (
            <div className="mt-4 flex items-center gap-2 rounded-base border-2 border-border bg-destructive-soft p-3 text-sm font-medium">
              <AlertCircle className="size-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-6 w-full gap-2"
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
          >
            {isLoggingIn ? <Loader2 className="size-4 animate-spin" /> : (
              <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            Continue with Google
          </Button>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or email</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleLogin} className="grid gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1" htmlFor="sadmin-email">Email</label>
              <input id="sadmin-email" type="email" required value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)} placeholder="admin@example.com"
                className="w-full rounded-base border-2 border-border bg-bw px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-main" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1" htmlFor="sadmin-password">Password</label>
              <input id="sadmin-password" type="password" required value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)} placeholder="••••••••"
                className="w-full rounded-base border-2 border-border bg-bw px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-main" />
            </div>
            <Button type="submit" size="lg" className="w-full" disabled={isLoggingIn}>
              {isLoggingIn && <Loader2 className="size-4 animate-spin" />}
              Sign in
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // ── DASHBOARD ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pb-16">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b-2 border-border bg-bw/90 backdrop-blur-md px-4 sm:px-6">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="font-heading text-xl font-bold tracking-tight">
              Printora<span className="text-primary">.</span>
            </Link>
            <span className="flex items-center gap-1 rounded-base border-2 border-border bg-main px-2.5 py-0.5 text-xs font-heading uppercase text-mtext shadow-sm">
              <Shield className="size-3" /> Super Admin
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { loadDashboard(); if (activeTab === "users") loadUsers(); }}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted neo-press">
              <RefreshCw className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link href="/admin" target="_blank"
              className="hidden sm:flex items-center gap-1 rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted">
              Partner Portal <ExternalLink className="size-3" />
            </Link>
            <Link href="/" target="_blank"
              className="hidden sm:flex items-center gap-1 rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted">
              View Store <ExternalLink className="size-3" />
            </Link>
            <div className="flex items-center gap-2 border-l-2 border-border pl-2 sm:pl-3">
              <span className="hidden sm:inline text-xs font-medium text-muted-foreground">
                {user?.email}
              </span>
              <button onClick={async () => { await authService.signOut(); setUser(null); }}
                className="flex items-center gap-1 rounded-base border-2 border-border bg-destructive-soft px-2.5 py-1 text-xs font-semibold text-destructive hover:bg-destructive/20">
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Toasts */}
        {actionSuccess && (
          <div className="mb-5 flex items-center justify-between rounded-base border-2 border-border bg-success-soft p-3 text-sm font-semibold shadow-shadow">
            <div className="flex items-center gap-2"><CheckCircle2 className="size-4" />{actionSuccess}</div>
            <button onClick={() => setActionSuccess(null)}><X className="size-4" /></button>
          </div>
        )}
        {actionError && (
          <div className="mb-5 flex items-center justify-between rounded-base border-2 border-border bg-destructive-soft p-3 text-sm font-semibold shadow-shadow">
            <div className="flex items-center gap-2"><AlertCircle className="size-4" />{actionError}</div>
            <button onClick={() => setActionError(null)}><X className="size-4" /></button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard label="Total Revenue" value={`₹${(stats?.totalRevenue ?? 0).toLocaleString("en-IN")}`} sub="All paid & COD orders" icon={IndianRupee} color="primary" />
          <StatCard label="All Orders" value={stats?.totalOrders ?? 0} sub="Lifetime volume" icon={Package} color="main" />
          <StatCard label="In Progress" value={activeOrdersCount} sub="Needs action" icon={Printer} color="warning" />
          <StatCard label="Customers" value={stats?.totalUsers ?? 0} sub="Registered accounts" icon={Users} color="primary" />
        </div>

        {/* ── ANALYTICS OVERVIEW ── */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Orders Trend – last 7 days */}
          <div className="lg:col-span-2 rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow">
            <h3 className="font-bold font-heading mb-0.5">Orders — Last 7 Days</h3>
            <p className="text-xs text-muted-foreground mb-4">Daily order volume and revenue trend</p>
            {(stats?.dailyOrders ?? []).every((d) => d.orders === 0) ? (
              <div className="flex h-[180px] items-center justify-center text-sm text-muted-foreground">No orders in the last 7 days</div>
            ) : (
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={stats?.dailyOrders ?? []} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false}
                    tickFormatter={(v: string) => new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} />
                  <YAxis yAxisId="orders" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} width={28} />
                  <YAxis yAxisId="revenue" orientation="right" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={40}
                    tickFormatter={(v: number) => `₹${v}`} />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: "2px solid var(--border)", background: "var(--bw)", fontSize: 12 }}
                    formatter={(value, name) => name === "revenue" ? [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"] : [value, "Orders"]}
                    labelFormatter={(label) => new Date(String(label)).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                  />
                  <Area yAxisId="orders" type="monotone" dataKey="orders" stroke="#6366f1" strokeWidth={2} fill="url(#ordersGrad)" dot={{ r: 3, fill: "#6366f1" }} activeDot={{ r: 5 }} />
                  <Area yAxisId="revenue" type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} fill="url(#revenueGrad)" dot={{ r: 3, fill: "#0ea5e9" }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
            <div className="mt-3 flex gap-5 text-xs">
              <span className="flex items-center gap-1.5"><span className="inline-block size-2.5 rounded-full bg-[#6366f1]" />Orders</span>
              <span className="flex items-center gap-1.5"><span className="inline-block size-2.5 rounded-full bg-[#0ea5e9]" />Revenue (₹)</span>
            </div>
          </div>

          {/* Order Status Donut */}
          <div className="rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow">
            <h3 className="font-bold font-heading mb-0.5">Order Status</h3>
            <p className="text-xs text-muted-foreground mb-2">Current distribution</p>
            {(() => {
              const STATUS_COLORS: Record<string, string> = {
                placed: "#f59e0b", accepted: "#6366f1", printing: "#0ea5e9",
                printed: "#8b5cf6", out_for_delivery: "#f97316", delivered: "#22c55e", cancelled: "#ef4444",
              };
              const data = Object.entries(stats?.byStatus ?? {})
                .filter(([, v]) => v > 0)
                .map(([k, v]) => ({ name: STATUS_CONFIG[k as keyof typeof STATUS_CONFIG]?.label ?? k, value: v, color: STATUS_COLORS[k] ?? "#94a3b8" }));
              if (data.length === 0) return <div className="flex h-[160px] items-center justify-center text-sm text-muted-foreground">No orders yet</div>;
              return (
                <>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={data} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                        {data.map((e) => <Cell key={e.name} fill={e.color} stroke="transparent" />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 8, border: "2px solid var(--border)", background: "var(--bw)", fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                    {data.map((d) => (
                      <span key={d.name} className="flex items-center gap-1 text-[11px] font-semibold">
                        <span className="inline-block size-2 rounded-full" style={{ background: d.color }} />
                        {d.name} <span className="text-muted-foreground font-normal">({d.value})</span>
                      </span>
                    ))}
                  </div>
                </>
              );
            })()}
          </div>
        </div>

        {/* Revenue + Payment row */}
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {/* Revenue split */}
          {[
            { label: "Printing", value: stats?.printingRevenue ?? 0, color: "#6366f1" },
            { label: "Delivery", value: stats?.deliveryRevenue ?? 0, color: "#0ea5e9" },
            { label: "Platform", value: stats?.platformRevenue ?? 0, color: "#f59e0b" },
          ].map(({ label, value, color }) => {
            const total = (stats?.totalRevenue ?? 0) || 1;
            const pct = Math.round((value / total) * 100);
            return (
              <div key={label} className="rounded-[16px] border-2 border-border bg-bw p-4 shadow-shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label} Revenue</span>
                  <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
                </div>
                <p className="text-2xl font-bold font-heading">₹{value.toLocaleString("en-IN")}</p>
                <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Payment method bar */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow">
            <h3 className="font-bold font-heading mb-0.5">Payment Methods</h3>
            <p className="text-xs text-muted-foreground mb-4">Order count per payment type</p>
            {(() => {
              const METHOD_COLORS: Record<string, string> = { online: "#6366f1", cod: "#0ea5e9", razorpay: "#6366f1", upi: "#22c55e" };
              const data = Object.entries(stats?.byPaymentMethod ?? {}).map(([k, v]) => ({ name: k.toUpperCase(), count: v, color: METHOD_COLORS[k.toLowerCase()] ?? "#94a3b8" }));
              if (data.length === 0) return <div className="flex h-[120px] items-center justify-center text-sm text-muted-foreground">No data yet</div>;
              return (
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={data} margin={{ left: 0, right: 8, top: 4, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} width={24} />
                    <Tooltip contentStyle={{ borderRadius: 8, border: "2px solid var(--border)", background: "var(--bw)", fontSize: 12 }} cursor={{ fill: "var(--muted)" }} formatter={(v) => [Number(v), "Orders"]} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                      {data.map((e) => <Cell key={e.name} fill={e.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              );
            })()}
          </div>

          <div className="rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow">
            <h3 className="font-bold font-heading mb-0.5">Payment Status</h3>
            <p className="text-xs text-muted-foreground mb-4">Revenue collected vs pending</p>
            <div className="space-y-3">
              {Object.entries(stats?.byPaymentStatus ?? {}).length === 0 ? (
                <div className="flex h-[100px] items-center justify-center text-sm text-muted-foreground">No data yet</div>
              ) : Object.entries(stats?.byPaymentStatus ?? {}).map(([status, { count, revenue }]) => {
                const total = Object.values(stats?.byPaymentStatus ?? {}).reduce((s, v) => s + v.revenue, 0) || 1;
                const pct = Math.round((revenue / total) * 100);
                const color = status === "paid" ? "#22c55e" : status === "cod" ? "#6366f1" : "#f59e0b";
                return (
                  <div key={status}>
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-2">
                        <span className="size-2.5 rounded-full inline-block" style={{ background: color }} />
                        <span className="text-sm font-semibold uppercase">{status}</span>
                        <span className="text-xs text-muted-foreground">· {count} orders</span>
                      </div>
                      <span className="text-sm font-bold font-heading">₹{revenue.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-8 flex overflow-x-auto border-b-2 border-border gap-1 scrollbar-none">
          {(["orders", "revenue", "users", "partners"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`shrink-0 px-4 py-2.5 text-sm font-semibold capitalize transition-colors cursor-pointer ${
                activeTab === tab
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-text"
              }`}>
              {tab === "users" ? "Users & Accounts"
                : tab === "revenue" ? "Revenue Breakdown"
                : tab === "partners" ? "Partner Applications"
                : "Orders"}
              {tab === "partners" && applications.filter((a) => a.status === "pending").length > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {applications.filter((a) => a.status === "pending").length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── ORDERS TAB ── */}
        {activeTab === "orders" && (
          <div className="mt-6 rounded-[18px] border-2 border-border bg-bw p-4 sm:p-6 shadow-shadow">
            {viewingUserId && (
              <div className="mb-4 flex flex-wrap items-center gap-2 rounded-base border-2 border-border bg-primary-soft px-3 py-2 text-sm">
                <User className="size-4 shrink-0 text-primary" />
                <span className="min-w-0 flex-1 break-all font-semibold">Showing orders for: <code className="font-mono">{viewingUserId}</code></span>
                <button onClick={() => { setViewingUserId(null); setViewingUserOrders([]); }}
                  className="ml-auto shrink-0 text-xs font-bold text-primary hover:underline cursor-pointer">
                  Clear ×
                </button>
              </div>
            )}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold font-heading">Print Orders</h2>
                <p className="text-xs text-muted-foreground">Manage, advance status, coordinate delivery.</p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input type="text" placeholder="Search ID, name, phone…" value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setOrdersPage(1); }}
                  className="w-full rounded-base border-2 border-border bg-bw pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-main" />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2">
                    <X className="size-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
            </div>

            {/* Status filter tabs */}
            <div className="mt-4 flex flex-wrap gap-1.5 border-b-2 border-border pb-4">
              {[
                { id: "all", label: "All", count: stats?.totalOrders ?? 0 },
                { id: "placed", label: "Placed", count: stats?.byStatus.placed ?? 0 },
                { id: "accepted", label: "Accepted", count: stats?.byStatus.accepted ?? 0 },
                { id: "printing", label: "Printing", count: stats?.byStatus.printing ?? 0 },
                { id: "printed", label: "Printed", count: stats?.byStatus.printed ?? 0 },
                { id: "out_for_delivery", label: "Out for Delivery", count: stats?.byStatus.out_for_delivery ?? 0 },
                { id: "delivered", label: "Delivered", count: stats?.byStatus.delivered ?? 0 },
                { id: "cancelled", label: "Cancelled", count: stats?.byStatus.cancelled ?? 0 },
              ].map((tab) => (
                <button key={tab.id} onClick={() => { setSelectedStatus(tab.id); setOrdersPage(1); }}
                  className={`flex items-center gap-1.5 rounded-full border-2 border-border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    selectedStatus === tab.id ? "bg-main text-mtext shadow-sm" : "bg-bw text-muted-foreground hover:bg-muted"
                  }`}>
                  {tab.label}
                  <span className="rounded-full bg-bw/80 px-1.5 text-[10px] text-text font-bold">{tab.count}</span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              {filteredOrders.length === 0 ? (
                <div className="py-12 text-center">
                  <Package className="mx-auto size-10 text-muted-foreground opacity-40" />
                  <p className="mt-3 font-semibold">No orders found</p>
                  <p className="text-xs text-muted-foreground">Try clearing filters</p>
                </div>
              ) : (
                <div className="divide-y-2 divide-border">
                  {pagedOrders.map((order) => {
                    const sc = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.placed;
                    const Icon = sc.icon;
                    return (
                      <div key={order.id} className="flex flex-col gap-3 py-4 hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between">
                        <div className="grid gap-1 min-w-[220px]">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-bold">{order.id}</span>
                            <Badge variant={sc.variant} className="gap-1 text-[11px]">
                              <Icon className="size-3" />{sc.label}
                            </Badge>
                          </div>
                          <span className="text-xs text-muted-foreground">{fmt(order.createdAt)}</span>
                        </div>

                        <div className="grid gap-1 flex-1 text-sm">
                          <div className="flex items-center gap-2 font-medium">
                            <User className="size-3.5 text-muted-foreground" />{order.address.fullName}
                            <a href={`tel:${order.address.phone}`} className="inline-flex items-center gap-1 text-xs text-primary font-mono hover:underline">
                              <Phone className="size-3" />{order.address.phone}
                            </a>
                          </div>
                          <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <MapPin className="size-3.5 shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{order.address.addressLine} · {order.address.pincode}</span>
                          </div>
                        </div>

                        <div className="grid gap-1 text-sm min-w-[160px]">
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <FileText className="size-3.5 text-muted-foreground" />
                            {order.items.length} file(s) · {order.items.reduce((s, i) => s + (i.pages || 0), 0)} pages
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold font-heading">₹{order.total}</span>
                            <span className={`rounded-sm px-1.5 py-0.5 text-[10px] uppercase font-bold ${
                              order.paymentStatus === "paid" ? "bg-success-soft text-text"
                              : order.paymentMethod === "cod" ? "bg-primary-soft text-text"
                              : "bg-warning-soft text-text"
                            }`}>
                              {order.paymentMethod.toUpperCase()} · {order.paymentStatus}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1 lg:pt-0">
                          {sc.next && (
                            <Button size="sm" className="text-xs h-8"
                              onClick={() => handleStatusChange(order.id, sc.next!.status)}>
                              {sc.next.action}
                            </Button>
                          )}
                          <button onClick={() => setSelectedOrder(order)}
                            className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted neo-press cursor-pointer">
                            Details
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Orders Pagination */}
              {totalOrderPages > 1 && (
                <div className="mt-4 flex items-center justify-between border-t-2 border-border pt-4">
                  <p className="text-xs text-muted-foreground">
                    Showing {(ordersPage - 1) * ORDERS_PER_PAGE + 1}–{Math.min(ordersPage * ORDERS_PER_PAGE, filteredOrders.length)} of {filteredOrders.length} orders
                  </p>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setOrdersPage((p) => Math.max(1, p - 1))} disabled={ordersPage === 1}
                      className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                      ← Prev
                    </button>
                    {Array.from({ length: totalOrderPages }, (_, i) => i + 1)
                      .filter((p) => p === 1 || p === totalOrderPages || Math.abs(p - ordersPage) <= 1)
                      .reduce<(number | "…")[]>((acc, p, idx, arr) => {
                        if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("…");
                        acc.push(p); return acc;
                      }, [])
                      .map((p, i) => p === "…" ? (
                        <span key={`ellipsis-${i}`} className="px-1 text-xs text-muted-foreground">…</span>
                      ) : (
                        <button key={p} onClick={() => setOrdersPage(p as number)}
                          className={`min-w-[32px] rounded-base border-2 border-border px-2 py-1.5 text-xs font-semibold cursor-pointer ${ordersPage === p ? "bg-main text-mtext" : "bg-bw hover:bg-muted"}`}>
                          {p}
                        </button>
                      ))}
                    <button onClick={() => setOrdersPage((p) => Math.min(totalOrderPages, p + 1))} disabled={ordersPage === totalOrderPages}
                      className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── REVENUE TAB ── */}
        {activeTab === "revenue" && (
          <div className="mt-6 grid gap-5">
            {/* KPI tiles */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { label: "Printing Revenue", value: stats?.printingRevenue ?? 0, sub: "Pages × rate", color: "text-primary" },
                { label: "Delivery Revenue", value: stats?.deliveryRevenue ?? 0, sub: "Delivery charges", color: "text-text" },
                { label: "Platform Fee", value: stats?.platformRevenue ?? 0, sub: "₹5 per order", color: "text-text" },
              ].map(({ label, value, sub, color }) => (
                <div key={label} className="rounded-[16px] border-2 border-border bg-bw p-5 shadow-shadow">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</p>
                  <p className={`mt-2 text-3xl font-bold font-heading ${color}`}>
                    ₹{value.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
                </div>
              ))}
            </div>

            {/* Row 1: Donut + Orders by Status bar */}
            <div className="grid gap-5 grid-cols-1 lg:grid-cols-2">
              {/* Revenue split donut */}
              <div className="rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow">
                <h3 className="font-bold font-heading mb-1">Revenue Breakdown</h3>
                <p className="text-xs text-muted-foreground mb-4">Share of total revenue by category</p>
                {(() => {
                  const printing = stats?.printingRevenue ?? 0;
                  const delivery = stats?.deliveryRevenue ?? 0;
                  const platform = stats?.platformRevenue ?? 0;
                  const total = printing + delivery + platform || 1;
                  const donutData = [
                    { name: "Printing", value: printing, color: "#6366f1" },
                    { name: "Delivery", value: delivery, color: "#0ea5e9" },
                    { name: "Platform Fee", value: platform, color: "#f59e0b" },
                  ].filter((d) => d.value > 0);
                  return (
                    <div className="flex flex-col items-center gap-4">
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart>
                          <Pie
                            data={donutData}
                            cx="50%"
                            cy="50%"
                            innerRadius={62}
                            outerRadius={90}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {donutData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, ""]}
                            contentStyle={{ borderRadius: 8, border: "2px solid var(--border)", background: "var(--bw)", fontSize: 12 }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      {/* Legend */}
                      <div className="flex flex-wrap justify-center gap-4">
                        {donutData.map((d) => (
                          <div key={d.name} className="flex items-center gap-1.5 text-xs font-semibold">
                            <span className="inline-block size-2.5 rounded-full" style={{ background: d.color }} />
                            <span className="text-muted-foreground">{d.name}</span>
                            <span className="font-bold">
                              {Math.round((d.value / total) * 100)}%
                            </span>
                          </div>
                        ))}
                      </div>
                      {donutData.length === 0 && (
                        <p className="text-sm text-muted-foreground py-8">No revenue data yet</p>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Orders by status bar */}
              <div className="rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow">
                <h3 className="font-bold font-heading mb-1">Orders by Status</h3>
                <p className="text-xs text-muted-foreground mb-4">Count of orders in each stage</p>
                {(() => {
                  const STATUS_COLORS: Record<string, string> = {
                    placed: "#f59e0b",
                    accepted: "#6366f1",
                    printing: "#0ea5e9",
                    printed: "#8b5cf6",
                    out_for_delivery: "#f97316",
                    delivered: "#22c55e",
                    cancelled: "#ef4444",
                  };
                  const barData = Object.entries(stats?.byStatus ?? {})
                    .map(([status, count]) => ({
                      name: STATUS_CONFIG[status as OrderStatus]?.label ?? status,
                      count,
                      color: STATUS_COLORS[status] ?? "#94a3b8",
                    }))
                    .filter((d) => d.count > 0);
                  if (barData.length === 0) return <p className="text-sm text-muted-foreground py-16 text-center">No orders yet</p>;
                  return (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={barData} layout="vertical" margin={{ left: 8, right: 24, top: 4, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                        <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                        <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={100} />
                        <Tooltip
                          formatter={(v) => [Number(v), "Orders"]}
                          contentStyle={{ borderRadius: 8, border: "2px solid var(--border)", background: "var(--bw)", fontSize: 12 }}
                          cursor={{ fill: "var(--muted)" }}
                        />
                        <Bar dataKey="count" radius={[0, 4, 4, 0]} maxBarSize={22}>
                          {barData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>
            </div>

            {/* Row 2: Payment method bar + Payment status table */}
            <div className="grid gap-5 grid-cols-1 lg:grid-cols-2">
              {/* Payment method bar */}
              <div className="rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow">
                <h3 className="font-bold font-heading mb-1">Payment Method</h3>
                <p className="text-xs text-muted-foreground mb-4">Order count per payment type</p>
                {(() => {
                  const METHOD_COLORS: Record<string, string> = {
                    online: "#6366f1",
                    cod: "#0ea5e9",
                    razorpay: "#6366f1",
                    upi: "#22c55e",
                    card: "#8b5cf6",
                  };
                  const methodData = Object.entries(stats?.byPaymentMethod ?? {}).map(([method, count]) => ({
                    name: method.toUpperCase(),
                    count,
                    color: METHOD_COLORS[method.toLowerCase()] ?? "#94a3b8",
                  }));
                  if (methodData.length === 0) return <p className="text-sm text-muted-foreground py-16 text-center">No payment data yet</p>;
                  return (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={methodData} margin={{ left: 4, right: 16, top: 4, bottom: 4 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                        <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                        <Tooltip
                          formatter={(v) => [Number(v), "Orders"]}
                          contentStyle={{ borderRadius: 8, border: "2px solid var(--border)", background: "var(--bw)", fontSize: 12 }}
                          cursor={{ fill: "var(--muted)" }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={40}>
                          {methodData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  );
                })()}
              </div>

              {/* Payment status revenue table */}
              <div className="rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow">
                <h3 className="font-bold font-heading mb-1">Revenue by Payment Status</h3>
                <p className="text-xs text-muted-foreground mb-4">Collected vs pending breakdown</p>
                <div className="space-y-3">
                  {Object.entries(stats?.byPaymentStatus ?? {}).length === 0 ? (
                    <p className="text-sm text-muted-foreground py-8 text-center">No data yet</p>
                  ) : (
                    Object.entries(stats?.byPaymentStatus ?? {}).map(([status, { count, revenue }]) => {
                      const total = Object.values(stats?.byPaymentStatus ?? {}).reduce((s, v) => s + v.revenue, 0) || 1;
                      const pct = Math.round((revenue / total) * 100);
                      const barColor = status === "paid" ? "#22c55e" : status === "cod" ? "#6366f1" : "#f59e0b";
                      return (
                        <div key={status}>
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <span className={`inline-block size-2.5 rounded-full`} style={{ background: barColor }} />
                              <span className="text-sm font-semibold uppercase">{status}</span>
                              <span className="text-xs text-muted-foreground">· {count} orders</span>
                            </div>
                            <span className="text-sm font-bold font-heading">₹{revenue.toLocaleString("en-IN")}</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{ width: `${pct}%`, background: barColor }}
                            />
                          </div>
                          <p className="text-right text-[10px] text-muted-foreground mt-0.5">{pct}% of total</p>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Total */}
                {Object.keys(stats?.byPaymentStatus ?? {}).length > 0 && (
                  <div className="mt-4 flex justify-between border-t-2 border-border pt-3 text-sm font-bold">
                    <span>Total Revenue</span>
                    <span className="font-heading text-primary">
                      ₹{Object.values(stats?.byPaymentStatus ?? {}).reduce((s, v) => s + v.revenue, 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── USERS TAB ── */}
        {activeTab === "users" && (
          <div className="mt-6 rounded-[18px] border-2 border-border bg-bw p-4 sm:p-6 shadow-shadow">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold font-heading">All Accounts</h2>
                <p className="text-xs text-muted-foreground">{users.length} registered users</p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input type="text" placeholder="Search email or name…" value={userSearch}
                  onChange={(e) => { setUserSearch(e.target.value); setUsersPage(1); }}
                  className="w-full rounded-base border-2 border-border bg-bw pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-main" />
              </div>
            </div>

            <div className="mt-4 divide-y-2 divide-border">
              {filteredUsers.length === 0 ? (
                <div className="py-12 text-center">
                  <Users className="mx-auto size-10 text-muted-foreground opacity-40" />
                  <p className="mt-3 font-semibold">No users found</p>
                </div>
              ) : (
                pagedUsers.map((u) => (
                  <div key={u.id} className="flex flex-col gap-3 py-4 hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      {u.photoURL ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={u.photoURL} alt="" className="size-9 rounded-full border-2 border-border shrink-0" />
                      ) : (
                        <div className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-border bg-muted">
                          <User className="size-4 text-muted-foreground" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{u.displayName || "(no name)"}</p>
                        <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                        <p className="text-[11px] text-muted-foreground">Joined {fmtDate(u.createdAt)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm shrink-0">
                      <div className="text-center">
                        <p className="font-bold font-heading">{u.orderCount}</p>
                        <p className="text-xs text-muted-foreground">Orders</p>
                      </div>
                      <div className="text-center">
                        <p className="font-bold font-heading">₹{u.totalSpent.toLocaleString("en-IN")}</p>
                        <p className="text-xs text-muted-foreground">Spent</p>
                      </div>
                      {ADMIN_EMAILS.includes(u.email.toLowerCase()) && (
                        <span className="flex items-center gap-1 rounded-base border-2 border-border bg-main px-2 py-0.5 text-[10px] font-bold uppercase text-mtext">
                          <Shield className="size-3" /> Admin
                        </span>
                      )}
                      <button
                        onClick={() => { setActiveTab("orders"); viewUserOrders(u.id); }}
                        className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted neo-press cursor-pointer whitespace-nowrap">
                        View Orders
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Users Pagination */}
            {totalUserPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t-2 border-border pt-4">
                <p className="text-xs text-muted-foreground">
                  Showing {(usersPage - 1) * USERS_PER_PAGE + 1}–{Math.min(usersPage * USERS_PER_PAGE, filteredUsers.length)} of {filteredUsers.length} users
                </p>
                <div className="flex items-center gap-1">
                  <button onClick={() => setUsersPage((p) => Math.max(1, p - 1))} disabled={usersPage === 1}
                    className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                    ← Prev
                  </button>
                  {Array.from({ length: totalUserPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalUserPages || Math.abs(p - usersPage) <= 1)
                    .reduce<(number | "…")[]>((acc, p, idx, arr) => {
                      if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("…");
                      acc.push(p); return acc;
                    }, [])
                    .map((p, i) => p === "…" ? (
                      <span key={`ellipsis-${i}`} className="px-1 text-xs text-muted-foreground">…</span>
                    ) : (
                      <button key={p} onClick={() => setUsersPage(p as number)}
                        className={`min-w-[32px] rounded-base border-2 border-border px-2 py-1.5 text-xs font-semibold cursor-pointer ${usersPage === p ? "bg-main text-mtext" : "bg-bw hover:bg-muted"}`}>
                        {p}
                      </button>
                    ))}
                  <button onClick={() => setUsersPage((p) => Math.min(totalUserPages, p + 1))} disabled={usersPage === totalUserPages}
                    className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer">
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PARTNERS TAB ── */}
        {activeTab === "partners" && (
          <div className="mt-6 rounded-[18px] border-2 border-border bg-bw p-4 sm:p-6 shadow-shadow">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold font-heading">Partner Applications</h2>
                <p className="text-xs text-muted-foreground">
                  {applications.filter((a) => a.status === "pending").length} pending · {applications.length} total
                </p>
              </div>
              <button onClick={loadApplications} className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted neo-press cursor-pointer flex items-center gap-1.5">
                <RefreshCw className="size-3.5" /> Refresh
              </button>
            </div>

            {applications.length === 0 ? (
              <div className="py-12 text-center">
                <Users className="mx-auto size-10 text-muted-foreground opacity-40" />
                <p className="mt-3 font-semibold">No applications yet</p>
                <p className="mt-1 text-sm text-muted-foreground">Partners register at /admin → Register as Partner tab</p>
              </div>
            ) : (
              <div className="divide-y-2 divide-border">
                {applications.map((app) => (
                  <div key={app._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{app.name}</p>
                        <span className={`rounded-base border-2 border-border px-2 py-0.5 text-[10px] font-bold uppercase ${
                          app.status === "approved" ? "bg-green-100 text-green-800 border-green-200"
                          : app.status === "rejected" ? "bg-red-100 text-red-800 border-red-200"
                          : "bg-yellow-100 text-yellow-800 border-yellow-200"
                        }`}>
                          {app.status}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{app.shopName}</p>
                      <p className="text-xs text-muted-foreground">{app.email}{app.phone ? ` · ${app.phone}` : ""}</p>
                      <p className="text-[11px] text-muted-foreground">Applied {new Date(app.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                    </div>

                    {app.status === "pending" && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          disabled={appActionLoading === app._id}
                          onClick={() => updateApplication(app._id, "approved")}
                          className="flex items-center gap-1.5 rounded-base border-2 border-green-300 bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-800 hover:bg-green-100 disabled:opacity-50 cursor-pointer">
                          {appActionLoading === app._id ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
                          Approve
                        </button>
                        <button
                          disabled={appActionLoading === app._id}
                          onClick={() => updateApplication(app._id, "rejected")}
                          className="flex items-center gap-1.5 rounded-base border-2 border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-800 hover:bg-red-100 disabled:opacity-50 cursor-pointer">
                          {appActionLoading === app._id ? <Loader2 className="size-3.5 animate-spin" /> : <XCircle className="size-3.5" />}
                          Reject
                        </button>
                      </div>
                    )}
                    {app.status !== "pending" && (
                      <button
                        disabled={appActionLoading === app._id}
                        onClick={() => updateApplication(app._id, app.status === "approved" ? "rejected" : "approved")}
                        className="shrink-0 rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-50 cursor-pointer">
                        {appActionLoading === app._id ? "…" : app.status === "approved" ? "Revoke Access" : "Re-approve"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {/* ── DANGER ZONE ── */}
        <div className="mt-10 rounded-[18px] border-2 border-red-200 bg-red-50 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <AlertTriangle className="size-5 text-red-600" />
                <h3 className="font-heading text-base font-bold text-red-700">Danger Zone</h3>
              </div>
              <p className="mt-1 text-sm text-red-600">
                Permanently delete all orders, partner applications and user profiles from the database. This cannot be undone.
              </p>
              {clearResult && (
                <p className={`mt-2 text-xs font-medium ${clearResult.startsWith("Error") ? "text-red-700" : "text-green-700"}`}>
                  {clearResult}
                </p>
              )}
            </div>
            <button
              onClick={() => { setClearResult(null); setShowClearConfirm(true); }}
              className="shrink-0 flex items-center gap-2 rounded-base border-2 border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <Trash2 className="size-4" />
              Clear All Test Data
            </button>
          </div>
        </div>
      </main>

      {/* Clear Test Data Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-[18px] border-2 border-red-200 bg-bw p-6 shadow-shadow">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-red-100 text-red-600">
                <AlertTriangle className="size-5" />
              </span>
              <h3 className="font-heading text-lg font-bold">Are you absolutely sure?</h3>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              This will permanently delete <strong>all orders</strong>, <strong>all partner applications</strong>, and <strong>all saved user profiles</strong> from the database. There is no way to undo this.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 rounded-base border-2 border-border bg-bw py-2 text-sm font-semibold hover:bg-muted cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={clearTestData}
                disabled={clearLoading}
                className="flex-1 flex items-center justify-center gap-2 rounded-base border-2 border-red-300 bg-red-600 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {clearLoading ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                {clearLoading ? "Deleting…" : "Yes, delete everything"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl rounded-t-[18px] rounded-b-none sm:rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow sm:p-8 my-0 sm:my-8">
            <div className="flex items-start gap-3 border-b-2 border-border pb-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold font-heading sm:text-xl">Order {selectedOrder.id}</h3>
                  <Badge variant={STATUS_CONFIG[selectedOrder.status]?.variant ?? "default"}>
                    {STATUS_CONFIG[selectedOrder.status]?.label}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Placed on {fmt(selectedOrder.createdAt)}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)}
                className="grid size-9 shrink-0 place-items-center rounded-base border-2 border-transparent hover:border-border cursor-pointer">
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 max-h-[65vh] overflow-y-auto pr-1">
              {/* Actions */}
              <div className="rounded-base border-2 border-border bg-muted/30 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Status Actions</p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_CONFIG[selectedOrder.status]?.next && (
                    <Button size="sm"
                      onClick={() => handleStatusChange(selectedOrder.id, STATUS_CONFIG[selectedOrder.status]!.next!.status)}>
                      Advance → {STATUS_CONFIG[selectedOrder.status]!.next!.label}
                    </Button>
                  )}
                  {selectedOrder.status !== "delivered" && selectedOrder.status !== "cancelled" && (
                    <button
                      onClick={() => confirm(`Cancel order ${selectedOrder.id}?`) && handleStatusChange(selectedOrder.id, "cancelled")}
                      className="rounded-base border-2 border-border bg-destructive-soft px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/20 cursor-pointer">
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>

              {/* Customer */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Customer & Delivery</h4>
                <div className="rounded-base border-2 border-border bg-bw p-4 space-y-2 text-sm">
                  {[
                    ["Name", selectedOrder.address.fullName],
                    ["Phone", selectedOrder.address.phone],
                    ["Address", selectedOrder.address.addressLine],
                    ["Location", selectedOrder.address.locationType],
                    ["Pincode", selectedOrder.address.pincode],
                    ...(selectedOrder.address.landmark ? [["Landmark", selectedOrder.address.landmark]] : []),
                    ...(selectedOrder.address.instructions ? [["Instructions", selectedOrder.address.instructions]] : []),
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <span className="text-muted-foreground shrink-0">{k}:</span>
                      <span className="font-semibold text-right">{v}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-border flex justify-end">
                    <a href={`https://www.google.com/maps?q=${selectedOrder.address.lat},${selectedOrder.address.lng}`}
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary font-semibold hover:underline">
                      <MapPin className="size-3.5" /> View on Google Maps
                    </a>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Print Items ({selectedOrder.items.length})
                </h4>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="rounded-base border-2 border-border bg-bw p-3">
                      <div className="flex justify-between font-semibold">
                        <span className="truncate pr-2 font-mono text-sm">{item.name}</span>
                        <span className="text-primary">₹{item.price}</span>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs text-muted-foreground sm:grid-cols-3">
                        {item.options.type === "document" ? (
                          <>
                            <span>{item.options.colorMode === "bw" ? "B&W" : "Color"}</span>
                            <span className="capitalize">{item.options.sides}-sided</span>
                            <span>{item.options.paperSize} · {item.options.copies} copy</span>
                            <span>{item.pages} pages</span>
                            <span className="capitalize">{item.options.binding} binding</span>
                          </>
                        ) : (
                          <>
                            <span>{item.options.photoSize}</span>
                            <span className="capitalize">{item.options.finish}</span>
                            <span>{item.options.copies} copies</span>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fee Breakdown */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Fee Breakdown</h4>
                <div className="rounded-base border-2 border-border bg-bw p-4 space-y-1.5 text-sm">
                  {(
                    [
                      ["Printing", (selectedOrder as unknown as Record<string, number>).itemsTotal],
                      ["Delivery", (selectedOrder as unknown as Record<string, number>).deliveryFee],
                      ["Platform Fee", (selectedOrder as unknown as Record<string, number>).platformFee],
                    ] as [string, number | undefined][]
                  ).filter(([, val]) => val !== undefined).map(([label, val]) => (
                    <div key={label} className="flex justify-between">
                      <span className="text-muted-foreground">{label}:</span>
                      <span>₹{Number(val)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 border-t border-border font-bold text-base">
                    <span>Total:</span>
                    <span className="text-primary font-heading">₹{selectedOrder.total}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Payment:</span>
                    <span className="font-semibold uppercase">{selectedOrder.paymentMethod} · {selectedOrder.paymentStatus}</span>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Status Timeline</h4>
                <div className="rounded-base border-2 border-border bg-bw p-4">
                  <ol className="relative border-l-2 border-border ml-2 space-y-4">
                    {selectedOrder.statusHistory.map((h, i) => (
                      <li key={i} className="ml-4">
                        <div className="absolute -left-1.5 mt-1 size-3 rounded-full border-2 border-border bg-main" />
                        <p className="text-sm font-bold">{STATUS_CONFIG[h.status]?.label ?? h.status}</p>
                        <time className="text-xs text-muted-foreground">{fmt(h.at)}</time>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end border-t-2 border-border pt-4">
              <Button variant="outline" size="sm" onClick={() => setSelectedOrder(null)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
