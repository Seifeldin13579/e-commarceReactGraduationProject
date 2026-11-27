"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { ChangeMyPasswordRequest, UpdateMyProfileRequest } from "@/types/user";
import { changeMyPasswordSettingsAction, updateMyProfileAction } from "@/app/actions/profile-settings";
import { Icon } from "@/components/home/icon";

const EMPTY_PASSWORD: ChangeMyPasswordRequest = { currentPassword: "", password: "", rePassword: "" };

export function ProfileSettings({ initialProfile, userId, role }: { initialProfile: UpdateMyProfileRequest; userId: string; role: string }) {
  const [profile, setProfile] = useState(initialProfile);
  const [password, setPassword] = useState(EMPTY_PASSWORD);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [isPending, startTransition] = useTransition();

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage("");
    setProfileError("");
    startTransition(async () => {
      const result = await updateMyProfileAction(profile);
      if (result.status === "error") setProfileError(result.message);
      else {
        if (result.profile) setProfile(result.profile);
        setProfileMessage(result.message);
      }
    });
  }

  function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");
    startTransition(async () => {
      const result = await changeMyPasswordSettingsAction(password);
      if (result.status === "error") setPasswordError(result.message);
      else {
        setPasswordMessage(result.message);
        setPassword(EMPTY_PASSWORD);
      }
    });
  }

  function togglePassword(field: string) {
    setVisiblePasswords((current) => ({ ...current, [field]: !current[field] }));
  }

  return <section className="profile-settings" aria-labelledby="account-settings-heading">
    <div className="profile-settings-heading"><h2 id="account-settings-heading">Account Settings</h2><p>Update your profile information and change your password</p></div>
    <section className="profile-settings-card" aria-labelledby="profile-information-heading">
      <form className="profile-information-form" onSubmit={saveProfile}>
        <div className="profile-section-title"><span className="profile-section-icon is-green"><Icon name="user" /></span><div><h3 id="profile-information-heading">Profile Information</h3><p>Update your personal details</p></div></div>
        <label>Full Name<input name="name" autoComplete="name" value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} required disabled={isPending} /></label>
        <label>Email Address<input name="email" type="email" autoComplete="email" placeholder="Enter your email" value={profile.email} onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))} required disabled={isPending} /></label>
        <label>Phone Number<input name="phone" type="tel" autoComplete="tel" placeholder="Enter your phone number" value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} required disabled={isPending} /></label>
        {profileError ? <p className="profile-form-feedback is-error" role="alert">{profileError}</p> : null}
        {profileMessage ? <p className="profile-form-feedback is-success" role="status">{profileMessage}</p> : null}
        <button className="profile-save-button" type="submit" disabled={isPending}><Icon name="card" />{isPending ? "Saving…" : "Save Changes"}</button>
      </form>
      <div className="profile-account-information"><h3>Account Information</h3><div><span>User ID</span><strong>{userId}</strong></div><div><span>Role</span><strong className="profile-role-badge">{role}</strong></div></div>
    </section>

    <section className="profile-settings-card password-settings-card" aria-labelledby="password-settings-heading">
      <form className="profile-password-form" onSubmit={savePassword}>
        <div className="profile-section-title"><span className="profile-section-icon is-orange"><Icon name="lock" /></span><div><h3 id="password-settings-heading">Change Password</h3><p>Update your account password</p></div></div>
        <PasswordField id="current-password" label="Current Password" placeholder="Enter your current password" value={password.currentPassword} visible={Boolean(visiblePasswords.current)} disabled={isPending} onChange={(value) => setPassword((current) => ({ ...current, currentPassword: value }))} onToggle={() => togglePassword("current")} />
        <PasswordField id="new-password" label="New Password" placeholder="Enter your new password" value={password.password} visible={Boolean(visiblePasswords.new)} disabled={isPending} onChange={(value) => setPassword((current) => ({ ...current, password: value }))} onToggle={() => togglePassword("new")} hint="Must be at least 6 characters" />
        <PasswordField id="confirm-new-password" label="Confirm New Password" placeholder="Confirm your new password" value={password.rePassword} visible={Boolean(visiblePasswords.confirm)} disabled={isPending} onChange={(value) => setPassword((current) => ({ ...current, rePassword: value }))} onToggle={() => togglePassword("confirm")} />
        {passwordError ? <p className="profile-form-feedback is-error" role="alert">{passwordError}</p> : null}
        {passwordMessage ? <p className="profile-form-feedback is-success" role="status">{passwordMessage}</p> : null}
        <button className="profile-password-button" type="submit" disabled={isPending}><Icon name="lock" />{isPending ? "Updating…" : "Change Password"}</button>
      </form>
    </section>
  </section>;
}

function PasswordField({ id, label, placeholder, value, visible, disabled, onChange, onToggle, hint }: { id: string; label: string; placeholder: string; value: string; visible: boolean; disabled: boolean; onChange: (value: string) => void; onToggle: () => void; hint?: string }) {
  return <label className="profile-password-field" htmlFor={id}>{label}<span><input id={id} type={visible ? "text" : "password"} autoComplete="current-password" placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} minLength={id === "new-password" || id === "confirm-new-password" ? 6 : undefined} required disabled={disabled} /><button type="button" onClick={onToggle} aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`} aria-pressed={visible} disabled={disabled}><Icon name="eye" /></button></span>{hint ? <small>{hint}</small> : null}</label>;
}
