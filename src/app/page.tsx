import Link from "next/link";
import { COPY } from "@/lib/copy";
import { Button } from "@/components/ui/Button";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-ink-900" />
          <div className="text-sm font-semibold">{COPY.brand}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="text-sm text-ink-600 hover:text-ink-900"
          >
            Log in
          </Link>
          <Link href="/signup">
            <Button size="sm">Sign up</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-ink-900 md:text-5xl">
          {COPY.landing.h1}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base text-ink-600">
          {COPY.landing.sub}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/signup">
            <Button size="md">{COPY.landing.cta}</Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary">Log in</Button>
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-4xl gap-4 px-4 pb-16 md:grid-cols-3">
        {COPY.landing.bullets.map((b, i) => (
          <div
            key={i}
            className="rounded-xl border border-ink-200 bg-white p-5 text-sm text-ink-700 shadow-sm"
          >
            <div className="mb-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 text-xs font-medium text-white">
              {i + 1}
            </div>
            <div>{b}</div>
          </div>
        ))}
      </section>

      <footer className="mx-auto max-w-6xl border-t border-ink-100 px-4 py-6 text-xs text-ink-400">
        {COPY.disclaimer} {COPY.privacy}
      </footer>
    </div>
  );
}
