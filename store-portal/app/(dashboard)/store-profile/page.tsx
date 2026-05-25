"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getMe } from "@/lib/auth";
import { createStore, getStores, updateStore } from "@/lib/stores";

type FormState = {
  name: string;
  address: string;
  phone_number: string;
  hours: string;
  store_type: string;
};

const EMPTY_FORM: FormState = {
  name: "",
  address: "",
  phone_number: "",
  hours: "",
  store_type: "",
};

export default function StoreProfilePage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [storeId, setStoreId] = useState<number | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const storeExists = storeId !== null;

  useEffect(() => {
    async function load() {
      try {
        await getMe();

        const stores = await getStores();

        if (stores.length > 0) {
          const store = stores[0];

          setStoreId(store.id);
          setForm({
            name: store.name ?? "",
            address: store.address ?? "",
            phone_number: store.phone_number ?? "",
            hours: store.hours ?? "",
            store_type: store.store_type ?? "",
          });
        }
      } catch {
        router.replace("/login");
        return;
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [router]);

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

        setStoreId(updatedStore.id);
        setForm({
          name: updatedStore.name ?? "",
          address: updatedStore.address ?? "",
          phone_number: updatedStore.phone_number ?? "",
          hours: updatedStore.hours ?? "",
          store_type: updatedStore.store_type ?? "",
        });

        setSuccess(true);
      } else {
        await createStore(body);

        router.push("/");
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to save store profile."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl">
        <p className="text-sm text-gray-400">Loading…</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Store Profile</h2>
        <p className="mt-1 text-sm text-gray-500">
          {storeExists
            ? "Manage your store's details and contact information."
            : "Create your store profile to start managing inventory."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-lg border border-gray-200 bg-white p-6"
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
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-gray-400"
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
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-gray-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Phone Number
            </label>
            <input
              type="tel"
              value={form.phone_number}
              onChange={field("phone_number")}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-gray-400"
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
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-gray-400"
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
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-gray-400"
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
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-700 disabled:opacity-50"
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