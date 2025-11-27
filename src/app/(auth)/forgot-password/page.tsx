"use client";

import { useState, useMemo, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/firebase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Suspense } from "react";

interface ForgotForm {
  email: string;
}

function ForgotPasswordFormContent() {
  const router = useRouter();

  const [form, setForm] = useState<ForgotForm>({ email: "" });
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [sent, setSent] = useState<boolean>(false);

  const resetUrl = useMemo(() => {
    if (typeof window !== "undefined") {
      return (
        process.env.NEXT_PUBLIC_PASSWORD_RESET_URL ??
        `${window.location.origin}/reset-password`
      );
    }
    return process.env.NEXT_PUBLIC_PASSWORD_RESET_URL ?? "/reset-password";
  }, []);

  const handleReset = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await sendPasswordResetEmail(auth, form.email, {
        url: resetUrl,
        handleCodeInApp: true,
      });
      setSent(true);
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("Failed to send reset email");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-sm mx-auto">
      <Card>
        <CardContent>
          {sent ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                Password reset email sent to <strong>{form.email}</strong>.
              </p>
              <p className="text-sm text-muted-foreground">
                Follow the instructions in the email to reset your password.
              </p>
              <Button onClick={() => router.push("/login")} className="w-full">
                Return to Login
              </Button>
            </div>
          ) : (
            <form onSubmit={handleReset}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    required
                  />
                  <FieldDescription>
                    You’ll receive a link to reset your password.
                  </FieldDescription>
                </Field>

                <Field>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full"
                  >
                    {submitting ? "Sending..." : "Send Reset Email"}
                  </Button>
                  <FieldDescription className="text-center">
                    Remember your password?{" "}
                    <Link
                      href="/login"
                      className="underline underline-offset-4"
                    >
                      Back to Login
                    </Link>
                  </FieldDescription>
                </Field>
              </FieldGroup>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div>Loading forgot password form...</div>}>
      <ForgotPasswordFormContent />
    </Suspense>
  );
}
