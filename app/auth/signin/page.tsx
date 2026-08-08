import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { checkRateLimit } from "@/lib/rateLimit";

async function sendMagicLink(formData: FormData) {
  "use server";
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const callbackUrl = String(formData.get("callbackUrl") || "") || "/dashboard";
  if (!email) redirect(`/auth/signin?error=invalid&callbackUrl=${encodeURIComponent(callbackUrl)}`);

  const rate = checkRateLimit(`signin:${email}`, 5, 10 * 60_000);
  if (!rate.ok) redirect(`/auth/signin?error=ratelimited&callbackUrl=${encodeURIComponent(callbackUrl)}`);

  await signIn("resend", { email, redirectTo: callbackUrl });
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}) {
  const { error, callbackUrl } = await searchParams;

  return (
    <main className="min-h-screen flex items-center justify-center bg-canvas px-5">
      <div className="bg-white rounded-3xl p-8 w-full max-w-sm">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-center mb-2 text-gray-900">
          Sign in
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          We&apos;ll email you a magic link — no password needed.
        </p>
        {error === "ratelimited" && (
          <p className="text-sm text-red-600 text-center mb-4">
            Too many sign-in attempts. Please wait a few minutes and try again.
          </p>
        )}
        {error === "invalid" && (
          <p className="text-sm text-red-600 text-center mb-4">Please enter a valid email address.</p>
        )}
        <form action={sendMagicLink}>
          <input type="hidden" name="callbackUrl" value={callbackUrl || "/dashboard"} />
          <input
            type="email"
            name="email"
            placeholder="you@email.com"
            required
            className="w-full bg-pink-50 rounded-full px-4 py-3 mb-4 text-gray-800"
          />
          <button
            type="submit"
            className="w-full bg-brand text-white font-semibold py-3.5 rounded-full"
          >
            Send magic link
          </button>
        </form>
      </div>
    </main>
  );
}
