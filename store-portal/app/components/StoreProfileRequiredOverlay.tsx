"use client";

import { useRouter } from "next/navigation";

export default function StoreProfileRequiredOverlay() {
  const router = useRouter();

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.35)",
        padding: "32px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "480px",
          backgroundColor: "white",
          borderRadius: "28px",
          padding: "40px",
          boxShadow: "0 24px 80px rgba(0, 0, 0, 0.25)",
          textAlign: "center",
        }}
      >
        <h3
          style={{
            fontSize: "22px",
            fontWeight: 700,
            color: "#111827",
            marginBottom: "18px",
          }}
        >
          Store profile required
        </h3>

        <p
          style={{
            fontSize: "15px",
            lineHeight: "24px",
            color: "#4b5563",
            marginBottom: "32px",
          }}
        >
          You haven&apos;t created your store profile yet. Complete your store
          information before accessing this section.
        </p>

        <button
          type="button"
          onClick={() => router.push("/store-profile")}
          style={{
            backgroundColor: "black",
            color: "white",
            borderRadius: "14px",
            padding: "15px 30px",
            fontSize: "14px",
            fontWeight: 700,
            border: "none",
            cursor: "pointer",
            boxShadow: "0 8px 20px rgba(0, 0, 0, 0.18)",
          }}
        >
          Create Store Profile
        </button>
      </div>
    </div>
  );
}