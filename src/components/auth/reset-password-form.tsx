"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { resetPasswordAction } from "@/app/actions/auth";
import { useAuthSession } from "@/providers/auth-session-provider";
import { Icon } from "@/components/home/icon";

export function ResetPasswordForm({ email }: { email?: string }) {
  const router = useRouter();
  const { refreshSession } = useAuthSession();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!email) {
      setError("Your reset session is missing an email address. Request a new reset code to continue.");
      return;
    }
    if (password !== confirmation) {
      setError("Your passwords do not match.");
      return;
    }

    startTransition(async () => {
      try {
        await resetPasswordAction(email, password);
        const user = await refreshSession();
        if (!user) {
          router.replace("/login?reset=success");
          return;
        }
        router.replace("/");
        router.refresh();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We couldn’t reset your password. Please try again.");
      }
    });
  }

  return (
    <div className="forgot-card-content">
      <Link className="forgot-card-brand" href="/" aria-label="FreshCart home">Fresh<span>Cart</span></Link>
      <h1 id="reset-password-title">Create New Password</h1>
      <p className="forgot-card-intro">Your new password must be different from previous passwords</p>
      <ol className="reset-stepper reset-stepper-complete" aria-label="Password reset progress">
        <li className="is-complete"><Icon name="check" /><span>Email verified</span></li>
        <li className="is-complete"><Icon name="check" /><span>Code verified</span></li>
        <li className="is-current" aria-current="step"><Icon name="lock" /><span>New password</span></li>
      </ol>
      {email ? <form className="forgot-page-form" onSubmit={submit}>
        <label className="auth-field-label" htmlFor="reset-password-new">New Password</label>
        <div className="auth-input-wrap"><Icon name="lock" /><input id="reset-password-new" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter new password" /><button className="password-visibility-button" type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide new password" : "Show new password"} aria-pressed={showPassword}><Icon name="eye" /></button></div>
        <label className="auth-field-label" htmlFor="reset-password-confirm">Confirm Password</label>
        <div className="auth-input-wrap"><Icon name="lock" /><input id="reset-password-confirm" type={showConfirmation ? "text" : "password"} autoComplete="new-password" minLength={8} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Confirm new password" /><button className="password-visibility-button" type="button" onClick={() => setShowConfirmation((shown) => !shown)} aria-label={showConfirmation ? "Hide confirmation password" : "Show confirmation password"} aria-pressed={showConfirmation}><Icon name="eye" /></button></div>
        {error ? <p className="auth-feedback is-error" role="alert">{error}</p> : null}
        <button className="auth-submit-button" type="submit" disabled={isPending}>{isPending ? <><span className="auth-spinner" /> Updating Password…</> : "Reset Password"}</button>
      </form> : <div className="reset-missing-email" role="alert"><p>Your reset session is missing an email address. Request a new reset code to continue.</p><Link className="auth-submit-button" href="/forgotPassword">Request Reset Code</Link></div>}
      {email ? <p className="forgot-signin-link"><Link href="/forgotPassword">Start password recovery again</Link></p> : null}
    </div>
  );
}
