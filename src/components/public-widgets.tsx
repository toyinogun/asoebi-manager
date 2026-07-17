"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { api, naira } from "@/lib/client-api";

// Client widgets for the public wedding site: countdown, RSVP form and
// wishlist claiming. All POSTs go to the two unauthenticated, rate-limited
// public endpoints.

export function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // First tick is deferred so the countdown only renders client-side
    // (avoids a server/client hydration mismatch on the numbers).
    const t0 = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, []);
  if (now === null) return <p className="text-sm tracking-widest uppercase">…</p>;
  const ms = new Date(target).getTime() - now;
  if (ms <= 0) {
    return (
      <p className="text-sm font-medium tracking-widest uppercase">
        The celebration has begun!
      </p>
    );
  }
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  return (
    <div className="flex items-baseline justify-center gap-6" data-testid="countdown">
      {[
        [days, "days"],
        [hours, "hours"],
        [minutes, "minutes"],
      ].map(([value, label]) => (
        <div key={label} className="text-center">
          <p className="font-display text-4xl font-semibold sm:text-5xl">{value}</p>
          <p className="mt-1 text-xs tracking-widest uppercase opacity-80">{label}</p>
        </div>
      ))}
    </div>
  );
}

export function RsvpForm({ slug }: { slug: string }) {
  const [guestName, setGuestName] = useState("");
  const [status, setStatus] = useState("ATTENDING");
  const [partySize, setPartySize] = useState("1");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setState("busy");
    try {
      await api.post("/api/public/rsvp", {
        slug,
        guestName,
        rsvpStatus: status,
        partySize: Number(partySize) || 1,
      });
      setState("done");
    } catch (err) {
      setState("idle");
      setError(
        err instanceof Error && err.message === "Not found"
          ? "We could not find that name on the guest list — please use the name on your invitation."
          : err instanceof Error
            ? err.message
            : "Something went wrong, please try again.",
      );
    }
  }

  if (state === "done") {
    return (
      <p
        data-testid="rsvp-success"
        className="rounded-xl bg-emerald-50 px-6 py-8 text-center text-lg text-emerald-900"
      >
        Thank you! Your RSVP has been recorded — we cannot wait to celebrate
        with you.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-md flex-col gap-4">
      <label className="flex flex-col gap-1 text-left text-xs font-medium tracking-wide text-stone-600 uppercase">
        Your name (as on your invitation)
        <input
          data-testid="rsvp-name"
          required
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="e.g. Chief Emeka Nwosu"
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm normal-case text-stone-900 placeholder-stone-400 focus:border-emerald-700 focus:outline-none"
        />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-left text-xs font-medium tracking-wide text-stone-600 uppercase">
          Will you attend?
          <select
            data-testid="rsvp-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm normal-case text-stone-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="ATTENDING">Joyfully attending</option>
            <option value="DECLINED">Regretfully declining</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-left text-xs font-medium tracking-wide text-stone-600 uppercase">
          Party size
          <input
            data-testid="rsvp-party-size"
            type="number"
            min={1}
            max={50}
            value={partySize}
            onChange={(e) => setPartySize(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm normal-case text-stone-900 focus:border-emerald-700 focus:outline-none"
          />
        </label>
      </div>
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        data-testid="rsvp-submit"
        disabled={state === "busy"}
        className="rounded-lg bg-emerald-800 px-6 py-3 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-50"
      >
        {state === "busy" ? "Sending…" : "Send RSVP"}
      </button>
    </form>
  );
}

interface PublicWishlistItem {
  id: string;
  name: string;
  priceNaira: number;
  photoId: string | null;
  claimed: boolean;
}

export function WishlistSection({
  slug,
  items,
}: {
  slug: string;
  items: PublicWishlistItem[];
}) {
  const [claimed, setClaimed] = useState<Record<string, boolean>>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function claim(e: React.FormEvent, itemId: string) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/public/wishlist-claim", { slug, itemId, guestName });
      setClaimed((c) => ({ ...c, [itemId]: true }));
      setOpenId(null);
      setGuestName("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not claim this gift, try again.",
      );
    }
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const isClaimed = item.claimed || claimed[item.id];
        return (
          <div
            key={item.id}
            data-testid={`wish-${item.id}`}
            className="overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm"
          >
            {item.photoId ? (
              <Image
                src={`/api/public/photos/${item.photoId}`}
                alt=""
                width={600}
                height={300}
                className="h-36 w-full object-cover"
              />
            ) : (
              <div className="flex h-36 w-full items-center justify-center bg-gradient-to-br from-amber-100 to-emerald-100 font-display text-3xl text-emerald-900/60">
                ♥
              </div>
            )}
            <div className="p-5">
              <p className="font-medium text-stone-900">{item.name}</p>
              <p className="mt-1 text-sm text-stone-500">{naira(item.priceNaira)}</p>
              {isClaimed ? (
                <p
                  data-testid="wish-claimed"
                  className="mt-3 inline-block rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-500"
                >
                  Already claimed — thank you!
                </p>
              ) : openId === item.id ? (
                <form onSubmit={(e) => claim(e, item.id)} className="mt-3 flex flex-col gap-2">
                  <input
                    data-testid="claim-name"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your name"
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-900 placeholder-stone-400 focus:border-emerald-700 focus:outline-none"
                  />
                  <button
                    type="submit"
                    data-testid="claim-submit"
                    className="rounded-lg bg-emerald-800 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    Confirm claim
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  data-testid={`claim-open-${item.id}`}
                  onClick={() => setOpenId(item.id)}
                  className="mt-3 rounded-lg border border-emerald-800 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
                >
                  Claim this gift
                </button>
              )}
            </div>
          </div>
        );
      })}
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2 lg:col-span-3">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ShareButtons({ shareUrl, shareText }: { shareUrl: string; shareText: string }) {
  const [copied, setCopied] = useState(false);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp-share"
        className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        Share on WhatsApp
      </a>
      <button
        type="button"
        data-testid="copy-link"
        onClick={async () => {
          await navigator.clipboard.writeText(shareUrl).catch(() => {});
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        }}
        className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
      >
        {copied ? "Link copied!" : "Copy link"}
      </button>
    </div>
  );
}
