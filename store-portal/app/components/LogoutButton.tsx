"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import { logoutUser } from "@/lib/auth";

export default function LogoutButton() {
  const router = useRouter();


  async function handleLogout() {
    try {
      await logoutUser();
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="nav-item"
    >
      <LogOut size={20} /> Sign out
    </button>
  );
}
