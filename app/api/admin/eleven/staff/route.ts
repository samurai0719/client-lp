import { NextResponse, type NextRequest } from "next/server";
import { sanitizeAvatar, sanitizeName } from "@/lib/crm/staff";
import { bad, guard } from "../_guard";

const COLS = "id, name, avatar, last_seen_at, last_device, created_at";

export async function GET() {
  const g = await guard();
  if (!g.ok) return g.res;
  const { data, error } = await g.db
    .from("crm_staff")
    .select(COLS)
    .eq("company", g.company)
    .is("archived_at", null)
    .order("created_at");
  if (error) return bad("スタッフを読み込めませんでした", 500);
  return NextResponse.json({ staff: data ?? [] });
}

export async function POST(request: NextRequest) {
  const g = await guard();
  if (!g.ok) return g.res;
  const body = await request.json().catch(() => ({}));
  const name = sanitizeName(body.name);
  if (!name) return bad("名前を入力してください");
  const { count } = await g.db
    .from("crm_staff")
    .select("id", { count: "exact", head: true })
    .eq("company", g.company)
    .is("archived_at", null);
  if ((count ?? 0) >= 30) return bad("登録できるのは30人までです");
  const { data, error } = await g.db
    .from("crm_staff")
    .insert({ company: g.company, name, avatar: sanitizeAvatar(body.avatar) })
    .select(COLS)
    .single();
  if (error || !data) return bad("登録に失敗しました", 500);
  return NextResponse.json({ staff: data });
}
