import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { AlertTriangleIcon, ArrowLeftIcon } from "lucide-react";

import gsap from "gsap";

export function PageError({ message, action }) {
  const cardRef = useRef(null);
  const iconRef = useRef(null);
  const contentRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({
      defaults: {
        ease: "power3.out",
      },
    });

    tl.fromTo(
      cardRef.current,
      {
        opacity: 0,
        y: 24,
      },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
      },
    )
      .fromTo(
        iconRef.current,
        {
          opacity: 0,
          scale: 0.85,
          rotate: -10,
        },
        {
          opacity: 1,
          scale: 1,
          rotate: 0,
          duration: 0.5,
        },
        "-=0.35",
      )
      .fromTo(
        contentRef.current?.children || [],
        {
          opacity: 0,
          y: 10,
        },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          duration: 0.4,
        },
        "-=0.25",
      );
  }, []);

  return (
    <div
      ref={cardRef}
      className="mx-auto max-w-lg overflow-hidden rounded-3xl border border-red-500/15 bg-base-100 p-8 text-center shadow-sm"
      role="alert"
    >
      {/* Icon */}
      <div
        ref={iconRef}
        className="mx-auto mb-5 flex size-18 items-center justify-center rounded-full bg-red-500/10 text-red-500"
      >
        <AlertTriangleIcon className="size-9" aria-hidden />
      </div>

      {/* Content */}
      <div ref={contentRef}>
        <h2 className="text-xl font-black tracking-tight text-base-content">
          Something went wrong
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-base-content/65">
          {message}
        </p>

        {action ? (
          <Link
            to={action.to}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-sm font-bold text-black transition-colors duration-200 hover:bg-yellow-300"
          >
            <ArrowLeftIcon className="size-4" aria-hidden />
            {action.label}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
