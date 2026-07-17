"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { Album } from "@/lib/types";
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

// Photobook: albums with locally stored uploads, shown here and in the
// public gallery.
export default function PhotobookPage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [albumName, setAlbumName] = useState("");
  const [uploadAlbumId, setUploadAlbumId] = useState("");
  const [caption, setCaption] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const data = await api.get<Album[]>("/api/albums");
    setAlbums(data);
    if (data.length > 0 && !data.some((a) => a.id === uploadAlbumId)) {
      setUploadAlbumId(data[0].id);
    }
  }

  useEffect(() => {
    api
      .get<Album[]>("/api/albums")
      .then((data) => {
        setAlbums(data);
        if (data.length > 0) setUploadAlbumId(data[0].id);
      })
      .catch(() => setError("Failed to load albums"))
      .finally(() => setLoading(false));
  }, []);

  async function addAlbum(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/albums", { name: albumName });
      setAlbumName("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create album");
    }
  }

  async function uploadPhoto(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !uploadAlbumId) return;
    setError(null);
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("albumId", uploadAlbumId);
      if (caption) form.append("caption", caption);
      const res = await fetch("/api/photos", { method: "POST", body: form });
      const body = await res.json();
      if (!res.ok || !body.success) throw new Error(body.error ?? "Upload failed");
      setFile(null);
      setCaption("");
      (document.getElementById("photo-file") as HTMLInputElement | null)?.form?.reset();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function removePhoto(id: string) {
    setError(null);
    try {
      await api.delete(`/api/photos/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete photo");
    }
  }

  async function removeAlbum(id: string) {
    setError(null);
    try {
      await api.delete(`/api/albums/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete album");
    }
  }

  const photoCount = albums.reduce((sum, a) => sum + a.photos.length, 0);

  return (
    <div>
      <PageHeader
        title="Photobook"
        subtitle={`${albums.length} albums · ${photoCount} photos — everything here also shows in your public gallery`}
      />

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-medium text-stone-900">New album</h2>
          <form onSubmit={addAlbum} className="flex flex-wrap items-end gap-3">
            <label className="flex min-w-0 grow flex-col gap-1 text-xs font-medium text-stone-600">
              Album name
              <Input
                data-testid="album-name"
                required
                value={albumName}
                onChange={(e) => setAlbumName(e.target.value)}
                placeholder="e.g. Pre-Wedding Shoot"
              />
            </label>
            <Button type="submit" data-testid="album-submit">
              Create album
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-3 font-medium text-stone-900">Upload a photo</h2>
          {albums.length === 0 ? (
            <p className="text-sm text-stone-500">Create an album first.</p>
          ) : (
            <form onSubmit={uploadPhoto} className="flex flex-wrap items-end gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
                Album
                <Select
                  data-testid="photo-album"
                  value={uploadAlbumId}
                  onChange={(e) => setUploadAlbumId(e.target.value)}
                >
                  {albums.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
                Caption
                <Input
                  data-testid="photo-caption"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Optional"
                />
              </label>
              <label className="flex min-w-0 grow flex-col gap-1 text-xs font-medium text-stone-600">
                Image (JPEG, PNG, WebP, GIF — max 5 MB)
                <input
                  id="photo-file"
                  type="file"
                  data-testid="photo-file"
                  required
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="text-sm text-stone-600 file:mr-2 file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-sm file:text-stone-700"
                />
              </label>
              <Button type="submit" disabled={busy || !file} data-testid="photo-submit">
                {busy ? "Uploading…" : "Upload"}
              </Button>
            </form>
          )}
        </Card>
      </div>

      <div className="mb-6">
        <ErrorNote message={error} />
      </div>

      {loading ? (
        <LoadingRows rows={4} />
      ) : albums.length === 0 ? (
        <EmptyState
          title="No albums yet"
          hint="Create an album for each moment — the introduction, the pre-wedding shoot, the big day — and upload your photos."
        />
      ) : (
        <div className="space-y-8">
          {albums.map((album) => (
            <section key={album.id} aria-label={album.name}>
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="font-display text-xl text-stone-900">
                  {album.name}{" "}
                  <span className="text-sm font-normal text-stone-500">
                    · {album.photos.length} photos
                  </span>
                </h2>
                <DangerButton onClick={() => removeAlbum(album.id)}>
                  Delete album
                </DangerButton>
              </div>
              {album.photos.length === 0 ? (
                <EmptyState
                  title="Nothing here yet"
                  hint="Upload the first photo to this album above."
                />
              ) : (
                <div
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
                  data-testid={`album-grid-${album.id}`}
                >
                  {album.photos.map((p) => (
                    <figure key={p.id} className="group relative">
                      <Image
                        src={`/api/public/photos/${p.id}`}
                        alt={p.caption ?? p.originalName}
                        width={400}
                        height={300}
                        className="aspect-[4/3] w-full rounded-xl object-cover"
                      />
                      {p.caption ? (
                        <figcaption className="mt-1 truncate text-xs text-stone-500">
                          {p.caption}
                        </figcaption>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => removePhoto(p.id)}
                        className="absolute top-2 right-2 rounded-lg bg-black/60 px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100 focus:opacity-100"
                      >
                        Delete
                      </button>
                    </figure>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
