"use client";

import { useCallback, useEffect, useState } from "react";
import { api, naira } from "@/lib/client-api";
import type { CashGift, WeddingEvent } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  DangerButton,
  ErrorNote,
  Input,
  PageHeader,
  Select,
  Stat,
} from "@/components/ui";

const METHODS = ["SPRAY", "TRANSFER", "ENVELOPE"] as const;

export default function GiftsPage() {
  const [gifts, setGifts] = useState<CashGift[]>([]);
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [giverName, setGiverName] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<string>("SPRAY");
  const [eventId, setEventId] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    try {
      const [giftData, eventData] = await Promise.all([
        api.get<CashGift[]>("/api/gifts"),
        api.get<WeddingEvent[]>("/api/events"),
      ]);
      setGifts(giftData);
      setEvents(eventData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load cash gifts");
    }
  }, []);

  useEffect(() => {
    Promise.all([
      api.get<CashGift[]>("/api/gifts"),
      api.get<WeddingEvent[]>("/api/events"),
    ])
      .then(([giftData, eventData]) => {
        setGifts(giftData);
        setEvents(eventData);
      })
      .catch(() => setError("Failed to load cash gifts"));
  }, []);

  async function addGift(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/gifts", {
        giverName,
        amountNaira: Number(amount),
        method,
        note: note || undefined,
        eventId: eventId || undefined,
      });
      setGiverName("");
      setAmount("");
      setNote("");
      setEventId("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to log gift");
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.delete(`/api/gifts/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete gift");
    }
  }

  const total = gifts.reduce((sum, g) => sum + g.amountNaira, 0);
  const sprayed = gifts
    .filter((g) => g.method === "SPRAY")
    .reduce((sum, g) => sum + g.amountNaira, 0);

  return (
    <div>
      <PageHeader
        title="Spraying & Cash Gifts"
        subtitle="Every naira sprayed, transferred or handed over in an envelope."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total received" value={naira(total)} />
        <Stat label="Sprayed on the dance floor" value={naira(sprayed)} />
        <Stat label="Gifts logged" value={`${gifts.length}`} />
      </div>

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Log a gift</h2>
        <form onSubmit={addGift} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Giver
            <Input
              data-testid="gift-giver"
              required
              value={giverName}
              onChange={(e) => setGiverName(e.target.value)}
              placeholder="e.g. Chief Emeka Nwosu"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Amount (₦)
            <Input
              data-testid="gift-amount"
              type="number"
              min={0}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-36"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Method
            <Select
              data-testid="gift-method"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Event
            <Select
              data-testid="gift-event"
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
            >
              <option value="">— none —</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Note
            <Input
              data-testid="gift-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="optional"
            />
          </label>
          <Button type="submit" data-testid="gift-submit">
            Log gift
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="py-2 pr-2 font-medium">Giver</th>
              <th className="py-2 pr-2 font-medium">Amount</th>
              <th className="py-2 pr-2 font-medium">Method</th>
              <th className="py-2 pr-2 font-medium">Event</th>
              <th className="py-2 pr-2 font-medium">Note</th>
              <th className="py-2 font-medium" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {gifts.map((g) => (
              <tr key={g.id}>
                <td className="py-2 pr-2 font-medium text-stone-800">{g.giverName}</td>
                <td className="py-2 pr-2 text-stone-600">{naira(g.amountNaira)}</td>
                <td className="py-2 pr-2">
                  <Badge value={g.method} />
                </td>
                <td className="py-2 pr-2 text-stone-600">{g.event?.name ?? "—"}</td>
                <td className="py-2 pr-2 text-stone-500">{g.note ?? "—"}</td>
                <td className="py-2 text-right">
                  <DangerButton onClick={() => remove(g.id)}>Remove</DangerButton>
                </td>
              </tr>
            ))}
            {gifts.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 text-center text-stone-500">
                  Nothing logged yet — the spraying is still coming!
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
