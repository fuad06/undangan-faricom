import React, { Suspense } from "react";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminGate() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  return <AdminDashboardClient initialAuthenticated={authenticated} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3] text-sm text-[#6E7F5E]">
          Memuat Dashboard Admin...
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
