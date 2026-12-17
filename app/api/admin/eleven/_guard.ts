import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireCrmAdmin, type CrmCompany } from "@/lib/crm/company";

/** イレブン用API共通：ログイン確認と、会社・DBクライアント */
export async function guard(): Promise<
  | { ok: true; company: CrmCompany; user: { id: string }; db: ReturnType<typeof createAdminClient> }
  | { ok: false; res: NextResponse }
> {
  const admin = await requireCrmAdmin(await createClient());
  if (!admin) return { ok: false, res: NextResponse.json({ error: "認証が必要です" }, { status: 401 }) };
  return { ok: true, company: admin.company, user: admin.user, db: createAdminClient() };
}

export function bad(msg: string, status = 400) {
  return NextResponse.json({ error: msg }, { status });
}
