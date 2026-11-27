"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { forgotPasswordAction, verifyResetCodeAction } from "@/app/actions/auth";
import { Icon } from "@/components/home/icon";

export function ResetVerifyForm({ email }: { email?: string }) {
  const router = useRouter();
  const [resetCode, setResetCode] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!email) {
      setError("Your recovery email is missing. Request a new reset code to continue.");
      return;
    }
    startTransition(async () => {
      try {
        await verifyResetCodeAction({ resetCode: resetCode.trim() });
        router.push(`/resetPassword?email=${encodeURIComponent(email)}`);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We couldn’t verify that code. Check it and try again.");
      }
    });
  }

  function resendCode() {
    if (!email) {
      setError("Your recovery email is missing. Change your email address and request a new code.");
      return;
    }
    setError("");
    setNotice("");
    startTransition(async () => {
      try {
        const result = await forgotPasswordAction({ email });
        if ("statusMsg" in result && result.statusMsg !== "success") {
          setError(result.message);
          return;
        }
        setNotice(result.message);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We couldn’t resend the code. Please try again.");
      }
    });
  }

  return (
    <div className="forgot-card-content">
      <Link className="forgot-card-brand" href="/" aria-label="FreshCart home">Fresh<span>Cart</span></Link>
      <h1 id="reset-verify-title">Check Your Email</h1>
      <p className="forgot-card-intro">{email ? <>Enter the 6-digit code sent to <span className="reset-email-value">{email}</span></> : "Enter the 6-digit code sent to your email"}</p>
      <ol className="reset-stepper" aria-label="Password reset progress">
        <li className="is-complete"><Icon name="check" /><span>Email</span></li>
        <li className="is-current" aria-current="step"><Icon name="key" /><span>Verify</span></li>
        <li><Icon name="lock" /><span>Reset</span></li>
      </ol>
      {email ? <form className="forgot-page-form reset-verify-form" onSubmit={verifyCode}>
        <label className="auth-field-label" htmlFor="verification-code">Verification Code</label>
        <input className="verification-code-input" id="verification-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={resetCode} onChange={(event) => setResetCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="• • • • • •" aria-describedby="verification-security-note" />
        <p className="verification-security-note" id="verification-security-note"><Icon name="shield" /><span>Use the six digit code from your email.</span></p>
        <p className="resend-code-row">Didn’t receive the code? <button type="button" onClick={resendCode} disabled={isPending}>{isPending ? "Sending…" : "Resend Code"}</button></p>
        {error ? <p className="auth-feedback is-error" role="alert">{error}</p> : null}
        {notice ? <p className="auth-feedback is-success" role="status">{notice}</p> : null}
        <button className="auth-submit-button" type="submit" disabled={isPending}>{isPending ? <><span className="auth-spinner" /> Verifying Code…</> : "Verify Code"}</button>
      </form> : <div className="reset-missing-email" role="alert"><p>{error || "Your recovery email is missing. Request a new reset code to continue."}</p><Link className="auth-submit-button" href="/forgotPassword">Change email address</Link></div>}
      {email ? <p className="reset-change-email"><Link href="/forgotPassword"><Icon name="arrow" /> Change email address</Link></p> : null}
    </div>
  );
}
