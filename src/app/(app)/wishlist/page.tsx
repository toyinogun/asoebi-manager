"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { api, naira } from "@/lib/client-api";
import type { Photo, WishlistItem } from "@/lib/types";
import {
  Button,
  Card,
  DangerButton,
  EmptyState,
  ErrorNote,
  Input,
  LoadingRows,
  PageHeader,
} from "@/components/ui";

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setItems(await api.get<WishlistItem[]>("/api/wishlist"));
  }

  useEffect(() => {
    api
      .get<WishlistItem[]>("/api/wishlist")
      .then(setItems)
      .catch(() => setError("Failed to load wishlist"))
      .finally(() => setLoading(false));
  }, []);

  async function addItem(e: React.FormEvent) {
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
      await api.post("/api/wishlist", {
        name,
        priceNaira: Number(price),
        photoId,
      });
      setName("");
      setPrice("");
      setFile(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add item");
    } finally {
      setBusy(false);
    }
  }

  async function unclaim(id: string) {
    setError(null);
    try {
      await api.patch(`/api/wishlist/${id}`, { claimedByName: null });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update item");
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.delete(`/api/wishlist/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete item");
    }
  }

  const claimed = items.filter((i) => i.claimedByName).length;

  return (
    <div>
      <PageHeader
        title="Gift Wishlist"
        subtitle={`${items.length} items · ${claimed} claimed by guests`}
      />

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Add a wishlist item</h2>
        <form onSubmit={addItem} className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-0 grow flex-col gap-1 text-xs font-medium text-stone-600">
            Item
            <Input
              data-testid="wish-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. KitchenAid Stand Mixer"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Price (₦)
            <Input
              data-testid="wish-price"
              required
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-36"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Photo (optional)
            <input
              type="file"
              data-testid="wish-photo"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="text-sm text-stone-600 file:mr-2 file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-sm file:text-stone-700"
            />
          </label>
          <Button type="submit" disabled={busy} data-testid="wish-submit">
            {busy ? "Adding…" : "Add item"}
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      {loading ? (
        <LoadingRows rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          hint="Add gifts your guests can claim from your public wedding site — from cookware to the honeymoon fund."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="p-0" data-testid={`wishlist-${item.id}`}>
              {item.photo ? (
                <Image
                  src={`/api/public/photos/${item.photo.id}`}
                  alt=""
                  width={600}
                  height={300}
                  className="h-32 w-full rounded-t-xl object-cover"
                />
              ) : (
                <div className="flex h-32 w-full items-center justify-center rounded-t-xl bg-gradient-to-br from-amber-50 to-emerald-50 font-display text-2xl text-emerald-900/50">
                  ♥
                </div>
              )}
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-stone-900">{item.name}</p>
                    <p className="mt-0.5 text-sm text-stone-500">
                      {naira(item.priceNaira)}
                    </p>
                  </div>
                  <DangerButton onClick={() => remove(item.id)}>Remove</DangerButton>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  {item.claimedByName ? (
                    <>
                      <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                        CLAIMED
                      </span>
                      <span
                        className="truncate text-xs text-stone-600"
                        data-testid={`claimed-by-${item.id}`}
                      >
                        Claimed by {item.claimedByName}
                      </span>
                      <button
                        type="button"
                        onClick={() => unclaim(item.id)}
                        className="ml-auto shrink-0 text-xs text-stone-400 underline-offset-2 hover:underline"
                      >
                        Unclaim
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-stone-400">Not yet claimed</span>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
