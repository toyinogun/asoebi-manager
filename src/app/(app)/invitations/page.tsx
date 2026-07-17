"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { Invitation, WeddingEvent, WeddingProfile } from "@/lib/types";
import {
  Button,
  Card,
  DangerButton,
  EmptyState,
  ErrorNote,
  Input,
  LoadingRows,
  PageHeader,
  Select,
} from "@/components/ui";

export default function InvitationsPage() {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [slug, setSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [eventId, setEventId] = useState("");
  const [headline, setHeadline] = useState("");
  const [message, setMessage] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  async function load() {
    setInvitations(await api.get<Invitation[]>("/api/invitations"));
  }

  useEffect(() => {
    Promise.all([
      api.get<Invitation[]>("/api/invitations"),
      api.get<WeddingEvent[]>("/api/events"),
      api.get<WeddingProfile | null>("/api/profile"),
    ])
      .then(([inv, evts, profile]) => {
        setInvitations(inv);
        setEvents(evts);
        setSlug(profile?.slug ?? null);
        if (evts.length > 0) setEventId(evts[0].id);
      })
      .catch(() => setError("Failed to load invitations"))
      .finally(() => setLoading(false));
  }, []);

  async function addInvitation(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/invitations", {
        eventId,
        headline,
        message: message || null,
      });
      setHeadline("");
      setMessage("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create invitation");
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.delete(`/api/invitations/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete invitation");
    }
  }

  function inviteUrl(id: string) {
    return slug ? `${window.location.origin}/w/${slug}/invite/${id}` : null;
  }

  return (
    <div>
      <PageHeader
        title="Digital Invitations"
        subtitle="A shareable invite card per event — send it on WhatsApp and track RSVPs on the guests page."
      />

      {!loading && !slug ? (
        <Card className="mb-6 border-amber-300 bg-amber-50">
          <p className="text-sm text-amber-900">
            Set up your{" "}
            <Link href="/website" className="font-medium underline underline-offset-2">
              wedding website
            </Link>{" "}
            first — invite cards live on your public site address.
          </p>
        </Card>
      ) : null}

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Create an invite card</h2>
        {events.length === 0 && !loading ? (
          <p className="text-sm text-stone-500">
            Add an <Link href="/events" className="font-medium text-emerald-800 underline underline-offset-2">event</Link> first —
            every invite card belongs to one celebration.
          </p>
        ) : (
          <form onSubmit={addInvitation} className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
              Event
              <Select
                data-testid="invite-event"
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name}
                  </option>
                ))}
              </Select>
            </label>
            <label className="flex min-w-0 grow flex-col gap-1 text-xs font-medium text-stone-600">
              Headline
              <Input
                data-testid="invite-headline"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. You are warmly invited to our Igba Nkwu"
              />
            </label>
            <label className="flex min-w-0 grow flex-col gap-1 text-xs font-medium text-stone-600">
              Message (optional)
              <Input
                data-testid="invite-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="A warm note for your guests"
              />
            </label>
            <Button type="submit" data-testid="invite-submit">
              Create card
            </Button>
          </form>
        )}
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      {loading ? (
        <LoadingRows rows={3} />
      ) : invitations.length === 0 ? (
        <EmptyState
          title="No invite cards yet"
          hint="Create a card for each celebration — traditional, white wedding, reception — and share the link on WhatsApp."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {invitations.map((inv) => {
            const url = inviteUrl(inv.id);
            const wa = url
              ? `https://wa.me/?text=${encodeURIComponent(`${inv.headline} — ${inv.event.name}. ${url}`)}`
              : null;
            return (
              <Card key={inv.id} data-testid={`invitation-${inv.id}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-wide text-amber-700 uppercase">
                      {inv.event.name}
                    </p>
                    <p className="mt-1 font-display text-lg text-stone-900">
                      {inv.headline}
                    </p>
                    {inv.message ? (
                      <p className="mt-1 line-clamp-2 text-sm text-stone-500">
                        {inv.message}
                      </p>
                    ) : null}
                  </div>
                  <DangerButton onClick={() => remove(inv.id)}>Delete</DangerButton>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {url ? (
                    <>
                      <Link
                        href={`/w/${slug}/invite/${inv.id}`}
                        target="_blank"
                        data-testid={`invite-view-${inv.id}`}
                        className="rounded-lg border border-emerald-800 px-3 py-1.5 text-xs font-medium text-emerald-900 hover:bg-emerald-50"
                      >
                        View card
                      </Link>
                      <a
                        href={wa ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                      >
                        Share on WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(url).catch(() => {});
                          setCopiedId(inv.id);
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                      >
                        {copiedId === inv.id ? "Copied!" : "Copy link"}
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-stone-500">
                      Set up your wedding website to get a shareable link.
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
