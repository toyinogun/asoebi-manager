"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { Guest } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  DangerButton,
  ErrorNote,
  Input,
  PageHeader,
  Select,
} from "@/components/ui";

const CATEGORIES = ["FAMILY", "FRIENDS", "COLLEAGUES", "VILLAGE"] as const;
const RSVP = ["PENDING", "ATTENDING", "DECLINED"] as const;

export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState<string>("FAMILY");
  const [partySize, setPartySize] = useState("1");

  const load = useCallback(async () => {
    try {
      setGuests(await api.get<Guest[]>("/api/guests"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load guests");
    }
  }, []);

  useEffect(() => {
    api
      .get<Guest[]>("/api/guests")
      .then(setGuests)
      .catch(() => setError("Failed to load guests"));
  }, []);

  async function addGuest(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/guests", {
        name,
        phone: phone || undefined,
        category,
        partySize: Number(partySize),
      });
      setName("");
      setPhone("");
      setPartySize("1");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add guest");
    }
  }

  async function setRsvp(id: string, rsvpStatus: string) {
    setError(null);
    try {
      await api.patch(`/api/guests/${id}`, { rsvpStatus });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update RSVP");
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.delete(`/api/guests/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete guest");
    }
  }

  const totalHeads = guests.reduce((sum, g) => sum + g.partySize, 0);
  const rsvpCounts = {
    ATTENDING: guests.filter((g) => g.rsvpStatus === "ATTENDING").length,
    PENDING: guests.filter((g) => g.rsvpStatus === "PENDING").length,
    DECLINED: guests.filter((g) => g.rsvpStatus === "DECLINED").length,
  };

  return (
    <div>
      <PageHeader
        title="Guests & RSVP"
        subtitle={`${guests.length} invitations · ${totalHeads} expected heads`}
      />

      <div
        data-testid="rsvp-summary"
        className="mb-6 flex flex-wrap items-center gap-2 text-sm text-stone-600"
      >
        <span className="mr-1 text-xs font-medium tracking-wide text-stone-500 uppercase">
          RSVP tracking
        </span>
        {RSVP.map((s) => (
          <span key={s} className="flex items-center gap-1.5">
            <Badge value={s} />
            <span data-testid={`rsvp-count-${s}`}>{rsvpCounts[s]}</span>
          </span>
        ))}
      </div>

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Add a guest</h2>
        <form onSubmit={addGuest} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Name
            <Input
              data-testid="guest-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chief Emeka Nwosu"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Phone
            <Input
              data-testid="guest-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+234…"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Category
            <Select
              data-testid="guest-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Party size
            <Input
              data-testid="guest-party-size"
              type="number"
              min={1}
              max={50}
              value={partySize}
              onChange={(e) => setPartySize(e.target.value)}
              className="w-24"
            />
          </label>
          <Button type="submit" data-testid="guest-submit">
            Add guest
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      <Card>
        <table className="w-full text-sm" data-testid="guest-table">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="py-2 pr-2 font-medium">Name</th>
              <th className="py-2 pr-2 font-medium">Phone</th>
              <th className="py-2 pr-2 font-medium">Category</th>
              <th className="py-2 pr-2 font-medium">Party</th>
              <th className="py-2 pr-2 font-medium">RSVP</th>
              <th className="py-2 font-medium" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {guests.map((g) => (
              <tr key={g.id}>
                <td className="py-2 pr-2 font-medium text-stone-800">{g.name}</td>
                <td className="py-2 pr-2 text-stone-600">{g.phone ?? "—"}</td>
                <td className="py-2 pr-2">
                  <Badge value={g.category} />
                </td>
                <td className="py-2 pr-2 text-stone-600">{g.partySize}</td>
                <td className="py-2 pr-2">
                  <Select
                    aria-label={`RSVP for ${g.name}`}
                    value={g.rsvpStatus}
                    onChange={(e) => setRsvp(g.id, e.target.value)}
                  >
                    {RSVP.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </Select>
                </td>
                <td className="py-2 text-right">
                  <DangerButton onClick={() => remove(g.id)}>Remove</DangerButton>
                </td>
              </tr>
            ))}
            {guests.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 text-center text-stone-500">
                  No guests yet — add your first invitation above.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
