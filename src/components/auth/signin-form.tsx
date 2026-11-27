"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { signInAction } from "@/app/actions/auth";
import { useAuthSession } from "@/providers/auth-session-provider";
import { Icon } from "@/components/home/icon";

export function SignInForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const { refreshSession } = useAuthSession();
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [socialMessage, setSocialMessage] = useState("");

  function submitSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      try {
        const result = await signInAction({ email: email.trim(), password }, rememberMe);
        if ("status" in result && result.status === "error") {
          setError(result.message);
          return;
        }
        const authenticatedUser = await refreshSession();
        if (!authenticatedUser) {
          setError("We couldn’t verify your session. Please sign in again.");
          return;
        }
        const destination = safeNextPath(nextPath);
        router.replace(destination);
        router.refresh();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We couldn’t sign you in. Please try again.");
      }
    });
  }

  return (
    <div className="signin-form-wrap">
      <div className="social-signin-actions">
        <button className="social-signin-button" type="button" onClick={() => setSocialMessage("Google sign-in isn’t configured for this store yet.")}>
          <span className="google-mark" aria-hidden="true">G</span> Continue with Google
        </button>
        <button className="social-signin-button" type="button" onClick={() => setSocialMessage("Facebook sign-in isn’t configured for this store yet.")}>
          <span className="facebook-mark" aria-hidden="true">f</span> Continue with Facebook
        </button>
        {socialMessage ? <p className="auth-inline-message" role="status">{socialMessage}</p> : null}
      </div>

      <div className="auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>

      <form className="signin-form" onSubmit={submitSignIn}>
          <label className="auth-field-label" htmlFor="signin-email">Email Address</label>
          <div className="auth-input-wrap"><span aria-hidden="true">✉</span><input id="signin-email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Enter your email" /></div>

          <div className="auth-password-label-row"><label className="auth-field-label" htmlFor="signin-password">Password</label><Link className="auth-text-button" href="/forgotPassword">Forgot Password?</Link></div>
          <div className="auth-input-wrap"><span aria-hidden="true">▣</span><input id="signin-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" /><button className="password-visibility-button" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}><Icon name="eye" /></button></div>

          <label className="remember-me"><input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} /><span>Keep me signed in</span></label>
          <Feedback error={error} />
          <button className="auth-submit-button" type="submit" disabled={isPending}>{isPending ? <><span className="auth-spinner" /> Signing In…</> : "Sign In"}</button>
        </form>

      <div className="auth-create-account">New to FreshCart? <Link href="/signup">Create an account</Link></div>
      <div className="auth-trust-row"><span>♟ SSL Secured</span><span>♟ 50K+ Users</span><span>★ 4.9 Rating</span></div>
    </div>
  );
}

function Feedback({ error }: { error: string }) {
  if (!error) return null;
  return <p className="auth-feedback is-error" role="alert">{error}</p>;
}

function safeNextPath(path?: string): string {
  return path?.startsWith("/") && !path.startsWith("//") ? path : "/";
}
