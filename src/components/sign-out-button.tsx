"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      data-testid="sign-out"
      onClick={async () => {
        await authClient.signOut();
        router.push("/sign-in");
        router.refresh();
      }}
      className="w-full rounded-lg border border-emerald-700 px-3 py-2 text-left text-sm text-emerald-100 hover:bg-emerald-800"
    >
      Sign out
    </button>
  );
}
