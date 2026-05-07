import {
  CreditCardIcon,
  HeadphonesIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "lucide-react";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const items = [
  {
    iconUrl: "/FastFulfillment.png",
    title: "Swift Delivery",
    desc: "Streamlined logistics designed to get orders out the door and into your hands.",
  },
  {
    iconUrl: "/SecurePayments.png",
    title: "Safe Transactions",
    desc: "Industry-standard encryption ensures your financial data stays private and protected.",
  },
  {
    iconUrl: "/TransparentPricing.png",
    title: "Honest Costs",
    desc: "Upfront pricing with zero hidden fees or unexpected charges at checkout.",
  },
  {
    iconUrl: "/PrioritySupport.png",
    title: "Human Support",
    desc: "Real people, real solutions, and zero automated loops.",
  },
];

export function TrustStrip() {
  const sectionRef = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    gsap.fromTo(
      sectionRef.current?.children || [],
      {
        opacity: 0,
        y: 30,
      },
      {
        opacity: 1,
        y: 0,
        stagger: 0.12,
        duration: 0.7,
        ease: "power3.out",

        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
          toggleActions: "play none none none",
        },
      },
    );
  }, []);

  return (
    <section className="relative overflow-hidden rounded-4xl border border-white/10 bg-base-100/80 shadow-[0_10px_40px_rgba(0,0,0,0.08)] backdrop-blur-2xl">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(255,196,0,0.18),transparent_35%)]" />

      {/* Top Light Border */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-yellow-400/50 to-transparent" />

      <div
        ref={sectionRef}
        className="relative grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4 lg:p-5"
      >
        {items.map(({ title, desc, iconUrl }) => {
          return (
            <div
              key={title}
              className="
      group relative overflow-hidden rounded-2xl
      border border-white/10 bg-base-100/50 p-5

      transition-colors duration-200
      hover:-translate-y-1
      hover:border-yellow-400/20
      hover:bg-base-100
    "
            >
              {/* Hover Glow (simplified, no gradient animation overhead) */}
              <div
                className="
        pointer-events-none absolute inset-0
        bg-yellow-400/5
        opacity-0
        transition-opacity duration-200
        group-hover:opacity-100
      "
              />

              <div className="relative flex flex-col gap-4">
                {/* Icon */}
                <div
                  className="
          flex h-14 w-14 items-center justify-center
          rounded-2xl border border-yellow-400/10
          bg-yellow-400/10 shadow-inner

          transition-transform duration-200
          group-hover:scale-105 group-hover:rotate-2
        "
                >
                  <img
                    src={iconUrl}
                    className="size-11 object-contain"
                    alt={title}
                  />
                </div>

                {/* Content */}
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-base-content">
                    {title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-base-content/60">
                    {desc}
                  </p>
                </div>

                {/* Bottom Accent (lightweight version) */}
                <div
                  className="
          h-px w-full
          bg-linear-to-r from-yellow-400/60 to-transparent

          scale-x-0 origin-left
          transition-transform duration-200
          group-hover:scale-x-100
        "
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
