"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { signUpAction } from "@/app/actions/auth";
import { useAuthSession } from "@/providers/auth-session-provider";
import { Icon } from "@/components/home/icon";

interface FieldError {
  value: string;
  msg: string;
  param: string;
  location: string;
}

export function SignupForm() {
  const router = useRouter();
  const { refreshSession } = useAuthSession();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rePassword, setRePassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);

  const strength = getPasswordStrength(password);

  function clearFieldError(field: string) {
    setFieldErrors((current) => current.filter((item) => item.param !== field));
    setError("");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldErrors([]);
    if (password !== rePassword) {
      setFieldErrors([{ value: rePassword, msg: "Passwords do not match.", param: "rePassword", location: "body" }]);
      return;
    }

    startTransition(async () => {
      try {
        const result = await signUpAction({
          name: name.trim(),
          email: email.trim(),
          password,
          rePassword,
          phone: phone.trim(),
        });
        if ("status" in result && result.status === "error") {
          setError(result.message);
          setFieldErrors(result.errors ?? []);
          return;
        }

        const sessionUser = await refreshSession();
        if (!sessionUser) {
          setError("Your account was created, but we could not verify your session. Please sign in.");
          return;
        }
        router.replace("/");
        router.refresh();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "We couldn’t create your account. Please try again.");
      }
    });
  }

  return (
    <>
      <div className="signup-social-options" aria-label="Other sign-up options">
        <button type="button" disabled title="Google sign-up is not configured"><span className="google-mark" aria-hidden="true">G</span> Google</button>
        <button type="button" disabled title="Facebook sign-up is not configured"><span className="facebook-mark" aria-hidden="true">f</span> Facebook</button>
      </div>
      <div className="signup-divider"><span>or</span></div>
      <form className="signup-form" onSubmit={submit}>
        <label htmlFor="signup-name">Name<span>*</span></label>
        <input id="signup-name" name="name" type="text" autoComplete="name" required maxLength={100} value={name} onChange={(event) => { setName(event.target.value); clearFieldError("name"); }} placeholder="Your full name" disabled={isPending} aria-invalid={Boolean(fieldErrors.some((item) => item.param === "name"))} />
        <FieldErrorMessage errors={fieldErrors} field="name" />

        <label htmlFor="signup-email">Email<span>*</span></label>
        <input id="signup-email" name="email" type="email" autoComplete="email" required maxLength={254} value={email} onChange={(event) => { setEmail(event.target.value); clearFieldError("email"); }} placeholder="name@example.com" disabled={isPending} aria-invalid={Boolean(fieldErrors.some((item) => item.param === "email"))} />
        <FieldErrorMessage errors={fieldErrors} field="email" />

        <label htmlFor="signup-password">Password<span>*</span></label>
        <div className="signup-password-wrap"><input id="signup-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={password} onChange={(event) => { setPassword(event.target.value); clearFieldError("password"); }} placeholder="Create a strong password" disabled={isPending} aria-invalid={Boolean(fieldErrors.some((item) => item.param === "password"))} /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)} disabled={isPending}><Icon name="eye" /></button></div>
        <div className={`signup-strength is-${strength.toLowerCase()}`} aria-live="polite"><span><i style={{ width: `${getStrengthWidth(strength)}%` }} /></span><strong>{strength}</strong></div>
        <small className="signup-password-hint">Use at least 8 characters, including a number and a symbol.</small>
        <FieldErrorMessage errors={fieldErrors} field="password" />

        <label htmlFor="signup-confirm-password">Confirm Password<span>*</span></label>
        <div className="signup-password-wrap"><input id="signup-confirm-password" name="rePassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={rePassword} onChange={(event) => { setRePassword(event.target.value); clearFieldError("rePassword"); }} placeholder="Confirm your password" disabled={isPending} aria-invalid={Boolean(fieldErrors.some((item) => item.param === "rePassword"))} /><button type="button" aria-label={showConfirmPassword ? "Hide confirmation" : "Show confirmation"} aria-pressed={showConfirmPassword} onClick={() => setShowConfirmPassword((visible) => !visible)} disabled={isPending}><Icon name="eye" /></button></div>
        <FieldErrorMessage errors={fieldErrors} field="rePassword" />

        <label htmlFor="signup-phone">Phone Number<span>*</span></label>
        <input id="signup-phone" name="phone" type="tel" autoComplete="tel" required maxLength={30} value={phone} onChange={(event) => { setPhone(event.target.value); clearFieldError("phone"); }} placeholder="Your phone number" disabled={isPending} aria-invalid={Boolean(fieldErrors.some((item) => item.param === "phone"))} />
        <FieldErrorMessage errors={fieldErrors} field="phone" />

        <label className="signup-terms"><input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} required disabled={isPending} /><span>I agree to the <span className="signup-terms-emphasis">Terms of Service</span> and <span className="signup-terms-emphasis">Privacy Policy</span><b> *</b></span></label>
        {error ? <p className="signup-feedback" role="alert">{error}{fieldErrors.length ? <span className="signup-field-errors">{fieldErrors.map((item, index) => <span key={`${item.param}-${index}`}>{item.msg}</span>)}</span> : null}</p> : null}
        <button className="signup-submit" type="submit" disabled={isPending || !acceptedTerms}>{isPending ? <><span className="signup-spinner" /> Creating your account…</> : <><Icon name="user" /> Create My Account</>}</button>
      </form>
      <div className="signup-signin-link">Already have an account? <Link href="/login">Sign In</Link></div>
    </>
  );
}

function FieldErrorMessage({ errors, field }: { errors: FieldError[]; field: string }) {
  const message = errors.find((item) => item.param === field)?.msg;
  return message ? <span className="signup-field-error" role="alert">{message}</span> : null;
}

function getPasswordStrength(value: string): "Weak" | "Fair" | "Strong" {
  if (!value) return "Weak";
  const checks = [value.length >= 8, /[A-Z]/.test(value), /[0-9]/.test(value), /[^A-Za-z0-9]/.test(value)];
  const score = checks.filter(Boolean).length;
  return score >= 4 ? "Strong" : score >= 2 ? "Fair" : "Weak";
}

function getStrengthWidth(strength: "Weak" | "Fair" | "Strong"): number {
  return strength === "Strong" ? 100 : strength === "Fair" ? 62 : 28;
}
