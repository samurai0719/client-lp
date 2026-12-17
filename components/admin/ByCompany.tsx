"use client";

import { useAdminBrand } from "@/components/admin/brand";

/** ログインした会社でどちらの画面を出すか切り替える（イレブンだけ専用画面） */
export default function ByCompany({ eleven, other }: { eleven: React.ReactNode; other: React.ReactNode }) {
  return <>{useAdminBrand()?.company === "eleven" ? eleven : other}</>;
}
