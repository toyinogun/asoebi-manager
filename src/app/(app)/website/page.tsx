"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { Photo, WeddingProfile } from "@/lib/types";
import {
  Button,
  Card,
  ErrorNote,
  Input,
  LoadingRows,
  PageHeader,
} from "@/components/ui";

// Settings for the public wedding website: address (slug), couple names,
// story, wedding date and hero image.
export default function WebsitePage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [slug, setSlug] = useState("");
  const [coupleNames, setCoupleNames] = useState("");
  const [story, setStory] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [heroPhotoId, setHeroPhotoId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api
      .get<WeddingProfile | null>("/api/profile")
      .then((p) => {
        if (p) {
          setSlug(p.slug);
          setCoupleNames(p.coupleNames);
          setStory(p.story ?? "");
          setWeddingDate(p.weddingDate ? p.weddingDate.slice(0, 10) : "");
          setHeroPhotoId(p.heroPhotoId);
        }
      })
      .catch(() => setError("Failed to load your website settings"))
      .finally(() => setLoading(false));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    try {
      await api.put("/api/profile", {
        slug,
        coupleNames,
        story: story || null,
        weddingDate: weddingDate ? new Date(weddingDate).toISOString() : null,
        heroPhotoId,
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    }
  }

  async function uploadHero(file: File) {
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/photos", { method: "POST", body: form });
      const body = await res.json();
      if (!res.ok || !body.success) {
        throw new Error(body.error ?? "Upload failed");
      }
      const photo = body.data as Photo;
      setHeroPhotoId(photo.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Wedding Website" />
        <LoadingRows rows={4} />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Wedding Website"
        subtitle="A public page your guests can visit to read your story, see the schedule and RSVP."
      />

      {slug ? (
        <Card className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-stone-900">Your website is live</p>
            <p className="text-sm text-stone-500">/w/{slug}</p>
          </div>
          <Link
            href={`/w/${slug}`}
            target="_blank"
            data-testid="view-site"
            className="rounded-lg border border-emerald-800 px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
          >
            View public site
          </Link>
        </Card>
      ) : null}

      <Card>
        <form onSubmit={save} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
              Couple names
              <Input
                data-testid="site-couple-names"
                required
                value={coupleNames}
                onChange={(e) => setCoupleNames(e.target.value)}
                placeholder="e.g. Adaeze & Emeka"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
              Website address
              <div className="flex items-center gap-1">
                <span className="text-sm text-stone-500">/w/</span>
                <Input
                  data-testid="site-slug"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="adaeze-and-emeka"
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  title="Lowercase letters, numbers and dashes"
                  className="flex-1"
                />
              </div>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Wedding date
            <Input
              data-testid="site-date"
              type="date"
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
              className="sm:w-60"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Your story
            <textarea
              data-testid="site-story"
              value={story}
              onChange={(e) => setStory(e.target.value)}
              rows={5}
              maxLength={5000}
              placeholder="How you met, the proposal, and the journey to the aisle…"
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder-stone-400 focus:border-emerald-700 focus:outline-none"
            />
          </label>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-stone-600">Hero image</p>
            {heroPhotoId ? (
              <Image
                src={`/api/public/photos/${heroPhotoId}`}
                alt="Current hero image"
                width={640}
                height={240}
                className="h-40 w-full max-w-xl rounded-xl object-cover"
              />
            ) : (
              <p className="text-sm text-stone-500">
                No hero image yet — upload a landscape photo for the top of your site.
              </p>
            )}
            <label className="text-sm text-stone-700">
              <span className="mr-2 inline-block cursor-pointer rounded-lg border border-stone-300 px-3 py-2 text-sm hover:bg-stone-50">
                {uploading ? "Uploading…" : "Upload hero image"}
              </span>
              <input
                type="file"
                data-testid="hero-upload"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadHero(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>

          <ErrorNote message={error} />
          {saved ? (
            <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
              Saved! Your public site is up to date.
            </p>
          ) : null}
          <div>
            <Button type="submit" data-testid="site-save">
              Save website
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
