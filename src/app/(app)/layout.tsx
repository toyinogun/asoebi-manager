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
    // Sidebar on md+, sticky top bar with a horizontally scrollable nav on
    // mobile — the nav scrolls inside itself, never the document.
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="no-print grid w-full shrink-0 grid-cols-[1fr_auto] items-center bg-emerald-950 px-4 py-4 text-emerald-50 md:flex md:w-60 md:flex-col md:items-stretch md:py-6">
        <Link href="/dashboard" className="px-3 text-lg font-semibold">
          AsoEbi <span className="text-amber-400">Manager</span>
        </Link>
        <div className="flex items-center gap-2 md:order-last md:mt-6 md:block md:border-t md:border-emerald-900 md:pt-4">
          <p className="max-w-28 truncate text-xs text-emerald-300 md:mb-2 md:max-w-none md:px-3">
            {session.user.name}
          </p>
          <SignOutButton />
        </div>
        <nav className="col-span-2 mt-3 flex gap-1 overflow-x-auto pb-1 md:mt-8 md:flex-1 md:flex-col md:overflow-visible md:pb-0">
          {NAV.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="rounded-lg px-3 py-2 text-sm whitespace-nowrap text-emerald-100 hover:bg-emerald-900"
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
