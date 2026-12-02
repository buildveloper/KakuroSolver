"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation } from "convex/react";
import { useRouter } from "@/i18n/navigation";
import { api } from "../../../convex/_generated/api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input } from "@/components/ui/Field";

type Mode = "signIn" | "signUp";

export function AuthForm({ mode }: { mode: Mode }) {
  const t = useTranslations("auth");
  const common = useTranslations("common");
  const { signIn } = useAuthActions();
  const bootstrap = useMutation(api.users.bootstrap);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isSignUp = mode === "signUp";

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (isSignUp && password !== confirm) {
      setError(t("passwordMismatch"));
      return;
    }
    if (isSignUp && password.length < 8) {
      setError(t("passwordShort", { min: 8 }));
      return;
    }

    setPending(true);

    try {
      const form = new FormData();
      form.set("email", email.trim().toLowerCase());
      form.set("password", password);
      form.set("flow", isSignUp ? "signUp" : "signIn");

      await signIn("password", form);
    } catch (cause) {
      console.error("Sign-in failed:", cause);
      setError(isSignUp ? t("emailTaken") : t("invalidCredentials"));
      setPending(false);
      return;
    }

    // Convex Auth has created the auth row. Our companion row (handle, stats,
    // entitlement) is created separately. signIn() can resolve before the
    // Convex client attaches the new token, so retry until it lands; a failure
    // here is non-fatal because the stats page repairs it on load.
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        const result = await bootstrap();
        if (result.ok) break;
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    }

    try {
      if (isSignUp) {
        const code = generateRecoveryCode();
        setRecoveryCode(code);
        const { digestSha256 } = await import("@/lib/recovery");
        const hash = await digestSha256(code);
        localStorage.setItem("kks:recovery", hash);
      } else {
        router.push("/stats");
        router.refresh();
      }
    } finally {
      setPending(false);
    }
  }

  if (recoveryCode) {
    return (
      <Card className="mx-auto max-w-md p-6">
        <div
          role="status"
          className="mb-4 rounded-control border border-ok/30 bg-ok/[0.06] px-3 py-2"
        >
          <p className="text-sm font-medium text-ok">
            Account created — you are signed in as {email.trim().toLowerCase()}.
          </p>
        </div>

        <h1 className="font-display text-xl font-semibold text-ink">{t("recoveryTitle")}</h1>
        <p className="mt-3 text-sm text-ink-muted">{t("recoveryBody")}</p>
        <pre className="mt-4 select-all rounded-control border border-line bg-raised px-4 py-3 text-center font-mono text-base tracking-widest text-ink">
          {recoveryCode}
        </pre>
        <Button
          variant="secondary"
          className="mt-3 w-full"
          onClick={async () => {
            await navigator.clipboard.writeText(recoveryCode);
            setCopied(true);
          }}
        >
          {copied ? common("confirm") : t("recoveryCopy")}
        </Button>
        <Button
          className="mt-3 w-full"
          onClick={() => {
            router.push("/");
            router.refresh();
          }}
        >
          {t("recoveryConfirm")}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-md p-6">
      <h1 className="font-display text-xl font-semibold text-ink">
        {isSignUp ? t("signUpTitle") : t("signInTitle")}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{t("guestNote")}</p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <Field label={t("email")} htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field label={t("password")} htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            required
            minLength={isSignUp ? 8 : undefined}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        {isSignUp && (
          <Field label={t("confirmPassword")} htmlFor="confirm">
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </Field>
        )}

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <Button type="submit" disabled={pending} className="w-full">
          {pending ? common("loading") : isSignUp ? t("submitSignUp") : t("submitSignIn")}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-ink-muted">
        {isSignUp ? t("haveAccount") : t("noAccount")}{" "}
        <a
          href={isSignUp ? "/login" : "/signup"}
          className="text-accent hover:underline"
        >
          {isSignUp ? t("submitSignIn") : t("submitSignUp")}
        </a>
      </p>
    </Card>
  );
}

function generateRecoveryCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const chars = [...bytes].map((byte) => alphabet[byte % alphabet.length]);
  return `${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars
    .slice(8, 12)
    .join("")}-${chars.slice(12, 16).join("")}`;
}
