import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, Store, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n-context";
import { useStoreSettings } from "@/lib/queries";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { cn } from "@/lib/utils";
import { resolveStoreName } from "@/lib/store-name";

/**
 * Storefront header — floating glassmorphism pill, inspired by Darfix.
 *
 * Layout (RTL / Arabic):
 *   Right  → logo + store name  (first in flex)
 *   Center → navigation links   (flex-1 justify-center)
 *   Left   → locale · theme · cart · hamburger  (ms-auto)
 *
 * The outer <header> is sticky and transparent; the inner pill is the
 * visible element. This avoids fixed-positioning complexity while giving
 * the floating-above-page look with correct document flow.
 *
 * The cart count is an aria-live region so a screen-reader user hears the
 * basket change when they add something.
 */
export function SiteHeader() {
  const { t } = useI18n();
  const { count, openCart } = useCart();
  const { data: settings } = useStoreSettings();
  const [menuOpen, setMenuOpen] = useState(false);

  const storeName = resolveStoreName(settings?.name);

  const links = [
    { to: "/", label: t("nav.home") },
    { to: "/catalogue", label: t("nav.shop") },
    { to: "/track", label: t("nav.trackOrder") },
  ] as const;

  return (
    /* Sticky transparent wrapper — provides spacing in document flow */
    <header className="sticky top-0 z-30 px-4 pb-0 pt-3 sm:px-6">
      {/* ── Floating pill ──────────────────────────────────────────── */}
      <div
        className={cn(
          "mx-auto max-w-[var(--content-max)] overflow-hidden",
          "rounded-[2rem]",
          /* Light glassmorphism */
          "border border-black/[0.07] bg-white/80 shadow-[0_4px_28px_rgba(0,0,0,0.09)]",
          "backdrop-blur-2xl supports-[backdrop-filter]:bg-white/70",
          /* Dark glassmorphism */
          "dark:border-white/[0.09] dark:bg-black/70 dark:shadow-[0_4px_28px_rgba(0,0,0,0.4)]",
          "dark:supports-[backdrop-filter]:bg-transparent",
          /* Smooth theme transition */
          "transition-colors duration-300",
        )}
      >
        {/* ── Main row ───────────────────────────────────────────────── */}
        <div className="flex h-[62px] items-center gap-2 px-4 sm:px-5">

          {/* RIGHT: Logo + store name ─────────────────────────────── */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2.5 font-display text-base font-semibold leading-none"
          >
            {settings?.logo_url ? (
              <img
                src={settings.logo_url}
                alt=""
                className="h-8 max-w-[100px] shrink-0 object-contain"
              />
            ) : (
              /* Rounded icon badge matching Darfix home-icon style */
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-on-primary shadow-sm">
                <Store size={17} aria-hidden="true" />
              </span>
            )}
            <span className="hidden truncate sm:block">{storeName}</span>
          </Link>

          {/* CENTER: Nav links — hidden on mobile ─────────────────── */}
          <nav
            className="hidden flex-1 items-center justify-center gap-0.5 md:flex"
            aria-label="Main"
          >
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium",
                  "text-on-surface-muted",
                  "transition-all duration-200",
                  "hover:bg-black/[0.06] hover:text-on-surface",
                  "dark:hover:bg-white/[0.1] dark:hover:text-on-surface",
                )}
                activeOptions={{ exact: link.to === "/" }}
                activeProps={{
                  className: cn(
                    "text-on-surface font-semibold",
                    "bg-black/[0.07] dark:bg-white/[0.12]",
                  ),
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* LEFT: Controls ──────────────────────────────────────── */}
          <div className="ms-auto flex items-center gap-1.5">
            {/* Language selector */}
            <LocaleSwitcher className="hidden sm:block" />

            {/* Dark / light toggle */}
            <ThemeToggle />

            {/* Cart button */}
            <button
              type="button"
              onClick={openCart}
              data-testid="cart-open"
              className={cn(
                "relative inline-flex size-10 items-center justify-center rounded-full",
                "border border-outline text-on-surface",
                "transition-colors duration-150",
                "hover:bg-black/[0.06] dark:hover:bg-white/[0.1]",
              )}
              aria-label={t("cart.title")}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="sr-only" aria-live="polite">
                {count > 0 ? t("cart.itemMany", { count }) : ""}
              </span>
              {count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -end-1 grid size-5 place-items-center rounded-full bg-primary font-mono text-[0.65rem] font-semibold text-on-primary"
                >
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </button>

            {/* Hamburger — mobile only */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className={cn(
                "inline-flex size-10 items-center justify-center rounded-full",
                "border border-outline text-on-surface",
                "transition-colors duration-150",
                "hover:bg-black/[0.06] dark:hover:bg-white/[0.1]",
                "md:hidden",
              )}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? t("common.close") : t("nav.shop")}
            >
              {menuOpen ? (
                <X size={18} aria-hidden="true" />
              ) : (
                <Menu size={18} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* ── Mobile dropdown menu ────────────────────────────────── */}
        <div
          className={cn(
            "overflow-hidden transition-[max-height] duration-300 ease-out-soft md:hidden",
            "border-t border-black/[0.06] dark:border-white/[0.07]",
            menuOpen ? "max-h-64" : "max-h-0",
          )}
        >
          <nav
            className="flex flex-col gap-1 px-4 py-3 sm:px-5"
            aria-label="Mobile"
          >
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium",
                  "text-on-surface-muted transition-colors duration-150",
                  "hover:bg-black/[0.06] hover:text-on-surface",
                  "dark:hover:bg-white/[0.08] dark:hover:text-on-surface",
                )}
              >
                {link.label}
              </Link>
            ))}
            {/* Language selector — visible on xs, hidden sm+ (shown in desktop row) */}
            <LocaleSwitcher className="mt-2 sm:hidden" />
          </nav>
        </div>
      </div>
    </header>
  );
}
