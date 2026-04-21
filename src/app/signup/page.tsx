import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { COPY } from "@/lib/copy";

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-xl border border-ink-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <div className="text-lg font-semibold text-ink-900">Sign up</div>
          <div className="mt-1 text-xs text-ink-500">
            Store your uploads privately under your account. {COPY.privacy}
          </div>
        </div>
        <AuthForm mode="signup" />
        <div className="mt-4 text-center text-xs text-ink-500">
          Already have an account?{" "}
          <Link href="/login" className="text-ink-900 underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
