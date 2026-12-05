"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import confetti from "canvas-confetti";
import { QRCodeSVG } from "qrcode.react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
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
  Truck,
  User,
  X,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/misc";
import { authService, type UserProfile } from "@/lib/services/auth";
import { auth } from "@/lib/firebase";
import { adminService, type AdminStats } from "@/lib/services/admin";
import type { OrderRecord, OrderStatus } from "@/types/order";

// Partner emails — set NEXT_PUBLIC_PARTNER_EMAILS in .env.local (comma-separated)
// Falls back to NEXT_PUBLIC_ADMIN_EMAILS so super-admins can also access the partner portal
const PARTNER_EMAILS = (
  process.env.NEXT_PUBLIC_PARTNER_EMAILS ||
  process.env.NEXT_PUBLIC_ADMIN_EMAILS ||
  ""
)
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
  placed: {
    label: "Placed",
    variant: "warning",
    icon: Clock,
    next: { status: "accepted", label: "Accept Order", action: "Accept" },
  },
  accepted: {
    label: "Accepted",
    variant: "default",
    icon: CheckCircle2,
    next: { status: "printing", label: "Start Printing", action: "Print" },
  },
  printing: {
    label: "Printing",
    variant: "default",
    icon: Printer,
    next: { status: "printed", label: "Mark Printed", action: "Done Printing" },
  },
  printed: {
    label: "Printed & Packed",
    variant: "muted",
    icon: Package,
    next: { status: "out_for_delivery", label: "Send for Delivery", action: "Dispatch" },
  },
  out_for_delivery: {
    label: "Out for Delivery",
    variant: "default",
    icon: Truck,
    next: { status: "delivered", label: "Mark Delivered", action: "Deliver" },
  },
  delivered: {
    label: "Delivered",
    variant: "success",
    icon: Check,
  },
  cancelled: {
    label: "Cancelled",
    variant: "destructive",
    icon: XCircle,
  },
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export default function AdminPage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Admin login form states
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [loginTab, setLoginTab] = useState<"signin" | "register">("signin");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("tab") === "register") setLoginTab("register");
    }
  }, []);

  // Partner registration form states
  const [regName, setRegName] = useState("");
  const [regShopName, setRegShopName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);

  // Password visibility toggles
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Shop QR
  const [shopSlug, setShopSlug] = useState<string | null>(null);
  const [shopName, setShopName] = useState<string | null>(null);
  const [showQR, setShowQR] = useState(false);

  // Server-verified admin access (covers MongoDB-approved partners)
  const [serverVerified, setServerVerified] = useState<boolean | null>(null);

  // Dashboard states
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [ordersPage, setOrdersPage] = useState(1);
  const ORDERS_PER_PAGE = 10;

  // Wait for Firebase Auth to initialize before reading user
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        const current = authService.getUser();
        const profile = current ?? {
          id: firebaseUser.uid,
          email: firebaseUser.email ?? "",
          fullName: firebaseUser.displayName ?? "",
        } as UserProfile;
        setUser(profile);

        // Verify access server-side (checks env var AND MongoDB approved partners)
        try {
          const token = await firebaseUser.getIdToken();
          const res = await fetch("/api/admin/my-shop", {
            headers: { authorization: `Bearer ${token}` },
          });
          setServerVerified(res.ok);
        } catch {
          // Fall back to env-var check
          setServerVerified(
            PARTNER_EMAILS.length === 0 || PARTNER_EMAILS.includes(profile.email.toLowerCase())
          );
        }
      } else {
        setUser(null);
        setServerVerified(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isAdmin = Boolean(user) && serverVerified === true;

  // Fetch dashboard data
  const loadDashboard = async () => {
    if (!isAdmin) return;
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

  useEffect(() => {
    if (isAdmin) {
      loadDashboard();
      // Fetch the shop slug for QR code
      fetch("/api/admin/my-shop", {
        headers: { authorization: `Bearer ${authService.getToken()}` },
      })
        .then((r) => r.json())
        .then((j: { shopSlug?: string; shopName?: string }) => {
          if (j.shopSlug) setShopSlug(j.shopSlug);
          if (j.shopName) setShopName(j.shopName);
        })
        .catch(() => {});
    }
  }, [isAdmin, selectedStatus]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!isAdmin) return;
    const timer = setInterval(() => loadDashboard(), 1_000);
    return () => clearInterval(timer);
  }, [isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle Admin Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);
    setLoginSuccess(null);

    const res = await authService.signInWithEmail(adminEmail, adminPassword);
    setIsLoggingIn(false);

    if (!res.ok) {
      setLoginError(res.error || "Login failed");
      return;
    }

    const email = res.data.user.email.toLowerCase();
    if (PARTNER_EMAILS.length > 0 && !PARTNER_EMAILS.includes(email)) {
      // Check server-side (approved partner apps) — just let the page re-render; isAdmin check will handle it
    }

    setUser(res.data.user);
  };

  const handleForgotPassword = async () => {
    if (!adminEmail) {
      setLoginError("Enter your email address first, then click Forgot password.");
      return;
    }
    setIsSendingReset(true);
    setLoginError(null);
    const res = await authService.sendPasswordReset(adminEmail);
    setIsSendingReset(false);
    if (res.ok) {
      setLoginSuccess(`Password reset link sent to ${adminEmail}. Check your inbox.`);
    } else {
      setLoginError(res.error);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);
    setRegError(null);
    setRegSuccess(null);

    if (!regName || !regShopName || !regEmail || !regPassword) {
      setRegError("Please fill in all required fields.");
      setIsRegistering(false);
      return;
    }

    // Create Firebase account
    const signupRes = await authService.signUp({
      fullName: regName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
    });

    if (!signupRes.ok) {
      setRegError(signupRes.error);
      setIsRegistering(false);
      return;
    }

    // Submit partner application to MongoDB
    try {
      const res = await fetch("/api/admin/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: regName, shopName: regShopName, email: regEmail, phone: regPhone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || "Failed to submit application.");
      } else {
        // Confetti burst
        const end = Date.now() + 2500;
        const colors = ["#6366f1", "#a5b4fc", "#fbbf24", "#34d399", "#f472b6"];
        const frame = () => {
          confetti({ particleCount: 6, angle: 60, spread: 55, origin: { x: 0 }, colors });
          confetti({ particleCount: 6, angle: 120, spread: 55, origin: { x: 1 }, colors });
          if (Date.now() < end) requestAnimationFrame(frame);
        };
        frame();
        setRegSuccess(
          "Account created and application submitted! You will receive access once a super-admin approves your application.",
        );
      }
    } catch {
      setRegError("Failed to submit application. Please try again.");
    }

    // Sign out — they can't access the dashboard until approved
    await authService.signOut();
    setIsRegistering(false);
  };

  // Status transition handler
  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setActionError(null);
    setActionSuccess(null);

    const res = await adminService.updateStatus(orderId, nextStatus);
    if (!res.ok) {
      setActionError(res.error || "Failed to update status");
      return;
    }

    setActionSuccess(`Order ${orderId} updated to ${STATUS_CONFIG[nextStatus].label}`);
    // Update local state
    startTransition(() => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
    });

    // Refresh stats
    loadDashboard();
  };

  // Filter orders by search query
  const filteredOrders = orders.filter((o) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      o.id.toLowerCase().includes(q) ||
      o.address.fullName.toLowerCase().includes(q) ||
      o.address.phone.includes(q) ||
      o.address.pincode.includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  });

  const totalOrderPages = Math.ceil(filteredOrders.length / ORDERS_PER_PAGE);
  const pagedOrders = filteredOrders.slice((ordersPage - 1) * ORDERS_PER_PAGE, ordersPage * ORDERS_PER_PAGE);

  if (loading || (user && serverVerified === null)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  // Logged in via Firebase but not an approved partner → show pending state
  if (user && serverVerified === false) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[18px] border-2 border-border bg-bw p-6 shadow-shadow sm:p-8 text-center">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-full border-2 border-yellow-200 bg-yellow-50">
            <Clock className="size-7 text-yellow-500" />
          </div>
          <h2 className="text-xl font-bold font-heading">Awaiting Approval</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your partner account (<span className="font-medium text-foreground">{user.email}</span>) has been registered but is pending super-admin approval.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">You will be notified once access is granted. Please try again after approval.</p>
          <button
            onClick={async () => { await authService.signOut(); setUser(null); setServerVerified(null); }}
            className="mt-6 flex items-center gap-2 mx-auto rounded-base border-2 border-border bg-bw px-4 py-2 text-sm font-semibold hover:bg-muted"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </div>
    );
  }

  // If NOT Admin, render Admin Login / Register Card
  if (!isAdmin) {
    const inputCls = "w-full rounded-base border-2 border-border bg-bw px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-main";
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[18px] border-2 border-border bg-bw p-6 shadow-shadow sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <span className="rounded-base border-2 border-border bg-main px-3 py-1 text-xs font-bold uppercase tracking-wider text-mtext shadow-sm">
              Partner Hub
            </span>
            <Link href="/" className="text-sm font-semibold text-muted-foreground hover:text-text hover:underline">
              ← Back to Site
            </Link>
          </div>

          {/* Tabs */}
          <div className="mb-6 flex gap-1 rounded-base border-2 border-border bg-muted p-1">
            <button
              type="button"
              onClick={() => { setLoginTab("signin"); setLoginError(null); setLoginSuccess(null); }}
              className={`flex-1 rounded py-1.5 text-sm font-semibold transition-colors ${loginTab === "signin" ? "bg-bw shadow-sm" : "text-muted-foreground hover:text-text"}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setLoginTab("register"); setRegError(null); setRegSuccess(null); }}
              className={`flex-1 rounded py-1.5 text-sm font-semibold transition-colors ${loginTab === "register" ? "bg-bw shadow-sm" : "text-muted-foreground hover:text-text"}`}
            >
              Register as Partner
            </button>
          </div>

          {loginTab === "signin" ? (
            <>
              <h1 className="text-2xl font-bold font-heading">Admin Sign In</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Sign in with your partner credentials to manage orders.
              </p>

              {loginError && (
                <div className="mt-4 flex items-center gap-2 rounded-base border-2 border-border bg-destructive-soft p-3 text-sm font-medium">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}
              {loginSuccess && (
                <div className="mt-4 flex items-center gap-2 rounded-base border-2 border-border bg-green-50 p-3 text-sm font-medium text-green-800">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>{loginSuccess}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-6 grid gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1" htmlFor="admin-email">Email</label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="partner@example.com"
                    className={inputCls}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-sm font-semibold" htmlFor="admin-password">Password</label>
                    <button
                      type="button"
                      disabled={isSendingReset}
                      onClick={handleForgotPassword}
                      className="text-[13px] font-medium text-ink hover:underline disabled:opacity-50"
                    >
                      {isSendingReset ? "Sending…" : "Forgot password?"}
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="admin-password"
                      type={showLoginPassword ? "text" : "password"}
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`${inputCls} pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((s) => !s)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-text"
                      tabIndex={-1}
                      aria-label={showLoginPassword ? "Hide password" : "Show password"}
                    >
                      {showLoginPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full mt-2" disabled={isLoggingIn}>
                  {isLoggingIn && <Loader2 className="size-4 animate-spin" />}
                  Sign in to Dashboard
                </Button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold font-heading">Partner Registration</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Create an account. A super-admin will review and approve your access.
              </p>

              {regError && (
                <div className="mt-4 flex items-center gap-2 rounded-base border-2 border-border bg-destructive-soft p-3 text-sm font-medium">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{regError}</span>
                </div>
              )}
              {regSuccess && (
                <div className="mt-4 rounded-base border-2 border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800">
                  {regSuccess}
                </div>
              )}

              {!regSuccess && (
                <form onSubmit={handleRegister} className="mt-6 grid gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-1" htmlFor="reg-name">Your Name *</label>
                    <input id="reg-name" type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Full name" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1" htmlFor="reg-shop">Shop / Business Name *</label>
                    <input id="reg-shop" type="text" required value={regShopName} onChange={(e) => setRegShopName(e.target.value)} placeholder="Quick Print Center" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1" htmlFor="reg-email">Email *</label>
                    <input id="reg-email" type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1" htmlFor="reg-phone">Phone</label>
                    <input id="reg-phone" type="tel" value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="+91 9876543210" className={inputCls} />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-1" htmlFor="reg-password">Password *</label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showRegPassword ? "text" : "password"}
                        required
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`${inputCls} pr-10`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((s) => !s)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-text"
                        tabIndex={-1}
                        aria-label={showRegPassword ? "Hide password" : "Show password"}
                      >
                        {showRegPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                    {/* Password strength indicator */}
                    {regPassword.length > 0 && (() => {
                      const len = regPassword.length;
                      const hasUpper = /[A-Z]/.test(regPassword);
                      const hasNum = /[0-9]/.test(regPassword);
                      const hasSpecial = /[^A-Za-z0-9]/.test(regPassword);
                      const score = (len >= 6 ? 1 : 0) + (len >= 10 ? 1 : 0) + (hasUpper ? 1 : 0) + (hasNum ? 1 : 0) + (hasSpecial ? 1 : 0);
                      const levels = [
                        { label: "Too short", color: "bg-red-400" },
                        { label: "Weak", color: "bg-orange-400" },
                        { label: "Fair", color: "bg-yellow-400" },
                        { label: "Good", color: "bg-blue-400" },
                        { label: "Strong", color: "bg-green-500" },
                        { label: "Very strong", color: "bg-green-600" },
                      ];
                      const { label, color } = levels[Math.min(score, 5)];
                      return (
                        <div className="mt-2">
                          <div className="flex gap-1">
                            {[1,2,3,4,5].map((i) => (
                              <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i <= score ? color : "bg-muted"}`} />
                            ))}
                          </div>
                          <p className={`mt-1 text-xs font-medium ${score <= 1 ? "text-red-500" : score <= 2 ? "text-orange-500" : score <= 3 ? "text-yellow-600" : "text-green-600"}`}>
                            {label}
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                  <Button type="submit" size="lg" className="w-full mt-2" disabled={isRegistering}>
                    {isRegistering && <Loader2 className="size-4 animate-spin" />}
                    Submit Application
                  </Button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // Calculate active orders count
  const activeOrdersCount =
    (stats?.byStatus.placed || 0) +
    (stats?.byStatus.accepted || 0) +
    (stats?.byStatus.printing || 0) +
    (stats?.byStatus.out_for_delivery || 0);

  return (
    <div className="min-h-screen pb-16">
      {/* Top Admin Navbar */}
      <header className="sticky top-0 z-40 border-b-2 border-border bg-bw/90 backdrop-blur-md px-4 sm:px-6">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" target="_blank" rel="noopener noreferrer" className="font-heading text-xl font-bold tracking-tight">
              Printora<span className="text-primary">.</span>
            </Link>
            <span className="rounded-base border-2 border-border bg-main px-2.5 py-0.5 text-xs font-heading uppercase text-mtext shadow-sm">
              Admin & Partner Hub
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={loadDashboard}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted neo-press"
              title="Refresh dashboard"
            >
              <RefreshCw className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="hidden sm:flex items-center gap-1 rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted"
            >
              View Store <ExternalLink className="size-3" />
            </Link>

            <div className="flex items-center gap-2 border-l-2 border-border pl-2 sm:pl-3">
              <span className="hidden sm:inline text-xs font-medium text-muted-foreground">
                <User className="inline size-3.5 mr-1" />
                {user?.fullName || user?.email}
              </span>
              <button
                onClick={async () => {
                  await authService.signOut();
                  setUser(null);
                }}
                className="flex items-center gap-1 rounded-base border-2 border-border bg-destructive-soft px-2.5 py-1 text-xs font-semibold hover:bg-destructive/20 text-destructive"
                title="Sign out of Admin"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Toast alerts */}
        {actionSuccess && (
          <div className="mb-6 flex items-center justify-between rounded-base border-2 border-border bg-success-soft p-3.5 text-sm font-semibold shadow-shadow">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-5" />
              <span>{actionSuccess}</span>
            </div>
            <button onClick={() => setActionSuccess(null)} className="cursor-pointer">
              <X className="size-4" />
            </button>
          </div>
        )}
        {actionError && (
          <div className="mb-6 flex items-center justify-between rounded-base border-2 border-border bg-destructive-soft p-3.5 text-sm font-semibold shadow-shadow">
            <div className="flex items-center gap-2">
              <AlertCircle className="size-5" />
              <span>{actionError}</span>
            </div>
            <button onClick={() => setActionError(null)} className="cursor-pointer">
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Overview Stats Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          <div className="rounded-[16px] border-2 border-border bg-bw p-4 sm:p-5 shadow-shadow">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider">Total Revenue</span>
              <div className="grid size-8 place-items-center rounded-base border-2 border-border bg-primary-soft">
                <IndianRupee className="size-4 text-primary" />
              </div>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold font-heading">
              ₹{stats ? stats.totalRevenue.toLocaleString("en-IN") : 0}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Paid & COD completed</p>
          </div>

          <div className="rounded-[16px] border-2 border-border bg-bw p-4 sm:p-5 shadow-shadow">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider">All Orders</span>
              <div className="grid size-8 place-items-center rounded-base border-2 border-border bg-main">
                <Package className="size-4 text-mtext" />
              </div>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold font-heading">{stats?.totalOrders ?? 0}</p>
            <p className="mt-1 text-xs text-muted-foreground">Lifetime volume</p>
          </div>

          <div className="rounded-[16px] border-2 border-border bg-bw p-4 sm:p-5 shadow-shadow">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider">In Progress</span>
              <div className="grid size-8 place-items-center rounded-base border-2 border-border bg-warning-soft">
                <Printer className="size-4 text-warning" />
              </div>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold font-heading">{activeOrdersCount}</p>
            <p className="mt-1 text-xs text-muted-foreground">Needs print / delivery</p>
          </div>

          <div className="rounded-[16px] border-2 border-border bg-bw p-4 sm:p-5 shadow-shadow">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider">Customers</span>
              <div className="grid size-8 place-items-center rounded-base border-2 border-border bg-bw">
                <User className="size-4 text-primary" />
              </div>
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold font-heading">{stats?.totalUsers ?? 0}</p>
            <p className="mt-1 text-xs text-muted-foreground">Registered accounts</p>
          </div>
        </div>

        {/* Shop QR Code Card */}
        {shopSlug && (
          <div className="mt-5 rounded-[18px] border-2 border-border bg-bw p-4 sm:p-6 shadow-shadow">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-bold font-heading text-lg">Shop QR Code</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Generate your unique QR code and paste it outside your shop.<br />
                  Customers who scan it will have their orders sent directly to your panel.
                </p>
              </div>
              {!showQR && (
                <button
                  onClick={() => setShowQR(true)}
                  className="shrink-0 inline-flex items-center gap-2 rounded-base border-2 border-border bg-primary px-5 py-2.5 text-sm font-bold text-mtext hover:opacity-90 neo-press"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                  </svg>
                  Generate QR Code
                </button>
              )}
            </div>

            {showQR && (
              <div className="mt-6 flex flex-col items-center gap-6">
                {/* QR Code display */}
                <div className="flex flex-col items-center gap-3">
                  <div className="rounded-2xl border-4 border-border bg-white p-5 shadow-shadow" id="qr-wrapper">
                    <QRCodeSVG
                      value={`${typeof window !== "undefined" ? window.location.origin : "https://printora.vercel.app"}/order?shop=${shopSlug}`}
                      size={200}
                      bgColor="#ffffff"
                      fgColor="#18181b"
                      level="H"
                      includeMargin={false}
                      className="shop-qr-svg"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground font-medium">Scan to place an order at this shop</p>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => {
                      const svg = document.querySelector(".shop-qr-svg") as SVGSVGElement | null;
                      if (!svg) return;
                      const svgData = new XMLSerializer().serializeToString(svg);
                      const qrImg = new Image();
                      qrImg.onload = () => {
                        const W = 800, H = 1240;
                        const canvas = document.createElement("canvas");
                        canvas.width = W; canvas.height = H;
                        const ctx = canvas.getContext("2d");
                        if (!ctx) return;

                        const GREEN = "#22c55e";
                        const DARK_GREEN = "#15803d";
                        const OLIVE = "#65a30d";

                        // ── Helper: rounded rect path ──
                        function rr(x: number, y: number, w: number, h: number, r: number) {
                          ctx!.beginPath();
                          ctx!.moveTo(x+r,y); ctx!.lineTo(x+w-r,y); ctx!.quadraticCurveTo(x+w,y,x+w,y+r);
                          ctx!.lineTo(x+w,y+h-r); ctx!.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
                          ctx!.lineTo(x+r,y+h); ctx!.quadraticCurveTo(x,y+h,x,y+h-r);
                          ctx!.lineTo(x,y+r); ctx!.quadraticCurveTo(x,y,x+r,y);
                          ctx!.closePath();
                        }

                        // ══ WHITE CARD BACKGROUND ══
                        ctx.fillStyle = "#f8fafc";
                        ctx.fillRect(0, 0, W, H);

                        // ══ DARK HEADER ══
                        const hH = 300;
                        ctx.fillStyle = "#0f172a";
                        ctx.fillRect(0, 0, W, hH);

                        // Dot-grid texture on header
                        ctx.fillStyle = "rgba(255,255,255,0.045)";
                        for (let gx = 18; gx < W; gx += 24) for (let gy = 18; gy < hH; gy += 24) {
                          ctx.beginPath(); ctx.arc(gx,gy,2,0,Math.PI*2); ctx.fill();
                        }

                        // Top-right angular green corner decoration
                        ctx.fillStyle = OLIVE;
                        ctx.beginPath(); ctx.moveTo(W,0); ctx.lineTo(W-130,0); ctx.lineTo(W,140); ctx.closePath(); ctx.fill();
                        ctx.fillStyle = GREEN;
                        ctx.beginPath(); ctx.moveTo(W,0); ctx.lineTo(W-80,0); ctx.lineTo(W,86); ctx.closePath(); ctx.fill();
                        ctx.fillStyle = "#bbf7d0";
                        ctx.beginPath(); ctx.moveTo(W,0); ctx.lineTo(W-38,0); ctx.lineTo(W,40); ctx.closePath(); ctx.fill();

                        // ── "B S" Logo ──
                        const logoY = 44;
                        // "B" block
                        ctx.fillStyle = "#1e293b";
                        rr(W/2 - 82, logoY, 72, 80, 10); ctx.fill();
                        ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.lineWidth = 1.5; ctx.stroke();
                        // Pixel-art dots inside B box
                        ctx.fillStyle = "rgba(255,255,255,0.08)";
                        for (let px = W/2-78; px < W/2-14; px+=10) for (let py = logoY+6; py < logoY+74; py+=10) {
                          ctx.fillRect(px,py,7,7);
                        }
                        ctx.fillStyle = "#ffffff";
                        ctx.font = "bold 58px Arial Black, sans-serif"; ctx.textAlign = "center";
                        ctx.fillText("B", W/2 - 46, logoY + 60);
                        // "S" with leaf accent
                        ctx.fillStyle = GREEN;
                        ctx.font = "bold 58px Arial Black, sans-serif";
                        ctx.fillText("S", W/2 + 36, logoY + 60);
                        // small leaf dot on S
                        ctx.fillStyle = OLIVE;
                        ctx.beginPath(); ctx.arc(W/2+56, logoY+8, 7, 0, Math.PI*2); ctx.fill();
                        ctx.fillStyle = GREEN;
                        ctx.beginPath(); ctx.arc(W/2+56, logoY+8, 4, 0, Math.PI*2); ctx.fill();

                        // "BLOOMSTACK" wordmark
                        ctx.textAlign = "left";
                        ctx.font = "bold 34px Arial Black, sans-serif";
                        const bw = ctx.measureText("BLOOM").width;
                        const sw = ctx.measureText("STACK").width;
                        const startX = W/2 - (bw+sw)/2;
                        ctx.fillStyle = "#ffffff"; ctx.fillText("BLOOM", startX, logoY+108);
                        ctx.fillStyle = GREEN; ctx.fillText("STACK", startX+bw, logoY+108);

                        // "——— Accepted Here ———"
                        ctx.textAlign = "center";
                        ctx.font = "20px Arial, sans-serif";
                        ctx.fillStyle = "rgba(255,255,255,0.65)";
                        ctx.fillText("Accepted Here", W/2, logoY+148);
                        ctx.strokeStyle = "rgba(255,255,255,0.25)"; ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.moveTo(W/2-170,logoY+138); ctx.lineTo(W/2-88,logoY+138); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(W/2+88,logoY+138); ctx.lineTo(W/2+170,logoY+138); ctx.stroke();

                        // ══ GREEN SHOP NAME PILL (overlapping header bottom) ══
                        const pillY = hH - 36;
                        const pillH2 = 72;
                        const pillMx = 32;
                        const pillW2 = W - pillMx*2;
                        const pgr = ctx.createLinearGradient(pillMx, pillY, pillMx+pillW2, pillY);
                        pgr.addColorStop(0, DARK_GREEN); pgr.addColorStop(1, GREEN);
                        rr(pillMx, pillY, pillW2, pillH2, pillH2/2);
                        ctx.fillStyle = pgr; ctx.fill();

                        // Shop icon (draw simple store shape)
                        const ix = pillMx + 28, iy = pillY + pillH2/2;
                        ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.lineJoin = "round";
                        // Roof
                        ctx.beginPath(); ctx.moveTo(ix-18,iy-2); ctx.lineTo(ix,iy-16); ctx.lineTo(ix+18,iy-2); ctx.closePath(); ctx.fill();
                        // Body
                        ctx.fillRect(ix-14,iy-2,28,18);
                        // Door
                        ctx.fillStyle = pgr; ctx.fillRect(ix-6,iy+4,12,12);

                        // Vertical separator line
                        ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.moveTo(pillMx+62,pillY+14); ctx.lineTo(pillMx+62,pillY+pillH2-14); ctx.stroke();

                        // Shop name text
                        const name = shopName || shopSlug || "My Shop";
                        const nfs = name.length > 22 ? 24 : name.length > 14 ? 28 : 32;
                        ctx.font = `bold ${nfs}px Arial Black, sans-serif`;
                        ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
                        ctx.fillText(name, W/2 + 20, pillY + 46);

                        // ══ "Scan & Print" with corner brackets ══
                        const spY = pillY + pillH2 + 42;
                        ctx.font = "bold 38px Arial, sans-serif";
                        ctx.fillStyle = "#1e293b"; ctx.textAlign = "center";
                        ctx.fillText("Scan & Print", W/2, spY + 44);
                        const spTW = ctx.measureText("Scan & Print").width;
                        // Corner L-brackets around text
                        const bL = 22, bOff = 18;
                        const bx1 = W/2 - spTW/2 - bOff, bx2 = W/2 + spTW/2 + bOff;
                        const by1 = spY+10, by2 = spY+54;
                        ctx.strokeStyle = GREEN; ctx.lineWidth = 4.5; ctx.lineCap = "square";
                        // top-left
                        ctx.beginPath(); ctx.moveTo(bx1+bL,by1); ctx.lineTo(bx1,by1); ctx.lineTo(bx1,by1+bL); ctx.stroke();
                        // top-right
                        ctx.beginPath(); ctx.moveTo(bx2-bL,by1); ctx.lineTo(bx2,by1); ctx.lineTo(bx2,by1+bL); ctx.stroke();
                        // bottom-left
                        ctx.beginPath(); ctx.moveTo(bx1+bL,by2); ctx.lineTo(bx1,by2); ctx.lineTo(bx1,by2-bL); ctx.stroke();
                        // bottom-right
                        ctx.beginPath(); ctx.moveTo(bx2-bL,by2); ctx.lineTo(bx2,by2); ctx.lineTo(bx2,by2-bL); ctx.stroke();

                        // ══ QR CODE CARD ══
                        const qrSize = 420;
                        const qrPad = 22;
                        const qCW = qrSize + qrPad*2, qCH = qrSize + qrPad*2;
                        const qCX = (W-qCW)/2, qCY = spY + 80;
                        // Card bg
                        rr(qCX, qCY, qCW, qCH, 20);
                        ctx.fillStyle = "#ffffff"; ctx.fill();
                        ctx.strokeStyle = GREEN; ctx.lineWidth = 3; ctx.stroke();
                        // QR image
                        ctx.drawImage(qrImg, qCX+qrPad, qCY+qrPad, qrSize, qrSize);
                        // Corner scan viewfinder brackets (outside card)
                        const vcL = 44, vcT = 7, vcO = 16;
                        ctx.strokeStyle = GREEN; ctx.lineWidth = vcT; ctx.lineCap = "round";
                        ([
                          [qCX-vcO, qCY-vcO, 1, 1],
                          [qCX+qCW+vcO, qCY-vcO, -1, 1],
                          [qCX-vcO, qCY+qCH+vcO, 1, -1],
                          [qCX+qCW+vcO, qCY+qCH+vcO, -1, -1],
                        ] as [number,number,number,number][]).forEach(([vx,vy,dx,dy]) => {
                          ctx.beginPath(); ctx.moveTo(vx+dx*vcL,vy); ctx.lineTo(vx,vy); ctx.lineTo(vx,vy+dy*vcL); ctx.stroke();
                        });

                        // ══ URL PILL ══
                        const urlY = qCY + qCH + 30;
                        const uPW = 340, uPH = 48;
                        const uPX = (W-uPW)/2;
                        rr(uPX, urlY, uPW, uPH, uPH/2);
                        ctx.fillStyle = "#f0fdf4"; ctx.fill();
                        ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.stroke();
                        // Globe circle icon
                        ctx.strokeStyle = "#16a34a"; ctx.lineWidth = 2;
                        ctx.beginPath(); ctx.arc(uPX+28, urlY+24, 12, 0, Math.PI*2); ctx.stroke();
                        ctx.beginPath(); ctx.ellipse(uPX+28, urlY+24, 6, 12, 0, 0, Math.PI*2); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(uPX+16,urlY+24); ctx.lineTo(uPX+40,urlY+24); ctx.stroke();
                        ctx.font = "bold 20px Arial, sans-serif";
                        ctx.fillStyle = "#1e293b"; ctx.textAlign = "left";
                        ctx.fillText("www.bloomstack.in", uPX+48, urlY+32);

                        // ══ ICONS ROW ══
                        const icY = urlY + uPH + 36;
                        const colW = W/3;
                        const icData = [
                          { emoji: "🖨️", label: "PRINT", color: "#1e293b" },
                          { emoji: "📄", label: "DELIVER", color: "#1e293b" },
                          { emoji: "⚡", label: "FAST", color: GREEN },
                        ];
                        ctx.textAlign = "center";
                        icData.forEach((ic, i) => {
                          const cx = colW*i + colW/2;
                          ctx.font = "42px Arial";
                          ctx.fillStyle = "#000";
                          ctx.fillText(ic.emoji, cx, icY+46);
                          ctx.font = `bold 18px Arial Black, sans-serif`;
                          ctx.fillStyle = ic.color;
                          ctx.fillText(ic.label, cx, icY+78);
                          // vertical divider
                          if (i < 2) {
                            ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5;
                            ctx.beginPath(); ctx.moveTo(colW*(i+1),icY+8); ctx.lineTo(colW*(i+1),icY+84); ctx.stroke();
                          }
                        });

                        // ══ FOOTER ══
                        const ftY = icY + 100;
                        ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.moveTo(60,ftY); ctx.lineTo(W/2-120,ftY); ctx.stroke();
                        ctx.beginPath(); ctx.moveTo(W/2+120,ftY); ctx.lineTo(W-60,ftY); ctx.stroke();
                        ctx.font = "16px Arial, sans-serif"; ctx.fillStyle = "#94a3b8"; ctx.textAlign = "center";
                        ctx.fillText("Powered by Bloomstack", W/2, ftY+22);

                        // ══ BOTTOM CORNER GREEN DECORATIONS ══
                        // bottom-left
                        ctx.fillStyle = OLIVE;
                        ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(120,H); ctx.lineTo(0,H-140); ctx.closePath(); ctx.fill();
                        ctx.fillStyle = GREEN;
                        ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(78,H); ctx.lineTo(0,H-90); ctx.closePath(); ctx.fill();
                        ctx.fillStyle = "#bbf7d0";
                        ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(40,H); ctx.lineTo(0,H-46); ctx.closePath(); ctx.fill();
                        // bottom-right
                        ctx.fillStyle = OLIVE;
                        ctx.beginPath(); ctx.moveTo(W,H); ctx.lineTo(W-120,H); ctx.lineTo(W,H-140); ctx.closePath(); ctx.fill();
                        ctx.fillStyle = GREEN;
                        ctx.beginPath(); ctx.moveTo(W,H); ctx.lineTo(W-78,H); ctx.lineTo(W,H-90); ctx.closePath(); ctx.fill();
                        ctx.fillStyle = "#bbf7d0";
                        ctx.beginPath(); ctx.moveTo(W,H); ctx.lineTo(W-40,H); ctx.lineTo(W,H-46); ctx.closePath(); ctx.fill();
                        // dot grid bottom-right
                        ctx.fillStyle = "rgba(0,0,0,0.055)";
                        for (let gx2=W-180; gx2<W-16; gx2+=18) for (let gy2=H-220; gy2<H-130; gy2+=18) {
                          ctx.beginPath(); ctx.arc(gx2,gy2,2.5,0,Math.PI*2); ctx.fill();
                        }

                        const a = document.createElement("a");
                        a.href = canvas.toDataURL("image/png");
                        a.download = `${shopSlug || "shop"}-qr-poster.png`;
                        a.click();
                      };
                      qrImg.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
                    }}
                    className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-primary px-5 py-2.5 text-sm font-bold text-mtext hover:opacity-90 neo-press"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                    </svg>
                    Download QR
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/order?shop=${shopSlug}`).catch(() => {});
                    }}
                    className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-bw px-5 py-2.5 text-sm font-semibold hover:bg-muted neo-press"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                    Copy Link
                  </button>
                  <button
                    onClick={() => setShowQR(false)}
                    className="inline-flex items-center gap-2 rounded-base border-2 border-border bg-bw px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted neo-press"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Orders Header & Search Controls */}
        <div className="mt-8 rounded-[18px] border-2 border-border bg-bw p-4 sm:p-6 shadow-shadow">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold font-heading">Print Orders</h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Manage incoming orders, advance statuses, and coordinate with delivery.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search ID, customer, phone..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setOrdersPage(1); }}
                className="w-full rounded-base border-2 border-border bg-bw pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-main"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-text"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Status Tabs Filter */}
          <div className="mt-5 flex flex-wrap gap-1.5 border-b-2 border-border pb-4">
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
              <button
                key={tab.id}
                onClick={() => { setSelectedStatus(tab.id); setOrdersPage(1); }}
                className={`flex items-center gap-1.5 rounded-full border-2 border-border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  selectedStatus === tab.id
                    ? "bg-main text-mtext shadow-sm"
                    : "bg-bw text-muted-foreground hover:bg-muted hover:text-text"
                }`}
              >
                <span>{tab.label}</span>
                <span className="rounded-full bg-bw/80 px-1.5 py-0.2 text-[10px] text-text font-bold">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Orders Table / Cards */}
          <div className="mt-4">
            {filteredOrders.length === 0 ? (
              <div className="py-12 text-center">
                <Package className="mx-auto size-10 text-muted-foreground opacity-50" />
                <p className="mt-3 text-base font-semibold">No orders found</p>
                <p className="text-xs text-muted-foreground">
                  {searchQuery ? "Try clearing your search query" : "No orders under this status category"}
                </p>
              </div>
            ) : (
              <div className="divide-y-2 divide-border">
                {pagedOrders.map((order) => {
                  const statusConf = STATUS_CONFIG[order.status] || STATUS_CONFIG.placed;
                  const StatusIcon = statusConf.icon;
                  const nextAction = statusConf.next;

                  return (
                    <div
                      key={order.id}
                      className="flex flex-col gap-3 py-4 transition-colors hover:bg-muted/20 lg:flex-row lg:items-center lg:justify-between"
                    >
                      {/* Left: ID & Customer */}
                      <div className="grid gap-1 min-w-[220px]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold">{order.id}</span>
                          <Badge variant={statusConf.variant} className="gap-1 text-[11px]">
                            <StatusIcon className="size-3" />
                            {statusConf.label}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </div>
                      </div>

                      {/* Middle: Customer & Address */}
                      <div className="grid gap-1 flex-1 text-sm">
                        <div className="flex items-center gap-2 font-medium">
                          <User className="size-3.5 text-muted-foreground" />
                          <span>{order.address.fullName}</span>
                          <a
                            href={`tel:${order.address.phone}`}
                            className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-mono"
                          >
                            <Phone className="size-3" />
                            {order.address.phone}
                          </a>
                        </div>
                        <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="size-3.5 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">
                            {order.address.addressLine} ({order.address.locationType}) · {order.address.pincode}
                          </span>
                        </div>
                      </div>

                      {/* Middle-Right: Items & Total */}
                      <div className="grid gap-1 text-sm min-w-[160px]">
                        <div className="flex items-center gap-1.5 text-xs font-semibold flex-wrap">
                          <FileText className="size-3.5 text-muted-foreground shrink-0" />
                          <span>
                            {order.items.length} {order.items.length === 1 ? "file" : "files"} (
                            {order.items.reduce((acc, it) => acc + (it.pages || 0), 0)} pages)
                          </span>
                          {order.items.some((it) => it.fileUrl) && (
                            <span className="flex gap-1 flex-wrap">
                              {order.items.filter((it) => it.fileUrl).map((it, i) => (
                                <a
                                  key={i}
                                  href={it.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-0.5 rounded bg-primary px-1.5 py-0.5 text-[10px] font-bold text-mtext hover:opacity-80"
                                  title={it.name}
                                >
                                  <Printer className="size-2.5" />
                                  {i + 1}
                                </a>
                              ))}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold font-heading">
                            ₹{order.items.reduce((s, i) => s + (i.price ?? 0), 0)}
                          </span>
                          <span className="text-[10px] text-muted-foreground">printing</span>
                          <span
                            className={`rounded-sm px-1.5 py-0.5 text-[10px] uppercase font-bold ${
                              order.paymentStatus === "paid"
                                ? "bg-success-soft text-text"
                                : order.paymentMethod === "cod"
                                ? "bg-primary-soft text-text"
                                : "bg-warning-soft text-text"
                            }`}
                          >
                            {order.paymentMethod.toUpperCase()} · {order.paymentStatus}
                          </span>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0">
                        {/* Open file in new tab */}
                        {order.items.filter((it) => it.fileUrl).map((it, i) => (
                          <a
                            key={i}
                            href={it.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 rounded-base border-2 border-border bg-primary px-3 py-1.5 text-xs font-bold text-mtext hover:opacity-90 h-8"
                            title={`Open ${it.name}`}
                          >
                            <Printer className="size-3" />
                            {order.items.length > 1 ? `File ${i + 1}` : "Open File"}
                          </a>
                        ))}

                        {nextAction && (
                          <Button
                            size="sm"
                            className="text-xs h-8"
                            onClick={() => handleStatusChange(order.id, nextAction.status)}
                          >
                            {nextAction.action}
                          </Button>
                        )}

                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted neo-press cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalOrderPages > 1 && (
              <div className="mt-4 flex items-center justify-between border-t-2 border-border pt-4">
                <p className="text-xs text-muted-foreground">
                  Showing {(ordersPage - 1) * ORDERS_PER_PAGE + 1}–{Math.min(ordersPage * ORDERS_PER_PAGE, filteredOrders.length)} of {filteredOrders.length} orders
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setOrdersPage((p) => Math.max(1, p - 1))}
                    disabled={ordersPage === 1}
                    className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    ← Prev
                  </button>
                  {Array.from({ length: totalOrderPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalOrderPages || Math.abs(p - ordersPage) <= 1)
                    .reduce<(number | "…")[]>((acc, p, idx, arr) => {
                      if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push("…");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, i) =>
                      p === "…" ? (
                        <span key={`ellipsis-${i}`} className="px-1 text-xs text-muted-foreground">…</span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => setOrdersPage(p as number)}
                          className={`min-w-[32px] rounded-base border-2 border-border px-2 py-1.5 text-xs font-semibold cursor-pointer ${
                            ordersPage === p ? "bg-main text-mtext" : "bg-bw hover:bg-muted"
                          }`}
                        >
                          {p}
                        </button>
                      )
                    )}
                  <button
                    onClick={() => setOrdersPage((p) => Math.min(totalOrderPages, p + 1))}
                    disabled={ordersPage === totalOrderPages}
                    className="rounded-base border-2 border-border bg-bw px-3 py-1.5 text-xs font-semibold hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-overlay/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-t-[18px] rounded-b-none sm:rounded-[18px] border-2 border-border bg-bw p-5 shadow-shadow sm:p-8 my-0 sm:my-8">
            {/* Header */}
            <div className="flex items-start gap-3 border-b-2 border-border pb-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold font-heading sm:text-xl">Order {selectedOrder.id}</h3>
                  <Badge variant={STATUS_CONFIG[selectedOrder.status]?.variant || "default"}>
                    {STATUS_CONFIG[selectedOrder.status]?.label}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Placed on {formatDate(selectedOrder.createdAt)}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="grid size-9 shrink-0 place-items-center rounded-base border-2 border-transparent hover:border-border cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 max-h-[65vh] overflow-y-auto pr-1 sm:pr-2">
              {/* Status Advancement Actions */}
              <div className="rounded-base border-2 border-border bg-muted/30 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Workflow Status Actions
                </p>
                <div className="flex flex-wrap gap-2">
                  {STATUS_CONFIG[selectedOrder.status]?.next && (
                    <Button
                      size="sm"
                      onClick={() =>
                        handleStatusChange(
                          selectedOrder.id,
                          STATUS_CONFIG[selectedOrder.status]!.next!.status
                        )
                      }
                    >
                      Advance to: {STATUS_CONFIG[selectedOrder.status]!.next!.label}
                    </Button>
                  )}

                  {selectedOrder.status !== "delivered" && selectedOrder.status !== "cancelled" && (
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to cancel order ${selectedOrder.id}?`)) {
                          handleStatusChange(selectedOrder.id, "cancelled");
                        }
                      }}
                      className="rounded-base border-2 border-border bg-destructive-soft px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/20 cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>

              {/* Customer & Delivery Information */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Customer & Delivery Details
                </h4>
                <div className="rounded-base border-2 border-border bg-bw p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Name:</span>
                    <span className="font-semibold">{selectedOrder.address.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone:</span>
                    <a
                      href={`tel:${selectedOrder.address.phone}`}
                      className="font-mono text-primary font-semibold hover:underline"
                    >
                      {selectedOrder.address.phone}
                    </a>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location Type:</span>
                    <span className="capitalize">{selectedOrder.address.locationType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Address:</span>
                    <span className="text-right max-w-xs">{selectedOrder.address.addressLine}</span>
                  </div>
                  {selectedOrder.address.landmark && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Landmark:</span>
                      <span>{selectedOrder.address.landmark}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pincode:</span>
                    <span className="font-mono font-semibold">{selectedOrder.address.pincode}</span>
                  </div>
                  {selectedOrder.address.instructions && (
                    <div className="pt-2 border-t border-border/50 text-xs">
                      <span className="font-semibold text-muted-foreground">Delivery Instructions:</span>{" "}
                      <span>{selectedOrder.address.instructions}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-border flex justify-end">
                    <a
                      href={`https://www.google.com/maps?q=${selectedOrder.address.lat},${selectedOrder.address.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-primary font-semibold hover:underline"
                    >
                      <MapPin className="size-3.5" /> View on Google Maps
                    </a>
                  </div>
                </div>
              </div>

              {/* Document Print Items */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Print Items ({selectedOrder.items.length})
                </h4>
                <div className="space-y-5">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="rounded-base border-2 border-border bg-bw overflow-hidden">
                      {/* Item header */}
                      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b-2 border-border bg-muted/30">
                        <span className="truncate font-mono text-sm font-semibold">{item.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.fileUrl && (
                            <span className="text-[10px] font-semibold text-success uppercase tracking-wide">File ready</span>
                          )}
                          <span className="text-primary font-bold">₹{item.price}</span>
                        </div>
                      </div>

                      {/* File preview / download area */}
                      {item.fileUrl ? (
                        <div className="p-4">
                          {item.kind === "image" ? (
                            /* Image — show full preview */
                            <img
                              src={item.fileUrl}
                              alt={item.name}
                              className="max-h-96 w-full rounded-base border-2 border-border object-contain bg-muted/20"
                            />
                          ) : (
                            /* PDF / DOCX / PPT — large download card */
                            <div className="flex flex-col items-center gap-3 rounded-base border-2 border-dashed border-border bg-muted/20 py-10">
                              <FileText className="size-14 text-primary opacity-80" />
                              <p className="font-mono text-sm font-semibold text-center px-4 break-all">{item.name}</p>
                              <p className="text-xs text-muted-foreground capitalize">{item.kind} document</p>
                            </div>
                          )}
                          <div className="mt-3 flex gap-2">
                            <a
                              href={item.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex-1 inline-flex items-center justify-center gap-2 rounded-base border-2 border-border bg-primary py-2.5 text-sm font-bold text-mtext hover:opacity-90"
                            >
                              <Printer className="size-4" />
                              Open &amp; Print
                            </a>
                            <a
                              href={item.fileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-1.5 rounded-base border-2 border-border bg-bw px-4 py-2.5 text-sm font-bold hover:bg-muted"
                            >
                              <ExternalLink className="size-4" />
                              Open
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
                          <FileText className="size-5 mr-2 opacity-40" />
                          File not available — order placed before file upload was enabled
                        </div>
                      )}

                      {/* Print specs */}
                      <div className="px-4 py-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground sm:grid-cols-3 border-t-2 border-border">
                        <div>
                          <span className="block font-medium text-text">Type:</span>
                          <span className="capitalize">{item.options.type}</span>
                        </div>
                        {item.options.type === "document" ? (
                          <>
                            <div>
                              <span className="block font-medium text-text">Color:</span>
                              <span>{item.options.colorMode === "bw" ? "Black & White" : "Color"}</span>
                            </div>
                            <div>
                              <span className="block font-medium text-text">Sides:</span>
                              <span className="capitalize">{item.options.sides} sided</span>
                            </div>
                            <div>
                              <span className="block font-medium text-text">Paper Size:</span>
                              <span>{item.options.paperSize}</span>
                            </div>
                            <div>
                              <span className="block font-medium text-text">Binding:</span>
                              <span className="capitalize">{item.options.binding}</span>
                            </div>
                            <div>
                              <span className="block font-medium text-text">Copies:</span>
                              <span>{item.options.copies}</span>
                            </div>
                            <div>
                              <span className="block font-medium text-text">Pages:</span>
                              <span>
                                {item.pages} pages {item.options.pageRange ? `(${item.options.pageRange})` : ""}
                              </span>
                            </div>
                            {item.options.editing && (
                              <div>
                                <span className="block font-medium text-text">Editing:</span>
                                <span className="font-semibold text-primary">Word/PDF Editing (+₹20)</span>
                              </div>
                            )}
                          </>
                        ) : (
                          <>
                            <div>
                              <span className="block font-medium text-text">Size:</span>
                              <span>{item.options.photoSize}</span>
                            </div>
                            <div>
                              <span className="block font-medium text-text">Finish:</span>
                              <span className="capitalize">{item.options.finish}</span>
                            </div>
                            <div>
                              <span className="block font-medium text-text">Copies:</span>
                              <span>{item.options.copies}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Summary */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Payment Details
                </h4>
                <div className="rounded-base border-2 border-border bg-bw p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method:</span>
                    <span className="font-semibold uppercase">{selectedOrder.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Status:</span>
                    <span className="font-bold capitalize">{selectedOrder.paymentStatus}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border font-bold text-base">
                    <span>Printing Total:</span>
                    <span className="text-primary font-heading">
                      ₹{selectedOrder.items.reduce((s, i) => s + (i.price ?? 0), 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Order Status History Timeline */}
              <div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Status History Timeline
                </h4>
                <div className="rounded-base border-2 border-border bg-bw p-4">
                  <ol className="relative border-l-2 border-border ml-2 space-y-4">
                    {selectedOrder.statusHistory.map((h, i) => (
                      <li key={i} className="ml-4">
                        <div className="absolute -left-1.5 mt-1.5 size-3 rounded-full border-2 border-border bg-main" />
                        <p className="text-sm font-bold capitalize">
                          {STATUS_CONFIG[h.status]?.label || h.status}
                        </p>
                        <time className="text-xs text-muted-foreground">{formatDate(h.at)}</time>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t-2 border-border pt-4">
              <Button variant="outline" size="sm" onClick={() => setSelectedOrder(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
