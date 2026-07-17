import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getPublicWeddingSite } from "@/lib/services";
import { Countdown, RsvpForm, WishlistSection } from "@/components/public-widgets";

export const dynamic = "force-dynamic";

const EVENT_LABELS: Record<string, string> = {
  INTRODUCTION: "Introduction",
  TRADITIONAL: "Traditional Engagement",
  WHITE_WEDDING: "White Wedding",
  RECEPTION: "Reception",
  THANKSGIVING: "Thanksgiving",
};

const ROLE_LABELS: Record<string, string> = {
  CHIEF_BRIDESMAID: "Chief Bridesmaid",
  BEST_MAN: "Best Man",
  BRIDESMAID: "Bridesmaid",
  GROOMSMAN: "Groomsman",
  LITTLE_BRIDE: "Little Bride",
  PAGE_BOY: "Page Boy",
  FLOWER_GIRL: "Flower Girl",
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublicWeddingSite(prisma, slug);
  if (!site) return { title: "Wedding not found" };
  return {
    title: `${site.coupleNames} — Wedding`,
    description: `Join ${site.coupleNames} for their wedding celebration. RSVP, schedule, gallery and wishlist.`,
  };
}

function longDate(date: Date) {
  return date.toLocaleDateString("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function timeOf(date: Date) {
  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  });
}

export default async function PublicWeddingSite({ params }: Props) {
  const { slug } = await params;
  const site = await getPublicWeddingSite(prisma, slug);
  if (!site) notFound();

  const { user } = site;
  const photos = user.albums.flatMap((a) => a.photos);
  const wishlist = user.wishlistItems.map((w) => ({
    id: w.id,
    name: w.name,
    priceNaira: w.priceNaira,
    photoId: w.photoId,
    claimed: Boolean(w.claimedByName),
  }));

  return (
    <main className="min-h-screen bg-[#faf7f2] text-stone-900">
      {/* Hero */}
      <header className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-6 py-20 text-center text-white">
        {site.heroPhoto ? (
          <Image
            src={`/api/public/photos/${site.heroPhoto.id}`}
            alt=""
            fill
            priority
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-800 to-emerald-950" />
        )}
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative">
          <p className="text-xs font-medium tracking-[0.35em] uppercase">
            Together with their families
          </p>
          <h1 className="mt-4 font-display text-5xl font-semibold sm:text-7xl">
            {site.coupleNames}
          </h1>
          {site.weddingDate ? (
            <>
              <p className="mt-4 text-sm tracking-widest uppercase">
                {longDate(site.weddingDate)}
              </p>
              <div className="mt-8">
                <Countdown target={site.weddingDate.toISOString()} />
              </div>
            </>
          ) : null}
          <a
            href="#rsvp"
            className="mt-10 inline-block rounded-full bg-white px-8 py-3 text-sm font-semibold tracking-widest text-emerald-950 uppercase transition hover:bg-amber-100"
          >
            RSVP
          </a>
        </div>
      </header>

      {/* Story */}
      {site.story ? (
        <section aria-labelledby="story-heading" className="mx-auto max-w-2xl px-6 py-20 text-center">
          <h2
            id="story-heading"
            className="font-display text-3xl font-semibold text-emerald-950"
          >
            Our Story
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-stone-600">{site.story}</p>
        </section>
      ) : null}

      {/* Schedule */}
      {user.events.length > 0 ? (
        <section
          aria-labelledby="schedule-heading"
          className="bg-emerald-950 px-6 py-20 text-emerald-50"
        >
          <div className="mx-auto max-w-3xl">
            <h2
              id="schedule-heading"
              className="text-center font-display text-3xl font-semibold"
            >
              The Celebrations
            </h2>
            <ol className="mt-10 space-y-8 border-l border-emerald-800 pl-6">
              {user.events.map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute top-1.5 -left-[1.85rem] size-3 rounded-full bg-amber-400" />
                  <p className="text-xs font-medium tracking-widest text-amber-300 uppercase">
                    {EVENT_LABELS[e.type] ?? e.type}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-medium">{e.name}</h3>
                  <p className="mt-1 text-sm text-emerald-200">
                    {longDate(e.date)} · {timeOf(e.date)}
                  </p>
                  <p className="text-sm text-emerald-200">{e.venue}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* Wedding party */}
      {user.partyMembers.length > 0 ? (
        <section aria-labelledby="party-heading" className="mx-auto max-w-5xl px-6 py-20">
          <h2
            id="party-heading"
            className="text-center font-display text-3xl font-semibold text-emerald-950"
          >
            The Wedding Party
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {user.partyMembers.map((m) => (
              <figure key={m.id} className="text-center">
                {m.photo ? (
                  <Image
                    src={`/api/public/photos/${m.photo.id}`}
                    alt={`Portrait of ${m.name}`}
                    width={300}
                    height={300}
                    className="mx-auto aspect-square w-full max-w-40 rounded-full object-cover"
                  />
                ) : (
                  <div
                    aria-hidden
                    className="mx-auto flex aspect-square w-full max-w-40 items-center justify-center rounded-full bg-emerald-100 font-display text-3xl text-emerald-800"
                  >
                    {m.name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                )}
                <figcaption className="mt-3">
                  <p className="font-medium text-stone-900">{m.name}</p>
                  <p className="text-xs tracking-widest text-amber-700 uppercase">
                    {ROLE_LABELS[m.role] ?? m.role}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {/* Gallery */}
      {photos.length > 0 ? (
        <section
          aria-labelledby="gallery-heading"
          className="bg-white px-6 py-20"
          data-testid="public-gallery"
        >
          <div className="mx-auto max-w-5xl">
            <h2
              id="gallery-heading"
              className="text-center font-display text-3xl font-semibold text-emerald-950"
            >
              Moments
            </h2>
            <div className="mt-10 columns-2 gap-4 sm:columns-3 [&>*]:mb-4">
              {photos.map((p) => (
                <Image
                  key={p.id}
                  src={`/api/public/photos/${p.id}`}
                  alt={p.caption ?? "Wedding photo"}
                  width={600}
                  height={450}
                  className="w-full rounded-xl object-cover"
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Wishlist */}
      {wishlist.length > 0 ? (
        <section
          aria-labelledby="wishlist-heading"
          className="mx-auto max-w-5xl px-6 py-20 text-center"
        >
          <h2
            id="wishlist-heading"
            className="font-display text-3xl font-semibold text-emerald-950"
          >
            Gift Wishlist
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-stone-600">
            Your presence is the greatest gift — but if you would like to bless
            us further, here are a few things for our new home.
          </p>
          <div className="mt-10">
            <WishlistSection slug={site.slug} items={wishlist} />
          </div>
        </section>
      ) : null}

      {/* RSVP */}
      <section
        id="rsvp"
        aria-labelledby="rsvp-heading"
        className="bg-emerald-950 px-6 py-20 text-center"
      >
        <div className="mx-auto max-w-2xl rounded-3xl bg-[#faf7f2] px-6 py-12 sm:px-12">
          <h2
            id="rsvp-heading"
            className="font-display text-3xl font-semibold text-emerald-950"
          >
            Will you celebrate with us?
          </h2>
          <p className="mt-3 text-stone-600">
            Kindly respond by finding your name as it appears on your invitation.
          </p>
          <div className="mt-8">
            <RsvpForm slug={site.slug} />
          </div>
        </div>
      </section>

      <footer className="px-6 py-10 text-center text-xs tracking-widest text-stone-400 uppercase">
        {site.coupleNames} · Made with AsoEbi Manager
      </footer>
    </main>
  );
}
