import React from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { AlertTriangleIcon } from "lucide-react";

const Layout = ({ children }) => {
  return (
    <div className="flex min-h-svh flex-col bg-base-200 text-base-content">
      <div className="mx-auto mt-4 w-[95%] max-w-7xl mb-4">
        <div className="relative overflow-hidden rounded-2xl border border-yellow-400/30 bg-yellow-400/10 px-4 py-3 shadow-[0_10px_30px_rgba(250,204,21,0.12)] backdrop-blur-xl">
          <div className="pointer-events-none absolute inset-0 animate-pulse bg-yellow-400/10" />

          <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-yellow-400 text-black shadow-sm">
                <AlertTriangleIcon className="size-5" aria-hidden />
              </span>

              <div>
                <p className="text-sm font-black text-base-content">
                  Demo Mode — No real payment will be processed
                </p>

                <p className="mt-0.5 text-xs leading-relaxed text-base-content/70">
                  This website is for testing only. Orders, checkout, and
                  payment fields are in demo mode. Test payments may succeed,
                  but no money will be deducted and no real product will be
                  delivered.
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit shrink-0 rounded-full bg-yellow-400 px-3 py-1 text-xs font-black uppercase tracking-wide text-black">
              Demo only
            </span>
          </div>
        </div>
      </div>

      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:px-6 md:py-10">
        {children}
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
