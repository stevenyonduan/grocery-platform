"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { getMe } from "@/lib/auth";
import { getStores, Store } from "@/lib/stores";

export function useStoreGate() {
  const router = useRouter();

  const [store, setStore] = useState<Store | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [missingStoreProfile, setMissingStoreProfile] = useState(false);

  useEffect(() => {
    async function checkAccess() {
      try {
        await getMe();

        const stores = await getStores();

        if (stores.length === 0) {
          setMissingStoreProfile(true);
          setStore(null);
          return;
        }

        setStore(stores[0]);
        setMissingStoreProfile(false);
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
    missingStoreProfile,
  };
}