import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

const NAV = [
  ["/dashboard", "Dashboard"],
  ["/checklist", "Checklist"],
  ["/guests", "Guests & RSVP"],
  ["/aso-ebi", "Aso-Ebi"],
  ["/events", "Events"],
  ["/invitations", "Invitations"],
  ["/vendors", "Vendors & Budget"],
  ["/gifts", "Cash Gifts"],
  ["/wishlist", "Wishlist"],
  ["/photos", "Photobook"],
  ["/party", "Wedding Party"],
  ["/seating", "Seating Chart"],
  ["/website", "Wedding Website"],
  ["/export", "Invitation List"],
] as const;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Real session validation (the proxy only does an optimistic cookie check).
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  return (
    <div className="flex min-h-screen">
      <aside className="no-print flex w-60 shrink-0 flex-col bg-emerald-950 px-4 py-6 text-emerald-50">
        <Link href="/dashboard" className="px-3 text-lg font-semibold">
          AsoEbi <span className="text-amber-400">Manager</span>
        </Link>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="rounded-lg px-3 py-2 text-sm text-emerald-100 hover:bg-emerald-900"
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 border-t border-emerald-900 pt-4">
          <p className="mb-2 truncate px-3 text-xs text-emerald-300">
            {session.user.name}
          </p>
          <SignOutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-8 py-8">{children}</main>
    </div>
  );
}
