"use client";

import { useState, useTransition } from "react";
import type { AddAddressRequest, UserAddress } from "@/types/address";
import { addMyAddressAction, deleteMyAddressAction, getMyAddressesAction, updateMyAddressAction } from "@/app/actions/addresses";
import { Icon } from "@/components/home/icon";

const EMPTY_FORM: AddAddressRequest = { name: "", details: "", phone: "", city: "" };

export function AddressesManager({ initialAddresses, initialError }: { initialAddresses: UserAddress[]; initialError?: string }) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [error, setError] = useState(initialError ?? "");
  const [notice, setNotice] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<UserAddress | null>(null);
  const [form, setForm] = useState<AddAddressRequest>(EMPTY_FORM);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function openAddForm() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setError("");
    setNotice("");
    setIsFormOpen(true);
  }

  function openEditForm(address: UserAddress) {
    setEditing(address);
    setForm({ name: address.name, details: address.details, phone: address.phone, city: address.city });
    setError("");
    setNotice("");
    setIsFormOpen(true);
  }

  function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    startTransition(async () => {
      const result = editing
        ? await updateMyAddressAction(editing._id, form)
        : await addMyAddressAction(form);
      if (result.addresses) setAddresses(result.addresses);
      if (result.status === "error") {
        setError(result.message);
        return;
      }
      setAddresses(result.addresses);
      setIsFormOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      setNotice(result.message || (editing ? "Address updated." : "Address added."));
    });
  }

  function deleteAddress(address: UserAddress) {
    setPendingDelete(address._id);
    setError("");
    startTransition(async () => {
      const result = await deleteMyAddressAction(address._id);
      if (result.status === "success") {
        setAddresses(result.addresses);
        setNotice("Address removed.");
      } else setError(result.message);
      setPendingDelete(null);
    });
  }

  function retry() {
    setError("");
    startTransition(async () => {
      const result = await getMyAddressesAction();
      if (result.status === "success") setAddresses(result.addresses);
      else setError(result.message);
    });
  }

  return (
    <section className="addresses-manager" aria-labelledby="addresses-title">
      <div className="addresses-heading"><div><h2 id="addresses-title">My Addresses</h2><p>Manage your saved delivery addresses</p></div><button className="address-add-button" type="button" onClick={openAddForm} disabled={isPending}><Icon name="plus" />Add Address</button></div>
      {notice ? <p className="address-notice" role="status">{notice}</p> : null}
      {error ? <div className="section-feedback error-feedback" role="alert"><strong>Address request failed</strong><span>{error}</span><button type="button" onClick={retry} disabled={isPending}>Retry</button></div> : null}
      {isFormOpen ? <form className="address-form" onSubmit={submitForm} aria-labelledby="address-form-title">
        <div className="address-form-heading"><h3 id="address-form-title">{editing ? "Edit Address" : "Add Address"}</h3><button type="button" aria-label="Close address form" onClick={() => { setIsFormOpen(false); setError(""); }} disabled={isPending}>×</button></div>
        <label>Address Name<input name="name" autoComplete="address-line1" value={form.name} onChange={(event) => setForm((value) => ({ ...value, name: event.target.value }))} required disabled={isPending} /></label>
        <div className="address-form-grid"><label>City<input name="city" autoComplete="address-level2" value={form.city} onChange={(event) => setForm((value) => ({ ...value, city: event.target.value }))} required disabled={isPending} /></label><label>Phone Number<input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(event) => setForm((value) => ({ ...value, phone: event.target.value }))} required disabled={isPending} /></label></div>
        <label>Street Address<textarea name="details" autoComplete="street-address" value={form.details} onChange={(event) => setForm((value) => ({ ...value, details: event.target.value }))} required disabled={isPending} rows={3} /></label>
        <div className="address-form-actions"><button type="button" className="address-cancel-button" onClick={() => { setIsFormOpen(false); setError(""); }} disabled={isPending}>Cancel</button><button className="address-save-button" type="submit" disabled={isPending}>{isPending ? "Saving…" : editing ? "Save Changes" : "Save Address"}</button></div>
      </form> : null}
      {!error && addresses.length === 0 ? <div className="addresses-empty" role="status"><span><Icon name="pin" /></span><h3>No saved addresses</h3><p>Add a delivery address to make checkout faster.</p><button type="button" onClick={openAddForm}>Add Address</button></div> : null}
      {addresses.length > 0 ? <div className="address-list">{addresses.map((address) => <article className="address-card" key={address._id}><span className="address-card-icon"><Icon name="pin" /></span><div className="address-card-copy"><h3>{address.name}</h3><p>{address.city}</p><div><span><Icon name="phone" />{address.phone}</span><span><Icon name="building" />{address.city}</span></div><p className="address-details">{address.details}</p></div><div className="address-card-actions"><button type="button" aria-label={`Edit ${address.name}`} title="Edit address" onClick={() => openEditForm(address)} disabled={isPending}><Icon name="edit" /></button>{pendingDelete === address._id ? <span className="address-delete-confirm"><span>Remove this address?</span><button type="button" onClick={() => deleteAddress(address)} disabled={isPending}>Yes</button><button type="button" onClick={() => setPendingDelete(null)} disabled={isPending}>No</button></span> : <button type="button" aria-label={`Remove ${address.name}`} title="Remove address" onClick={() => setPendingDelete(address._id)} disabled={isPending}><Icon name="trash" /></button>}</div></article>)}</div> : null}
    </section>
  );
}
