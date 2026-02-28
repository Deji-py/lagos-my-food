import { EmailVerificationWrapper } from "@/features/auth/ui/email-verification-wrapper";

interface VerifyEmailPageProps {
  searchParams: Promise<{ email?: string }>;
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const params = await searchParams;
  const email = params?.email || "";

  if (!email) {
    return (
      <div className="w-full text-center">
        <h2 className="text-2xl font-semibold text-foreground mb-4">
          Invalid Verification Link
        </h2>
        <p className="text-muted-foreground mb-6">
          Please sign up again to verify your email.
        </p>
        <a href="/signup" className="inline-block text-primary hover:underline">
          ← Back to signup
        </a>
      </div>
    );
  }

  return <EmailVerificationWrapper email={email} />;
}
