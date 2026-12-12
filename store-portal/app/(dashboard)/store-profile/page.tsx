"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { useStoreGate } from "@/lib/use-store-gate";
import { createStore, updateStore } from "@/lib/stores";

type FormState = {
  name: string;
  address: string;
  phone_number: string;
  hours: string;
  store_type: string;
};

export default function StoreProfilePage() {
  const { isChecking } = useStoreGate();
  if (isChecking) return <p>Loading store profile…</p>;
  return <ProfileForm />;
}

function ProfileForm() {
  const { store, setStore } = useStoreGate();
  const router = useRouter();
  const storeId = store?.id;
  const [form, setForm] = useState<FormState>({
    name: store?.name ?? "",
    address: store?.address ?? "",
    phone_number: store?.phone_number ?? "",
    hours: store?.hours ?? "",
    store_type: store?.store_type ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const storeExists = Boolean(store);

  function field(key: keyof FormState) {
    return (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((currentForm) => ({
        ...currentForm,
        [key]: event.target.value,
      }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setSuccess(false);
    setError(null);

    const body = {
      name: form.name,
      address: form.address || null,
      phone_number: form.phone_number || null,
      hours: form.hours || null,
      store_type: form.store_type || null,
    };

    try {
      if (storeId) {
        const updatedStore = await updateStore(storeId, body);

        setStore(updatedStore);
        setForm({
          name: updatedStore.name ?? "",
          address: updatedStore.address ?? "",
          phone_number: updatedStore.phone_number ?? "",
          hours: updatedStore.hours ?? "",
          store_type: updatedStore.store_type ?? "",
        });

        setSuccess(true);
      } else {
        setStore(await createStore(body));

        router.push("/dashboard");
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to save store profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1>Store profile</h1>
        <p className="mt-1 text-sm text-gray-500">
          {storeExists
            ? "Manage your store's details and contact information."
            : "Create your store profile to start managing inventory."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 panel p-6"
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Store Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={field("name")}
            className="w-full"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Address
          </label>
          <input
            type="text"
            value={form.address}
            onChange={field("address")}
            className="w-full"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone_number}
              onChange={field("phone_number")}
              className="w-full"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Store Type
            </label>
            <input
              type="text"
              value={form.store_type}
              onChange={field("store_type")}
              placeholder="e.g. Grocery, Convenience"
              className="w-full"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Hours
          </label>
          <input
            type="text"
            value={form.hours}
            onChange={field("hours")}
            placeholder="e.g. Mon–Fri 8am–9pm, Sat–Sun 9am–8pm"
            className="w-full"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        {success && (
          <p className="text-sm text-green-600">
            Store profile saved successfully.
          </p>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={saving}
            className="primary"
          >
            {saving
              ? "Saving…"
              : storeExists
                ? "Save Profile"
                : "Create Store"}
          </button>
        </div>
      </form>
    </div>
  );
}