import { Link } from "react-router";
import {
  ArrowRightIcon,
  SparklesIcon,
  ShoppingBagIcon,
  Trophy,
  SwatchBook,
} from "lucide-react";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const HomeHero = ({ categories, loadingCategories }) => {
  const heroRef = useRef(null);
  const contentRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power3.out",
      },
    });

    tl.fromTo(
      heroRef.current,
      {
        opacity: 0,
        y: 40,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
      },
    )
      .fromTo(
        contentRef.current?.children || [],
        {
          opacity: 0,
          y: 20,
        },
        {
          opacity: 1,
          y: 0,
          stagger: 0.12,
          duration: 0.6,
        },
        "-=0.5",
      )
      .fromTo(
        imageRef.current,
        {
          opacity: 0,
          scale: 0.9,
          rotate: -4,
        },
        {
          opacity: 1,
          scale: 1,
          rotate: 0,
          duration: 0.8,
        },
        "-=0.6",
      );
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden rounded-4xl border border-white/10 bg-base-100 shadow-[0_20px_60px_rgba(0,0,0,0.12)]"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.14),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(255,196,0,0.25),transparent_35%),linear-gradient(to_bottom_right,rgba(255,255,255,0.02),transparent)]" />

      {/* Floating Glow */}
      <div className="absolute -left-10 top-10 h-56 w-56 rounded-full bg-yellow-300/20 blur-3xl" />

      <div className="absolute bottom-0 right-0 h-72 w-72 translate-x-1/4 translate-y-1/4 rounded-full bg-yellow-400/20 blur-3xl" />

      <div className="relative grid gap-10 p-8 md:grid-cols-2 md:items-center md:p-12 lg:p-16">
        {/* LEFT */}
        <div ref={contentRef}>
          {/* Badge */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-yellow-400/20 bg-yellow-400/10 px-4 py-2 text-sm font-medium text-yellow-700 dark:text-yellow-300">
            <SparklesIcon className="size-4" />
            Handpicked quality across every category
          </div>

          {/* Heading */}
          <h1 className="max-w-xl text-4xl font-black leading-tight tracking-tight text-base-content md:text-5xl lg:text-6xl">
            Find your
            <span className="relative inline-block text-yellow-500">
              next favorite
              <span className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-yellow-400 blur-xs" />
            </span>{" "}
            thing right here.
          </h1>

          {/* Description */}
          <p className="mt-6 max-w-xl text-base leading-relaxed text-base-content/70 md:text-lg">
            Discover a massive collection of trending products, everyday
            essentials, and unique finds—all vetted for quality and delivered
            straight to your door.
          </p>

          {/* Buttons */}
          <div className="mt-8 flex flex-col lg:flex-row gap-4">
            <a
              href="#catalog"
              className="group btn border-none bg-yellow-400 px-6 text-black shadow-lg transition-all duration-300 hover:scale-[1.03] hover:bg-yellow-300"
            >
              Explore the variety
              <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </a>

            <Link
              to="/cart"
              className="btn border-white/10 bg-base-100/60 backdrop-blur-xl hover:border-yellow-400/20 hover:bg-base-100"
            >
              <ShoppingBagIcon className="size-4" />
              View Cart
            </Link>
          </div>

          {/* Features */}
          <div className="mt-10 flex flex-col lg:flex-row gap-3">
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-base-100/50 px-4 py-3 backdrop-blur-md">
              <Trophy className="size-4 text-yellow-500" />

              <span className="text-sm font-medium">Top Tier</span>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-base-100/50 px-4 py-3 backdrop-blur-md">
              <SwatchBook className="size-4 text-yellow-500" />

              <span className="text-sm font-medium">Shopping made simple</span>
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div ref={imageRef} className="relative flex flex-col gap-4">
          {/* Main Card */}
          <div className="relative overflow-hidden rounded-4xl border border-white/10 bg-base-100/60 p-6 shadow-2xl backdrop-blur-2xl">
            {/* Glow */}
            <div className="absolute inset-0 bg-linear-to-br from-yellow-400/10 via-transparent to-transparent" />

            <div className="relative flex flex-col items-center">
              <img
                src="/Support.png"
                alt="Support"
                className="h-64 w-full object-contain drop-shadow-2xl"
              />

              <div className="mt-4 text-center">
                <h3 className="text-lg font-bold">Reliability You Can Trust</h3>

                <p className="mt-1 text-sm text-base-content/60">
                  Our dedicated team is on standby to ensure your shopping
                  experience is flawless from click to delivery.
                </p>
              </div>
            </div>
          </div>

          {/* Floating Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-base-100/60 p-5 shadow-lg backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-base-content/50">
                Categories
              </p>

              <div className="mt-2 text-4xl font-black text-yellow-500">
                {loadingCategories ? (
                  <span
                    className="skeleton inline-block h-10 w-16 rounded-xl"
                    aria-hidden
                  />
                ) : (
                  categories.length
                )}
              </div>

              <p className="mt-1 text-sm text-base-content/60">
                Lots of choices
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-yellow-400/10 p-5 shadow-lg backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-base-content/50">
                Experience
              </p>

              <div className="mt-2 text-2xl font-black text-yellow-500">
                Guaranteed
              </div>

              <p className="mt-1 text-sm text-base-content/60">
                Quality you can feel
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeHero;
