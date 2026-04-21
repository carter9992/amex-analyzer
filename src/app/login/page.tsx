import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { COPY } from "@/lib/copy";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-ink-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <div className="text-lg font-semibold text-ink-900">Log in</div>
          <div className="mt-1 text-xs text-ink-500">{COPY.tagline}</div>
        </div>
        <AuthForm mode="login" />
        <div className="mt-4 text-center text-xs text-ink-500">
          No account?{" "}
          <Link href="/signup" className="text-ink-900 underline">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
}
