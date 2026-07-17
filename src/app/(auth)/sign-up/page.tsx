"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Button, Card, ErrorNote, Input } from "@/components/ui";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: authError } = await authClient.signUp.email({ name, email, password });
    setBusy(false);
    if (authError) {
      setError(authError.message ?? "Could not create your account.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <Card className="w-full max-w-md">
        <h1 className="text-xl font-semibold text-emerald-900">Create your account</h1>
        <p className="mt-1 text-sm text-stone-500">
          Start organising the guest list, aso-ebi and vendors today.
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
            Full name
            <Input
              type="text"
              name="name"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
            Email
            <Input
              type="email"
              name="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium text-stone-700">
            Password (min 8 characters)
            <Input
              type="password"
              name="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <ErrorNote message={error} />
          <Button type="submit" disabled={busy}>
            {busy ? "Creating account…" : "Sign up"}
          </Button>
        </form>
        <p className="mt-4 text-sm text-stone-500">
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-emerald-800 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </main>
  );
}
