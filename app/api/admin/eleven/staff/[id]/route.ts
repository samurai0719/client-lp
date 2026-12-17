import { NextResponse, type NextRequest } from "next/server";
import { isUuid, sanitizeAvatar, sanitizeName } from "@/lib/crm/staff";
import { bad, guard } from "../../_guard";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return bad("見つかりません", 404);
  const g = await guard();
  if (!g.ok) return g.res;
  const body = await request.json().catch(() => ({}));
  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (body.name !== undefined) {
    const name = sanitizeName(body.name);
    if (!name) return bad("名前を入力してください");
    update.name = name;
  }
  if (body.avatar !== undefined) update.avatar = sanitizeAvatar(body.avatar);
  const { data, error } = await g.db
    .from("crm_staff")
    .update(update)
    .eq("id", id)
    .eq("company", g.company)
    .is("archived_at", null)
    .select("id, name, avatar, last_seen_at, last_device, created_at");
  if (error) return bad("保存に失敗しました", 500);
  if (!data?.length) return bad("見つかりません", 404);
  return NextResponse.json({ staff: data[0] });
}

// 削除は「一覧から外す」だけ（過去の対応履歴の名前は残す）
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) return bad("見つかりません", 404);
  const g = await guard();
  if (!g.ok) return g.res;
  const { data, error } = await g.db
    .from("crm_staff")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id)
    .eq("company", g.company)
    .select("id");
  if (error) return bad("削除に失敗しました", 500);
  if (!data?.length) return bad("見つかりません", 404);
  await g.db.from("crm_lead_handling").delete().eq("staff_id", id);
  return NextResponse.json({ ok: true });
}
