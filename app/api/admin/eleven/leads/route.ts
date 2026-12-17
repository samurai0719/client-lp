import { NextResponse } from "next/server";
import { bad, guard } from "../_guard";

// イレブン用の顧客一覧：全件を返し、絞り込み・検索は画面側で行う（件数が少ないため速い）
export async function GET() {
  const g = await guard();
  if (!g.ok) return g.res;
  const { data, error } = await g.db
    .from("leads")
    .select("id, status, work_types, source, estimated_amount, quoted_amount, contract_amount, next_action_at, site_visit_at, created_at, updated_at, customer:customers(id, name, phone, email, prefecture, city)")
    .eq("company", g.company)
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error) return bad("取得に失敗しました", 500);
  return NextResponse.json({ leads: data ?? [] });
}
