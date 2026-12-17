import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { unauthorizedResponse } from "@/lib/auth/adminCheck";
import { CRM_COMPANIES, requireCrmAdmin } from "@/lib/crm/company";
import { sendPushToUser } from "@/lib/push/sendPush";

export async function POST() {
  const supabase = await createClient();
  const admin = await requireCrmAdmin(supabase);
  if (!admin) return unauthorizedResponse();

  await sendPushToUser(admin.user.id, {
    title: "テスト通知",
    body: `${CRM_COMPANIES[admin.company].name} 顧客管理のテスト通知です。お問い合わせが入ると、このように届きます。`,
    url: "/admin/leads",
  });

  return NextResponse.json({ success: true });
}
