"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { forgotPasswordAction } from "@/app/actions/auth";
import { Icon } from "@/components/home/icon";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      try {
        const result = await forgotPasswordAction({ email: email.trim() });
        if ("statusMsg" in result && result.statusMsg !== "success") {
          setError(result.message);
          return;
        }
        router.push(`/resetVerify?email=${encodeURIComponent(email.trim())}`);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We couldn’t send a reset code. Please try again.");
      }
    });
  }

  return (
    <div className="forgot-card-content">
      <Link className="forgot-card-brand" href="/" aria-label="FreshCart home">Fresh<span>Cart</span></Link>
      <h1 id="forgot-page-title">Forgot Password?</h1>
      <p className="forgot-card-intro">No worries, we’ll send you a reset code</p>
      <ol className="reset-stepper" aria-label="Password reset progress">
        <li className="is-current" aria-current="step"><Icon name="mail" /><span>Email</span></li>
        <li><span className="stepper-key">⌕</span><span>Verify</span></li>
        <li><Icon name="lock" /><span>Reset</span></li>
      </ol>
      <form className="forgot-page-form" onSubmit={requestCode}>
        <label className="auth-field-label" htmlFor="forgot-page-email">Email Address</label>
        <div className="auth-input-wrap"><Icon name="mail" /><input id="forgot-page-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your email address" /></div>
        {error ? <p className="auth-feedback is-error" role="alert">{error}</p> : null}
        <button className="auth-submit-button" type="submit" disabled={isPending}>{isPending ? <><span className="auth-spinner" /> Sending Code…</> : "Send Reset Code"}</button>
      </form>
      <button className="forgot-back-button" type="button" onClick={() => router.push("/login")}><Icon name="arrow" /> Back to Sign In</button>
      <p className="forgot-signin-link">Remember your password? <Link href="/login">Sign In</Link></p>
    </div>
  );
}
