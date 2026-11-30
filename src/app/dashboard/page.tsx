"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ScreenBerandaSiswa } from "@/components/MockupScreens";

export default function DashboardPage() {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkRole() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          const userRole = data.user?.role;
          setRole(userRole || "STUDENT");

          if (userRole === "PLATFORM_ADMIN") {
            router.replace("/admin");
            return;
          } else if (userRole === "INSTITUTION_ADMIN") {
            router.replace("/institution");
            return;
          } else if (userRole === "MENTOR") {
            router.replace("/mentoring");
            return;
          }
        }
      } catch (err) {
        console.warn("Could not check user role, defaulting to student view:", err);
      } finally {
        setChecking(false);
      }
    }
    checkRole();
  }, [router]);

  if (checking && role && role !== "STUDENT") {
    return (
      <div className="min-h-screen bg-[#eef0fb] flex items-center justify-center text-xs font-bold text-slate-500">
        Mengarahkan ke portal role Anda...
      </div>
    );
  }

  return <ScreenBerandaSiswa />;
}
