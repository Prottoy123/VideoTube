import { useState } from "react";
import { Outlet } from "react-router-dom";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { Navbar } from "./Navbar";

export function MainLayout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-indigo-500/[0.06] via-teal-500/[0.03] to-transparent dark:from-indigo-500/[0.09] dark:via-teal-500/[0.03]"
      />
      <Navbar onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />
      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
      />
      <main className="relative mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
