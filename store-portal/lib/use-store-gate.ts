"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getMe } from "@/lib/auth";
import { getStores, Store } from "@/lib/stores";

export function useStoreAccess() {
  const router = useRouter();

  const [store, setStore] = useState<Store | null>(null);
  const [isChecking, setIsChecking] = useState(true);


  useEffect(() => {
    async function checkAccess() {
      try {
        await getMe();

        const stores = await getStores();

        setStore(stores[0] ?? null);
      } catch {
        router.replace("/login");
      } finally {
        setIsChecking(false);
      }
    }

    checkAccess();
  }, [router]);

  return {
    store,
    isChecking,
    setStore,
    missingStoreProfile: !isChecking && !store,
  };
}

export const StoreContext = createContext<ReturnType<typeof useStoreAccess> | null>(null);

export function useStoreGate() {
  const access = useContext(StoreContext);
  if (!access) throw new Error("StoreContext is required");
  return access;
}
