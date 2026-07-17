import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui";
import { PrintButton } from "@/components/print-button";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<string, string> = {
  FAMILY: "Family",
  FRIENDS: "Friends",
  COLLEAGUES: "Colleagues",
  VILLAGE: "Village / Hometown Delegation",
};

export default async function ExportPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const guests = await prisma.guest.findMany({
    where: { userId: session.user.id },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
  const totalHeads = guests.reduce((sum, g) => sum + g.partySize, 0);
  const categories = Object.keys(CATEGORY_LABELS).filter((c) =>
    guests.some((g) => g.category === c),
  );

  return (
    <div>
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          title="Printable invitation list"
          subtitle={`${guests.length} invitations · ${totalHeads} expected heads`}
        />
        <PrintButton />
      </div>

      {categories.map((category) => {
        const rows = guests.filter((g) => g.category === category);
        return (
          <section key={category} className="mb-8">
            <h2 className="mb-2 border-b-2 border-emerald-800 pb-1 font-semibold text-emerald-900">
              {CATEGORY_LABELS[category]} ({rows.length})
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-stone-500">
                  <th className="py-1 pr-2 font-medium">#</th>
                  <th className="py-1 pr-2 font-medium">Name</th>
                  <th className="py-1 pr-2 font-medium">Phone</th>
                  <th className="py-1 pr-2 font-medium">Party size</th>
                  <th className="py-1 font-medium">RSVP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((g, i) => (
                  <tr key={g.id}>
                    <td className="py-1.5 pr-2 text-stone-400">{i + 1}</td>
                    <td className="py-1.5 pr-2 font-medium text-stone-800">{g.name}</td>
                    <td className="py-1.5 pr-2 text-stone-600">{g.phone ?? "—"}</td>
                    <td className="py-1.5 pr-2 text-stone-600">{g.partySize}</td>
                    <td className="py-1.5 text-stone-600">{g.rsvpStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      })}
      {guests.length === 0 ? (
        <p className="text-sm text-stone-500">No guests yet — add some from the Guests page.</p>
      ) : null}
    </div>
  );
}
