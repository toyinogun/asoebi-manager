"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { WeddingEvent } from "@/lib/types";
import {
  Button,
  Card,
  DangerButton,
  ErrorNote,
  Input,
  PageHeader,
  Select,
} from "@/components/ui";

const TYPES = [
  ["INTRODUCTION", "Introduction"],
  ["TRADITIONAL", "Traditional Engagement"],
  ["WHITE_WEDDING", "White Wedding"],
  ["RECEPTION", "Reception"],
  ["THANKSGIVING", "Thanksgiving"],
] as const;

export default function EventsPage() {
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<string>("TRADITIONAL");
  const [date, setDate] = useState("");
  const [venue, setVenue] = useState("");

  const load = useCallback(async () => {
    try {
      setEvents(await api.get<WeddingEvent[]>("/api/events"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load events");
    }
  }, []);

  useEffect(() => {
    api
      .get<WeddingEvent[]>("/api/events")
      .then(setEvents)
      .catch(() => setError("Failed to load events"));
  }, []);

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/events", {
        name,
        type,
        date: new Date(date).toISOString(),
        venue,
      });
      setName("");
      setDate("");
      setVenue("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add event");
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.delete(`/api/events/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete event");
    }
  }

  return (
    <div>
      <PageHeader
        title="Event Schedule"
        subtitle="From the introduction to the thanksgiving service."
      />

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Add an event</h2>
        <form onSubmit={addEvent} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Name
            <Input
              data-testid="event-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Traditional Engagement"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Type
            <Select data-testid="event-type" value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Date & time
            <Input
              data-testid="event-date"
              type="datetime-local"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Venue
            <Input
              data-testid="event-venue"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Golden Royale Hotel, Enugu"
              className="w-72"
            />
          </label>
          <Button type="submit" data-testid="event-submit">
            Add event
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {events.map((event) => (
          <Card key={event.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-amber-600">
                  {TYPES.find(([v]) => v === event.type)?.[1] ?? event.type}
                </p>
                <h3 className="mt-1 font-medium text-stone-900">{event.name}</h3>
                <p className="mt-1 text-sm text-stone-600">{event.venue}</p>
                <p className="mt-1 text-sm text-stone-500">
                  {new Date(event.date).toLocaleString("en-NG", {
                    dateStyle: "full",
                    timeStyle: "short",
                  })}
                </p>
                {event.notes ? (
                  <p className="mt-2 text-xs text-stone-500">{event.notes}</p>
                ) : null}
              </div>
              <DangerButton onClick={() => remove(event.id)}>Remove</DangerButton>
            </div>
          </Card>
        ))}
        {events.length === 0 ? (
          <p className="text-sm text-stone-500">No events scheduled yet.</p>
        ) : null}
      </div>
    </div>
  );
}
