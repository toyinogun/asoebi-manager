import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ShareButtons } from "@/components/public-widgets";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string; id: string }> };

// Public per-event invite card, part of the public wedding site. The
// invitation must belong to the couple that owns the slug, otherwise 404.
async function loadInvite(slug: string, id: string) {
  const profile = await prisma.weddingProfile.findUnique({ where: { slug } });
  if (!profile) return null;
  const invitation = await prisma.invitation.findFirst({
    where: { id, userId: profile.userId },
    include: { event: true },
  });
  if (!invitation) return null;
  return { profile, invitation };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, id } = await params;
  const data = await loadInvite(slug, id);
  if (!data) return { title: "Invitation not found" };
  return {
    title: `${data.profile.coupleNames} — ${data.invitation.event.name}`,
    description: data.invitation.headline,
  };
}

export default async function InviteCardPage({ params }: Props) {
  const { slug, id } = await params;
  const data = await loadInvite(slug, id);
  if (!data) notFound();
  const { profile, invitation } = data;
  const event = invitation.event;

  const base = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
  const shareUrl = `${base}/w/${profile.slug}/invite/${invitation.id}`;
  const shareText = `${invitation.headline} — ${profile.coupleNames}, ${event.name}.`;

  return (
    <main className="flex min-h-screen items-center justify-center bg-emerald-950 px-4 py-12 sm:px-6">
      <div
        data-testid="invite-card"
        className="w-full max-w-xl overflow-hidden rounded-3xl bg-[#faf7f2] shadow-2xl"
      >
        <div className="bg-gradient-to-b from-amber-400 to-amber-500 px-6 py-3 text-center text-xs font-semibold tracking-[0.3em] text-emerald-950 uppercase">
          You are invited
        </div>
        <div className="px-6 py-10 text-center sm:px-12">
          <p className="text-xs tracking-[0.3em] text-amber-700 uppercase">
            Together with their families
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-emerald-950 sm:text-5xl">
            {profile.coupleNames}
          </h1>
          <p className="mt-6 font-display text-xl text-stone-800">
            {invitation.headline}
          </p>
          {invitation.message ? (
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-stone-600">
              {invitation.message}
            </p>
          ) : null}

          <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-amber-200 bg-white px-6 py-6">
            <p className="font-medium text-emerald-950">{event.name}</p>
            <p className="mt-2 text-sm text-stone-600">
              {event.date.toLocaleDateString("en-NG", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="text-sm text-stone-600">
              {event.date.toLocaleTimeString("en-NG", {
                hour: "numeric",
                minute: "2-digit",
                timeZone: "Africa/Lagos",
              })}
            </p>
            <p className="mt-2 text-sm text-stone-600">{event.venue}</p>
          </div>

          <div className="mt-8">
            <ShareButtons shareUrl={shareUrl} shareText={shareText} />
          </div>

          <Link
            href={`/w/${profile.slug}#rsvp`}
            className="mt-6 inline-block text-sm font-medium text-emerald-800 underline-offset-4 hover:underline"
          >
            RSVP on our wedding website →
          </Link>
        </div>
      </div>
    </main>
  );
}
