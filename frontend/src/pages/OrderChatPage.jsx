import { useEffect, useRef } from "react";
import { useOrderChatPage } from "../hooks/useOrderChatPage";
import { PageError } from "../components/PageError";
import { OrderChatPanelSkeleton } from "../components/LoadingSkeletons";
import { HeadphonesIcon, LockIcon, VideoIcon } from "lucide-react";
import {
  Chat,
  Channel,
  ChannelHeader,
  MessageList,
  MessageInput,
  Thread,
  Window,
} from "stream-chat-react";

import "stream-chat-react/dist/css/v2/index.css";
import "../styles/stream-coco.css";

import gsap from "gsap";

function OrderChatPage() {
  const pageRef = useRef(null);
  const introRef = useRef(null);
  const chatRef = useRef(null);

  const { paid, canInvite, channel, client, error, inviteMutation } =
    useOrderChatPage();

  useEffect(() => {
    if (!paid || error || !client || !channel) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        introRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" },
      );

      gsap.fromTo(
        chatRef.current,
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: "power3.out",
          delay: 0.12,
        },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [paid, error, client, channel]);

  if (!paid) {
    return (
      <div className="rounded-3xl border border-yellow-400/20 bg-yellow-400/10 p-5 text-sm text-base-content/70">
        <div className="flex items-start gap-3">
          <LockIcon className="mt-0.5 size-4 shrink-0 text-yellow-600" />
          <p>Complete payment to open support chat.</p>
        </div>
      </div>
    );
  }

  if (error) return <PageError message={error} />;

  if (!client || !channel) return <OrderChatPanelSkeleton />;

  return (
    <div ref={pageRef} className="space-y-4 text-left">
      <section
        ref={introRef}
        className="rounded-3xl border border-white/10 bg-base-100 p-5 shadow-sm"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-yellow-400/10 text-yellow-500">
            <HeadphonesIcon className="size-6" aria-hidden />
          </div>

          <div className="flex-1">
            <h3 className="text-base font-black tracking-tight text-base-content">
              Message support
            </h3>

            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-base-content/65">
              Ask about this order, shipping, returns, or product concerns.
              Support may send a video call invite inside this thread when
              needed.
            </p>

            {canInvite && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={inviteMutation.isPending}
                  onClick={() => inviteMutation.mutate()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-yellow-400 px-4 py-2 text-sm font-bold text-black transition-colors duration-200 hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {inviteMutation.isPending ? (
                    <span className="loading loading-spinner loading-xs" />
                  ) : (
                    <VideoIcon className="size-4" aria-hidden />
                  )}
                  Send video call invite
                </button>

                {inviteMutation.isError && (
                  <span className="text-sm font-medium text-error">
                    Could not send invite.
                  </span>
                )}

                {inviteMutation.isSuccess && (
                  <span className="text-sm font-medium text-success">
                    Invite sent.
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        ref={chatRef}
        className="stream-panel h-140 overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 shadow-sm [&_.str-chat\_\_main-panel]:min-h-0"
      >
        <Chat client={client} theme="messaging str-chat__theme-dark">
          <Channel channel={channel}>
            <Window>
              <ChannelHeader />
              <MessageList />
              <MessageInput focus />
            </Window>
            <Thread />
          </Channel>
        </Chat>
      </section>
    </div>
  );
}

export default OrderChatPage;
