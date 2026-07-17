import Link from "next/link";

const FEATURES = [
  ["Guest list & RSVP", "Family, friends, colleagues and the village delegation — all tracked with party sizes."],
  ["Aso-ebi coordination", "Fabric groups, Naira prices and who has paid, part-paid or is still owing."],
  ["Every celebration", "Introduction, traditional engagement, white wedding, reception and thanksgiving."],
  ["Vendors & budget", "Caterer, MC, live band, decorator, photographer, makeup — with Naira budgets."],
  ["Spraying & cash gifts", "Log every spray, envelope and transfer so nothing goes missing."],
  ["Seating & printing", "Seating chart plus a printable invitation list for the gate."],
] as const;

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10">
      <nav className="flex items-center justify-between">
        <span className="text-lg font-semibold text-emerald-900">
          AsoEbi <span className="text-amber-600">Manager</span>
        </span>
        <div className="flex gap-3">
          <Link
            href="/sign-in"
            className="rounded-lg border border-emerald-800 px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-50"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Get started
          </Link>
        </div>
      </nav>

      <section className="mt-20 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-amber-600">
          For the owambe of the year
        </p>
        <h1 className="mx-auto mt-4 max-w-2xl font-display text-4xl font-semibold leading-tight text-stone-900 sm:text-6xl">
          Plan your Nigerian wedding without losing a single kobo — or guest.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-stone-600">
          From the introduction to the thanksgiving service: guests, aso-ebi,
          vendors, spraying and seating in one place.
        </p>
        <Link
          href="/sign-up"
          className="mt-8 inline-block rounded-lg bg-emerald-800 px-6 py-3 font-medium text-white hover:bg-emerald-700"
        >
          Start planning free
        </Link>
      </section>

      <section className="mt-20 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(([title, body]) => (
          <div key={title} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="font-display text-lg font-medium text-emerald-900">{title}</h2>
            <p className="mt-2 text-sm text-stone-600">{body}</p>
          </div>
        ))}
      </section>

      <footer className="mt-auto pt-16 text-center text-xs text-stone-400">
        AsoEbi Manager — runs entirely on your own machine.
      </footer>
    </main>
  );
}
