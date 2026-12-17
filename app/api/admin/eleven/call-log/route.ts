import { NextResponse, type NextRequest } from "next/server";
import { leadBelongsTo } from "@/lib/crm/company";
import { actorId, isUuid, staffFromRequest } from "@/lib/crm/staff";
import { LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/types/crm";
import { bad, guard } from "../_guard";

const OUTCOMES: Record<string, string> = {
  connected: "つながった",
  absent: "出なかった（不在・留守電）",
  callback: "折り返し待ち",
};

// 電話のあとに「どうだったか」を記録する
export async function POST(request: NextRequest) {
  const g = await guard();
  if (!g.ok) return g.res;
  const body = await request.json().catch(() => ({}));
  const leadId = body.leadId;
  const outcome = OUTCOMES[body.outcome as string];
  if (!isUuid(leadId) || !outcome) return bad("入力内容を確認してください");
  if (!(await leadBelongsTo(g.db, leadId, g.company))) return bad("お客様が見つかりません", 404);
  const me = await staffFromRequest(request, g.db, g.company);
  const memo = typeof body.memo === "string" ? body.memo.trim().slice(0, 2000) : "";

  const { error } = await g.db.from("lead_activities").insert({
    lead_id: leadId,
    activity_type: "call",
    content: `通話結果：${outcome}${memo ? `\n${memo}` : ""}`,
    created_by: actorId(g.user),
    staff_id: me,
  });
  if (error) return bad("記録に失敗しました", 500);

  // つながったら「新規・未対応」を「連絡済み」に進める（チェックを外せばそのまま）
  if (body.markContacted === true) {
    const { data: lead } = await g.db.from("leads").select("status").eq("id", leadId).single();
    const from = lead?.status as LeadStatus | undefined;
    if (from === "new" || from === "uncontacted") {
      await g.db.from("leads").update({ status: "contacted", updated_at: new Date().toISOString() }).eq("id", leadId);
      await g.db.from("lead_activities").insert({
        lead_id: leadId,
        activity_type: "status_changed",
        content: `ステータスを「${LEAD_STATUS_LABELS[from]}」から「${LEAD_STATUS_LABELS.contacted}」へ変更`,
        created_by: actorId(g.user),
        staff_id: me,
      });
    }
  }

  if (body.end === true) {
    await g.db.from("crm_lead_handling").delete().eq("lead_id", leadId).eq("company", g.company);
  }
  return NextResponse.json({ ok: true });
}
