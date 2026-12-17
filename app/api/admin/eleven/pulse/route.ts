import { NextResponse, type NextRequest } from "next/server";
import { ONLINE_SECONDS, deviceName, staffFromRequest } from "@/lib/crm/staff";
import { bad, guard } from "../_guard";

// 画面を開いている間、30秒ごとに呼ばれる。
//   1) 自分（cookie のスタッフ）の「最後に見えた時刻・見ている画面・端末」を更新
//   2) スタッフ全員のログイン状況と、いまの「対応中」一覧を返す
const LEAD_PATH = /^\/admin\/leads\/([0-9a-f-]{36})$/i;

export async function POST(request: NextRequest) {
  const g = await guard();
  if (!g.ok) return g.res;
  const body = await request.json().catch(() => ({}));
  const path = typeof body.path === "string" ? body.path.slice(0, 120) : null;
  const visible = body.visible !== false;
  const now = new Date();

  const me = await staffFromRequest(request, g.db, g.company);
  if (me && visible) {
    await g.db
      .from("crm_staff")
      .update({ last_seen_at: now.toISOString(), last_path: path, last_device: deviceName(request.headers.get("user-agent")) })
      .eq("id", me);
  }

  // 期限切れの「対応中」は片付ける
  await g.db.from("crm_lead_handling").delete().eq("company", g.company).lt("expires_at", now.toISOString());

  const [staffRes, handlingRes] = await Promise.all([
    g.db
      .from("crm_staff")
      .select("id, name, avatar, last_seen_at, last_path, last_device, archived_at, created_at")
      .eq("company", g.company)
      .order("created_at"),
    g.db
      .from("crm_lead_handling")
      .select("lead_id, staff_id, kind, started_at, expires_at")
      .eq("company", g.company),
  ]);
  if (staffRes.error) return bad("migration_required", 503);

  const staff = staffRes.data ?? [];
  const onlineSince = now.getTime() - ONLINE_SECONDS * 1000;

  // 「〇〇様を表示中」のためにお客様の名前を引く
  const leadIds = new Set<string>();
  for (const s of staff) {
    const m = s.last_path?.match(LEAD_PATH);
    if (m) leadIds.add(m[1]);
  }
  for (const h of handlingRes.data ?? []) leadIds.add(h.lead_id);
  const names: Record<string, string> = {};
  if (leadIds.size) {
    const { data } = await g.db
      .from("leads")
      .select("id, customer:customers(name)")
      .eq("company", g.company)
      .in("id", [...leadIds]);
    for (const l of data ?? []) {
      const c = l.customer as unknown as { name?: string } | null;
      if (c?.name) names[l.id] = c.name;
    }
  }

  return NextResponse.json({
    me,
    now: now.toISOString(),
    staff: staff.map((s) => {
      const m = s.last_path?.match(LEAD_PATH);
      return {
        id: s.id,
        name: s.name,
        avatar: s.avatar,
        archived: !!s.archived_at,
        online: !s.archived_at && !!s.last_seen_at && new Date(s.last_seen_at).getTime() >= onlineSince,
        last_seen_at: s.last_seen_at,
        device: s.last_device,
        viewing: m ? { leadId: m[1], name: names[m[1]] ?? null } : s.last_path ?? null,
      };
    }),
    handling: (handlingRes.data ?? []).map((h) => ({ ...h, customer_name: names[h.lead_id] ?? null })),
  });
}
