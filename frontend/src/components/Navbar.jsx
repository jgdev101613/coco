import { Show, SignInButton, useAuth, UserButton } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "react-router";
import { useCart } from "../store/cart";
import { apiFetch } from "../lib/api";

import {
  LogInIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
} from "lucide-react";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const navLinks = [
  {
    label: "Shop",
    to: "/",
    icon: ShoppingBagIcon,
  },
  {
    label: "Orders",
    to: "/orders",
    icon: PackageIcon,
    auth: true,
  },
];

const Navbar = () => {
  const navbarRef = useRef(null);
  const logoRef = useRef(null);
  const linksRef = useRef(null);
  const actionsRef = useRef(null);

  const location = useLocation();

  const { getToken, isSignedIn } = useAuth();

  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: () => apiFetch("/api/me", { getToken }),
    enabled: isSignedIn,
  });

  const role = data?.user?.role;

  const cartCount = useCart((s) =>
    s.items.reduce((n, line) => n + line.quantity, 0),
  );

  useEffect(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power3.out",
      },
    });

    tl.fromTo(
      navbarRef.current,
      {
        y: -20,
        opacity: 0,
      },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
      },
    )
      .fromTo(
        logoRef.current,
        {
          x: -30,
          opacity: 0,
          rotate: -8,
        },
        {
          x: 0,
          opacity: 1,
          rotate: 0,
          duration: 0.5,
        },
        "-=0.4",
      )
      .fromTo(
        linksRef.current?.children || [],
        {
          y: -20,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.4,
        },
        "-=0.3",
      )
      .fromTo(
        actionsRef.current?.children || [],
        {
          x: 20,
          opacity: 0,
        },
        {
          x: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.4,
        },
        "-=0.4",
      );
  }, []);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const nearTop = currentScrollY < 200;
      const scrollingUp = currentScrollY < lastScrollY;

      if (nearTop || scrollingUp) {
        gsap.to(navbarRef.current, {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          pointerEvents: "auto",
        });
      } else {
        gsap.to(navbarRef.current, {
          y: -120,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          pointerEvents: "none",
        });
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <header
      ref={navbarRef}
      className="sticky top-4 z-50 mx-auto w-[95%] max-w-7xl"
    >
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-base-100/70 shadow-[0_10px_40px_rgba(0,0,0,0.12)] backdrop-blur-2xl">
        {/* Glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.12),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(255,196,0,0.28),transparent_35%),radial-gradient(circle_at_center,rgba(255,221,87,0.12),transparent_60%)]" />

        {/* Top Border Glow */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-yellow-400/60 to-transparent" />

        <div className="relative flex min-h-18.5 items-center justify-between px-4 md:px-6">
          {/* LEFT */}
          <Link ref={logoRef} to="/" className="group flex items-center gap-3">
            <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-primary/20 bg-base-200 shadow-inner transition-all duration-300 group-hover:scale-105 group-hover:rotate-3">
              <div className="absolute inset-0 bg-linear-to-br from-primary/20 via-transparent to-primary/10" />

              <img
                src="/Cocologonobg.png"
                alt="Coco Logo"
                className="relative z-10 h-7 w-7 object-contain"
              />
            </div>

            <div className="block">
              <h1 className="font-black tracking-tight text-base-content">
                Coco
              </h1>
              <p className="-mt-1 text-xs uppercase tracking-[0.25em] text-base-content/50">
                Marketplace
              </p>
            </div>
          </Link>

          {/* CENTER NAV */}
          <div
            ref={linksRef}
            className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-2xl border border-white/10 bg-base-200/40 p-1 backdrop-blur-xl lg:flex"
          >
            {navLinks.map((item) => {
              if (item.auth && !isSignedIn) return null;

              const Icon = item.icon;
              const active = location.pathname === item.to;

              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`group relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300 ${
                    active
                      ? "bg-primary text-primary-content shadow-lg"
                      : "text-base-content/70 hover:bg-base-100 hover:text-base-content"
                  }`}
                >
                  <Icon className="size-4 transition-transform duration-300 group-hover:scale-110" />

                  <span>{item.label}</span>

                  {!active && (
                    <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100" />
                  )}
                </Link>
              );
            })}

            {role === "admin" ? (
              <Link
                to="/admin"
                className={`group relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-300 ${
                  location.pathname === "/admin"
                    ? "bg-primary text-primary-content shadow-lg"
                    : "text-base-content/70 hover:bg-base-100 hover:text-base-content"
                }`}
              >
                <SettingsIcon className="size-4 transition-transform duration-300 group-hover:rotate-90" />

                <span>Admin</span>
              </Link>
            ) : null}
          </div>

          {/* RIGHT */}
          <div ref={actionsRef} className="flex items-center gap-2">
            {/* Cart */}
            <Link
              to="/cart"
              className="group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-base-200/50 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-base-100"
            >
              <div className="absolute inset-0 bg-linear-to-br from-primary/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <ShoppingCartIcon className="relative z-10 size-5 transition-transform duration-300 group-hover:scale-110" />

              {cartCount > 0 && (
                <span className="absolute z-20 right-1.75 top-1.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-content shadow-lg">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* Sign In */}
            <Show when={"signed-out"}>
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="group relative overflow-hidden rounded-2xl border border-primary/20 bg-primary px-3 py-2 flex font-semibold text-primary-content shadow-xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-primary/20"
                >
                  <span className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 translate-x-[-120%] transition-transform duration-700 group-hover:translate-x-[120%]" />

                  <span className="relative flex items-center gap-2 text-sm">
                    <LogInIcon className="size-4" />
                    Sign In
                  </span>
                </button>
              </SignInButton>
            </Show>

            {/* User */}
            <Show when={"signed-in"}>
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-base-200/40 px-2 py-1.5">
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: "h-10 w-10 ring-2 ring-primary/20 shadow-lg",
                    },
                  }}
                />

                {(role === "admin" || role === "support") && (
                  <div className="hidden md:flex">
                    <span className="text-sm font-semibold capitalize text-primary">
                      {role}
                    </span>
                  </div>
                )}
              </div>
            </Show>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="relative z-20 flex items-center justify-center gap-2 border-t border-white/5 px-3 py-2 lg:hidden">
          {navLinks.map((item) => {
            if (item.auth && !isSignedIn) return null;

            const Icon = item.icon;
            const active = location.pathname === item.to;

            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative z-20 flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm transition-all duration-300 ${
                  active
                    ? "bg-primary text-primary-content"
                    : "bg-base-200/40 text-base-content/70"
                }`}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {role === "admin" && (
            <Link
              to="/admin"
              className={`relative z-20 flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm transition-all duration-300 ${
                location.pathname === "/admin"
                  ? "bg-primary text-primary-content"
                  : "bg-base-200/40 text-base-content/70"
              }`}
            >
              <SettingsIcon className="size-4" />
              <span>Admin</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
