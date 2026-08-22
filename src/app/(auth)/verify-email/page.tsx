import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { verifyEmailToken } from "@/server/actions/auth";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; token?: string }>;
}) {
  const { email, token } = await searchParams;

  if (!email || !token) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Verify your email</CardTitle>
          <CardDescription>
            Open the verification link from the email we sent you.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const result = await verifyEmailToken(email, token);

  return (
    <Card>
      <CardHeader className="items-center text-center">
        {result.ok ? (
          <CheckCircle2 className="size-10 text-primary" />
        ) : (
          <XCircle className="size-10 text-destructive" />
        )}
        <CardTitle>{result.ok ? "Email verified" : "Verification failed"}</CardTitle>
        <CardDescription>
          {result.ok
            ? "Your email is confirmed. You're all set."
            : result.error}
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center">
        <Link href={result.ok ? "/dashboard" : "/login"} className="text-sm font-medium underline">
          {result.ok ? "Go to dashboard" : "Back to log in"}
        </Link>
      </CardContent>
    </Card>
  );
}
