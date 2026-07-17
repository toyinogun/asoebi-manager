"use client";

import { useCallback, useEffect, useState } from "react";
import { api, naira } from "@/lib/client-api";
import type { AsoEbiGroup } from "@/lib/types";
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

const STATUSES = ["UNPAID", "PARTIAL", "PAID"] as const;

export default function AsoEbiPage() {
  const [groups, setGroups] = useState<AsoEbiGroup[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [fabric, setFabric] = useState("");
  const [price, setPrice] = useState("");
  const [memberNames, setMemberNames] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    try {
      setGroups(await api.get<AsoEbiGroup[]>("/api/aso-ebi"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load groups");
    }
  }, []);

  useEffect(() => {
    api
      .get<AsoEbiGroup[]>("/api/aso-ebi")
      .then(setGroups)
      .catch(() => setError("Failed to load groups"));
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

  async function addGroup(e: React.FormEvent) {
    e.preventDefault();
    await run(() =>
      api.post("/api/aso-ebi", { name, fabric, priceNaira: Number(price) }),
    );
    setName("");
    setFabric("");
    setPrice("");
  }

  return (
    <div>
      <PageHeader
        title="Aso-Ebi Coordination"
        subtitle="Fabric groups, prices and member payment status."
      />

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">New fabric group</h2>
        <form onSubmit={addGroup} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Group name
            <Input
              data-testid="group-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Bride's Friends"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Fabric
            <Input
              data-testid="group-fabric"
              required
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              placeholder="e.g. Coral French Lace"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Price (₦)
            <Input
              data-testid="group-price"
              type="number"
              min={0}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-32"
            />
          </label>
          <Button type="submit" data-testid="group-submit">
            Add group
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map((group) => (
          <Card key={group.id} data-testid={`group-${group.name}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-medium text-stone-900">{group.name}</h3>
                <p className="text-sm text-stone-500">
                  {group.fabric} · {naira(group.priceNaira)}
                </p>
              </div>
              <DangerButton onClick={() => run(() => api.delete(`/api/aso-ebi/${group.id}`))}>
                Delete group
              </DangerButton>
            </div>

            <ul className="mt-4 divide-y divide-stone-100">
              {group.members.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-2 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-800">{m.name}</p>
                    <p className="text-xs text-stone-500">
                      Paid {naira(m.amountPaidNaira)} of {naira(group.priceNaira)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge value={m.paymentStatus} />
                    <Select
                      aria-label={`Payment status for ${m.name}`}
                      value={m.paymentStatus}
                      onChange={(e) =>
                        run(() =>
                          api.patch(`/api/aso-ebi/members/${m.id}`, {
                            paymentStatus: e.target.value,
                            amountPaidNaira:
                              e.target.value === "PAID"
                                ? group.priceNaira
                                : e.target.value === "UNPAID"
                                  ? 0
                                  : undefined,
                          }),
                        )
                      }
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Select>
                  </div>
                </li>
              ))}
              {group.members.length === 0 ? (
                <li className="py-2 text-sm text-stone-500">No members yet.</li>
              ) : null}
            </ul>

            <form
              className="mt-3 flex items-end gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const memberName = memberNames[group.id]?.trim();
                if (!memberName) return;
                await run(() =>
                  api.post(`/api/aso-ebi/${group.id}/members`, { name: memberName }),
                );
                setMemberNames((prev) => ({ ...prev, [group.id]: "" }));
              }}
            >
              <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-stone-600">
                Add member
                <Input
                  value={memberNames[group.id] ?? ""}
                  onChange={(e) =>
                    setMemberNames((prev) => ({ ...prev, [group.id]: e.target.value }))
                  }
                  placeholder="Member name"
                />
              </label>
              <Button type="submit">Add</Button>
            </form>
          </Card>
        ))}
        {groups.length === 0 ? (
          <p className="text-sm text-stone-500">No fabric groups yet.</p>
        ) : null}
      </div>
    </div>
  );
}
