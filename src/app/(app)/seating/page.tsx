"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { Guest, SeatingTable } from "@/lib/types";
import {
  Button,
  Card,
  DangerButton,
  ErrorNote,
  Input,
  PageHeader,
  Select,
} from "@/components/ui";

export default function SeatingPage() {
  const [tables, setTables] = useState<SeatingTable[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState("10");

  const load = useCallback(async () => {
    try {
      const [tableData, guestData] = await Promise.all([
        api.get<SeatingTable[]>("/api/tables"),
        api.get<Guest[]>("/api/guests"),
      ]);
      setTables(tableData);
      setGuests(guestData);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load seating chart");
    }
  }, []);

  useEffect(() => {
    Promise.all([
      api.get<SeatingTable[]>("/api/tables"),
      api.get<Guest[]>("/api/guests"),
    ])
      .then(([tableData, guestData]) => {
        setTables(tableData);
        setGuests(guestData);
      })
      .catch(() => setError("Failed to load seating chart"));
  }, []);

  async function run(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  async function addTable(e: React.FormEvent) {
    e.preventDefault();
    await run(() =>
      api.post("/api/tables", { name, capacity: Number(capacity) }),
    );
    setName("");
    setCapacity("10");
  }

  const unassigned = guests.filter((g) => !g.tableId);

  return (
    <div>
      <PageHeader
        title="Seating Chart"
        subtitle="Assign guests to tables before the ushers ask you at the hall."
      />

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Add a table</h2>
        <form onSubmit={addTable} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Table name
            <Input
              data-testid="table-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. High Table"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Capacity
            <Input
              data-testid="table-capacity"
              type="number"
              min={1}
              max={100}
              required
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              className="w-24"
            />
          </label>
          <Button type="submit" data-testid="table-submit">
            Add table
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {tables.map((table) => {
          const seatsUsed = table.guests.reduce((sum, g) => sum + g.partySize, 0);
          return (
            <Card key={table.id} data-testid={`table-${table.name}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-medium text-stone-900">{table.name}</h3>
                  <p className="text-sm text-stone-500">
                    {seatsUsed}/{table.capacity} seats filled
                  </p>
                </div>
                <DangerButton onClick={() => run(() => api.delete(`/api/tables/${table.id}`))}>
                  Delete table
                </DangerButton>
              </div>
              <ul className="mt-3 divide-y divide-stone-100">
                {table.guests.map((g) => (
                  <li key={g.id} className="flex items-center justify-between gap-2 py-2">
                    <span className="text-sm text-stone-800">
                      {g.name}{" "}
                      <span className="text-xs text-stone-500">({g.partySize})</span>
                    </span>
                    <DangerButton
                      onClick={() => run(() => api.patch(`/api/guests/${g.id}`, { tableId: null }))}
                    >
                      Unseat
                    </DangerButton>
                  </li>
                ))}
                {table.guests.length === 0 ? (
                  <li className="py-2 text-sm text-stone-500">No guests seated yet.</li>
                ) : null}
              </ul>
            </Card>
          );
        })}
        {tables.length === 0 ? (
          <p className="text-sm text-stone-500">No tables yet.</p>
        ) : null}
      </div>

      <Card className="mt-6">
        <h2 className="font-medium text-stone-900">
          Unassigned guests ({unassigned.length})
        </h2>
        <ul className="mt-3 divide-y divide-stone-100">
          {unassigned.map((g) => (
            <li key={g.id} className="flex items-center justify-between gap-2 py-2">
              <span className="text-sm text-stone-800">
                {g.name} <span className="text-xs text-stone-500">({g.partySize})</span>
              </span>
              <Select
                aria-label={`Assign table for ${g.name}`}
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    void run(() =>
                      api.patch(`/api/guests/${g.id}`, { tableId: e.target.value }),
                    );
                  }
                }}
              >
                <option value="">Seat at…</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </li>
          ))}
          {unassigned.length === 0 ? (
            <li className="py-2 text-sm text-stone-500">Everyone has a seat. Ire o!</li>
          ) : null}
        </ul>
      </Card>
    </div>
  );
}
