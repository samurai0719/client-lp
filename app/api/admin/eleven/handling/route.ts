import { NextResponse, type NextRequest } from "next/server";
import { leadBelongsTo } from "@/lib/crm/company";
import {
  CALL_HANDLING_MINUTES, MANUAL_HANDLING_MINUTES, actorId, isUuid, staffFromRequest,
} from "@/lib/crm/staff";
import { bad, guard } from "../_guard";

// 「対応中」にする（電話をかけたとき・ボタンを押したとき）
export async function POST(request: NextRequest) {
  const g = await guard();
  if (!g.ok) return g.res;
  const body = await request.json().catch(() => ({}));
  const leadId = body.leadId;
  const kind = body.kind === "call" ? "call" : "manual";
  if (!isUuid(leadId)) return bad("お客様が見つかりません", 404);
  const me = await staffFromRequest(request, g.db, g.company);
  if (!me) return bad("この端末を使う人を選んでください", 403);
  if (!(await leadBelongsTo(g.db, leadId, g.company))) return bad("お客様が見つかりません", 404);

  const now = new Date();
  const { data: cur } = await g.db
    .from("crm_lead_handling")
    .select("staff_id, kind, started_at, expires_at")
    .eq("lead_id", leadId)
    .maybeSingle();
  const active = cur && new Date(cur.expires_at) > now;
  if (active && cur.staff_id !== me && body.force !== true) {
    return NextResponse.json({ error: "busy", holder: cur }, { status: 409 });
  }

  const minutes = kind === "call" ? CALL_HANDLING_MINUTES : MANUAL_HANDLING_MINUTES;
  const row = {
    lead_id: leadId,
    company: g.company,
    staff_id: me,
    kind,
    started_at: active && cur.staff_id === me ? cur.started_at : now.toISOString(),
    expires_at: new Date(now.getTime() + minutes * 60000).toISOString(),
  };
  const { error } = await g.db.from("crm_lead_handling").upsert(row, { onConflict: "lead_id" });
  if (error) return bad("対応中にできませんでした", 500);

  if (kind === "call") {
    await g.db.from("lead_activities").insert({
      lead_id: leadId,
      activity_type: "call",
      content: "電話をかけました",
      created_by: actorId(g.user),
      staff_id: me,
    });
  }
  return NextResponse.json({ handling: row });
}

// 「対応中」を終える（誰でも終えられる）
export async function DELETE(request: NextRequest) {
  const g = await guard();
  if (!g.ok) return g.res;
  const leadId = request.nextUrl.searchParams.get("leadId");
  if (!isUuid(leadId)) return bad("お客様が見つかりません", 404);
  const { error } = await g.db
    .from("crm_lead_handling")
    .delete()
    .eq("lead_id", leadId)
    .eq("company", g.company);
  if (error) return bad("終了できませんでした", 500);
  return NextResponse.json({ ok: true });
}
