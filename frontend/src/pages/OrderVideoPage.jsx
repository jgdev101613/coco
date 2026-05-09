import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import useOrderVideoPage from "../hooks/useOrderVideoPage";
import { OrderVideoSkeleton } from "../components/LoadingSkeletons";
import { PageError } from "../components/PageError";
import {
  ArrowLeftIcon,
  ExpandIcon,
  LockIcon,
  MinimizeIcon,
  VideoIcon,
} from "lucide-react";

import {
  CallControls,
  StreamVideo,
  StreamCall,
  StreamTheme,
  SpeakerLayout,
} from "@stream-io/video-react-sdk";

import "@stream-io/video-react-sdk/dist/css/styles.css";
import "../styles/stream-coco.css";

import gsap from "gsap";

function OrderVideoPage() {
  const navigate = useNavigate();

  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const callRef = useRef(null);
  const videoContainerRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const { call, client, error, id, isLoading, loadError, order, paid } =
    useOrderVideoPage();

  useEffect(() => {
    if (isLoading || loadError || error || !order || !paid || !client || !call)
      return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current?.children || [],
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        callRef.current,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
          delay: 0.15,
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [isLoading, loadError, error, order, paid, client, call]);

  useEffect(() => {
    function onFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await videoContainerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error(err);
    }
  }

  if (isLoading) return <OrderVideoSkeleton />;

  if (loadError || !order) {
    return (
      <PageError
        message="Order not found or you don't have access."
        action={{ to: "/orders", label: "Back to orders" }}
      />
    );
  }

  if (!paid) {
    return (
      <div className="rounded-3xl border border-yellow-400/20 bg-yellow-400/10 p-5 text-sm text-base-content/70">
        <div className="flex items-start gap-3">
          <LockIcon className="mt-0.5 size-4 shrink-0 text-yellow-600" />
          <span>
            This order must be paid before you can join video support.
          </span>
        </div>
      </div>
    );
  }

  if (error) return <PageError message={error} />;

  if (!client || !call) {
    return (
      <div className="flex min-h-120 items-center justify-center rounded-3xl border border-white/10 bg-base-100">
        <span className="loading loading-spinner loading-lg text-yellow-500" />
      </div>
    );
  }

  return (
    <div ref={pageRef} className="space-y-4 text-left">
      <div ref={headerRef} className="space-y-4">
        <Link
          to={`/orders/${id}/chat`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-base-content/60 transition-colors hover:text-yellow-500"
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          Back to support chat
        </Link>

        <section className="rounded-3xl border border-white/10 bg-base-100 p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-yellow-400/10 text-yellow-500">
              <VideoIcon className="size-6" aria-hidden />
            </div>

            <div>
              <h1 className="text-lg font-black tracking-tight text-base-content">
                Video support call
              </h1>

              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/65">
                Join the same room from the invite link in chat. Allow camera
                and microphone access when your browser asks.
              </p>
            </div>
          </div>
        </section>
      </div>

      <section
        ref={(el) => {
          callRef.current = el;
          videoContainerRef.current = el;
        }}
        className={`relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 shadow-sm transition-all duration-300 ${
          isFullscreen
            ? "h-screen w-screen rounded-none border-none"
            : "min-h-136"
        }`}
      >
        {/* Top Controls */}
        <div className="absolute right-4 top-4 z-50">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex size-11 items-center justify-center rounded-2xl border border-white/10 bg-black/40 text-white backdrop-blur-xl transition hover:border-yellow-400/40 hover:text-yellow-400"
          >
            {isFullscreen ? (
              <MinimizeIcon className="size-5" />
            ) : (
              <ExpandIcon className="size-5" />
            )}
          </button>
        </div>

        <StreamVideo client={client}>
          <StreamCall call={call}>
            <StreamTheme className="str-video__theme-custom">
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="relative flex-1 bg-neutral-950 text-white">
                  <SpeakerLayout />
                </div>

                <div className="shrink-0 border-t border-white/10 bg-neutral-900 px-2 py-3 [&_.str-video__call-controls]:flex-wrap [&_.str-video__call-controls]:justify-center">
                  <CallControls
                    onLeave={() => navigate(`/orders/${id}/chat`)}
                  />
                </div>
              </div>
            </StreamTheme>
          </StreamCall>
        </StreamVideo>
      </section>
    </div>
  );
}

export default OrderVideoPage;
