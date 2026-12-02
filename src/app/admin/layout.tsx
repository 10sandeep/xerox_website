import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard | Printora Partner Portal",
  description: "Printora printing partner and orders management dashboard.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg text-text antialiased">
      {children}
    </div>
  );
}
