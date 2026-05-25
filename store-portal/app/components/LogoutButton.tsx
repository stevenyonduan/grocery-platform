"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { logoutUser } from "@/lib/auth";

export default function LogoutButton() {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);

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
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex w-full items-center rounded-md px-3 py-2 text-left text-sm transition-colors"
      style={{
        cursor: "pointer",
        backgroundColor: isHovered ? "#f9fafb" : "transparent",
        color: isHovered ? "#374151" : "#6b7280",
      }}
    >
      Logout
    </button>
  );
}