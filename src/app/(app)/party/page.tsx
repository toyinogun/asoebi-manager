"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { PartyMember, Photo } from "@/lib/types";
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

const ROLES = [
  ["CHIEF_BRIDESMAID", "Chief Bridesmaid"],
  ["BEST_MAN", "Best Man"],
  ["BRIDESMAID", "Bridesmaid"],
  ["GROOMSMAN", "Groomsman"],
  ["LITTLE_BRIDE", "Little Bride"],
  ["PAGE_BOY", "Page Boy"],
  ["FLOWER_GIRL", "Flower Girl"],
] as const;

const roleLabel = (role: string) =>
  ROLES.find(([r]) => r === role)?.[1] ?? role;

export default function WeddingPartyPage() {
  const [members, setMembers] = useState<PartyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState<string>("BRIDESMAID");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setMembers(await api.get<PartyMember[]>("/api/party"));
  }

  useEffect(() => {
    api
      .get<PartyMember[]>("/api/party")
      .then(setMembers)
      .catch(() => setError("Failed to load wedding party"))
      .finally(() => setLoading(false));
  }, []);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      let photoId: string | null = null;
      if (file) {
        const form = new FormData();
        form.append("file", file);
        const res = await fetch("/api/photos", { method: "POST", body: form });
        const body = await res.json();
        if (!res.ok || !body.success) throw new Error(body.error ?? "Upload failed");
        photoId = (body.data as Photo).id;
      }
      await api.post("/api/party", { name, role, photoId });
      setName("");
      setFile(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add member");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.delete(`/api/party/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove member");
    }
  }

  return (
    <div>
      <PageHeader
        title="Wedding Party"
        subtitle={`${members.length} people standing with you — they also appear on your public site`}
      />

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Add to the train</h2>
        <form onSubmit={addMember} className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-0 grow flex-col gap-1 text-xs font-medium text-stone-600">
            Name
            <Input
              data-testid="party-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chinwe Eze"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Role
            <Select
              data-testid="party-role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              {ROLES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Photo (optional)
            <input
              type="file"
              data-testid="party-photo"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm text-stone-600 file:mr-2 file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-sm file:text-stone-700"
            />
          </label>
          <Button type="submit" disabled={busy} data-testid="party-submit">
            {busy ? "Adding…" : "Add member"}
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      {loading ? (
        <LoadingRows rows={4} />
      ) : members.length === 0 ? (
        <EmptyState
          title="No wedding party yet"
          hint="Add your chief bridesmaid, best man, the train, the little bride and the page boys."
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {members.map((m) => (
            <Card key={m.id} className="text-center" data-testid={`party-${m.id}`}>
              {m.photo ? (
                <Image
                  src={`/api/public/photos/${m.photo.id}`}
                  alt={`Portrait of ${m.name}`}
                  width={200}
                  height={200}
                  className="mx-auto aspect-square w-24 rounded-full object-cover"
                />
              ) : (
                <div
                  aria-hidden
                  className="mx-auto flex aspect-square w-24 items-center justify-center rounded-full bg-emerald-100 font-display text-2xl text-emerald-800"
                >
                  {m.name
                    .split(" ")
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join("")}
                </div>
              )}
              <p className="mt-3 truncate font-medium text-stone-900">{m.name}</p>
              <p className="text-xs tracking-widest text-amber-700 uppercase">
                {roleLabel(m.role)}
              </p>
              <div className="mt-3">
                <DangerButton onClick={() => remove(m.id)}>Remove</DangerButton>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
