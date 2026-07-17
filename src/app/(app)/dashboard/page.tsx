import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { naira } from "@/lib/client-api";
import { Badge, Card, PageHeader, Stat } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  const userId = session.user.id;

  const [guests, vendors, gifts, groups, events, tasks, wishlist] = await Promise.all([
    prisma.guest.findMany({ where: { userId } }),
    prisma.vendor.findMany({ where: { userId } }),
    prisma.cashGift.findMany({ where: { userId } }),
    prisma.asoEbiGroup.findMany({ where: { userId }, include: { members: true } }),
    prisma.event.findMany({ where: { userId }, orderBy: { date: "asc" }, take: 5 }),
    prisma.checklistTask.findMany({ where: { userId } }),
    prisma.wishlistItem.findMany({ where: { userId } }),
  ]);

  const totalHeads = guests.reduce((sum, g) => sum + g.partySize, 0);
  const attending = guests.filter((g) => g.rsvpStatus === "ATTENDING").length;
  const pending = guests.filter((g) => g.rsvpStatus === "PENDING").length;
  const declined = guests.filter((g) => g.rsvpStatus === "DECLINED").length;
  const totalBudget = vendors.reduce((sum, v) => sum + v.budgetNaira, 0);
  const totalPaid = vendors.reduce((sum, v) => sum + v.paidNaira, 0);
  const totalGifts = gifts.reduce((sum, g) => sum + g.amountNaira, 0);
  const members = groups.flatMap((g) => g.members);
  const paidMembers = members.filter((m) => m.paymentStatus === "PAID").length;
  const doneTasks = tasks.filter((t) => t.completed).length;
  const checklistPct =
    tasks.length === 0 ? 0 : Math.round((doneTasks / tasks.length) * 100);
  const claimedWishes = wishlist.filter((w) => w.claimedByName).length;

  return (
    <div>
      <PageHeader
        title={`Ẹ kú àárọ̀, ${session.user.name.split(" ")[0]}!`}
        subtitle="Here is how the celebration is shaping up."
      />
      <Card className="mb-6" data-testid="progress-summary">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Checklist
            </p>
            <p
              data-testid="dashboard-checklist-pct"
              className="mt-1 font-display text-2xl font-semibold text-emerald-900"
            >
              {checklistPct}%
            </p>
            <div
              role="progressbar"
              aria-valuenow={checklistPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Checklist progress"
              className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200"
            >
              <div
                className="h-full rounded-full bg-emerald-700"
                style={{ width: `${checklistPct}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-stone-500">
              {doneTasks} of {tasks.length} tasks done
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              RSVP responses
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-emerald-900">
              {attending} attending
            </p>
            <p className="mt-2 text-xs text-stone-500">
              {pending} pending · {declined} declined · {claimedWishes} wishlist
              gifts claimed
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              Budget vs paid
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-emerald-900">
              {naira(totalPaid)}
            </p>
            <p className="mt-2 text-xs text-stone-500">
              of {naira(totalBudget)} committed to vendors
            </p>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Guests invited"
          value={`${guests.length}`}
          hint={`${totalHeads} total heads · ${attending} attending`}
        />
        <Stat
          label="Vendor budget"
          value={naira(totalBudget)}
          hint={`${naira(totalPaid)} paid so far`}
        />
        <Stat
          label="Cash gifts & spraying"
          value={naira(totalGifts)}
          hint={`${gifts.length} gifts logged`}
        />
        <Stat
          label="Aso-ebi payments"
          value={`${paidMembers}/${members.length}`}
          hint="members fully paid"
        />
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-medium text-stone-900">Upcoming events</h2>
          <ul className="mt-3 divide-y divide-stone-100">
            {events.length === 0 ? (
              <li className="py-2 text-sm text-stone-500">No events yet.</li>
            ) : (
              events.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-2 py-2">
                  <div>
                    <p className="text-sm font-medium text-stone-800">{e.name}</p>
                    <p className="text-xs text-stone-500">{e.venue}</p>
                  </div>
                  <p className="shrink-0 text-xs text-stone-500">
                    {e.date.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </li>
              ))
            )}
          </ul>
        </Card>
        <Card>
          <h2 className="font-medium text-stone-900">Aso-ebi groups</h2>
          <ul className="mt-3 divide-y divide-stone-100">
            {groups.length === 0 ? (
              <li className="py-2 text-sm text-stone-500">No fabric groups yet.</li>
            ) : (
              groups.map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-2 py-2">
                  <div>
                    <p className="text-sm font-medium text-stone-800">{g.name}</p>
                    <p className="text-xs text-stone-500">{g.fabric}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge
                      value={
                        g.members.length > 0 &&
                        g.members.every((m) => m.paymentStatus === "PAID")
                          ? "PAID"
                          : "PARTIAL"
                      }
                    />
                    <span className="text-xs text-stone-500">{naira(g.priceNaira)}</span>
                  </div>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
