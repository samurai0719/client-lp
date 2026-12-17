"use client";

// イレブン：お客様の詳細
import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, Phone, Mail, MapPin, Hand, CheckCircle2, ChevronDown, Pencil, Trash2, Download,
  StickyNote, PhoneCall, Ruler, FileText, Handshake, HardHat, MessageSquare, RefreshCw, Inbox, Save,
} from "lucide-react";
import {
  LEAD_STATUSES, LEAD_STATUS_LABELS, LOST_REASON_OPTIONS, IMAGE_TYPE_LABELS,
  type LeadWithCustomer, type LeadStatus, type LeadImage, type ActivityType,
} from "@/lib/types/crm";
import { formatPhone, formatDate } from "@/lib/utils/format";
import { StaffFace } from "./ElevenShell";
import { useStaff, relTime } from "./staff-context";
import { STATUS_GROUPS, StatusChip, Sheet, btn, card, input, sourceName } from "./ui";

type Activity = { id: string; activity_type: ActivityType; content: string; created_at: string; staff_id?: string | null };
type Note = { id: string; content: string; created_at: string; updated_at: string; staff_id?: string | null };
type Item = { kind: "activity"; a: Activity; at: string } | { kind: "note"; n: Note; at: string };

const KINDS: { key: ActivityType | "memo"; label: string; icon: typeof Phone }[] = [
  { key: "memo", label: "メモ", icon: StickyNote },
  { key: "call", label: "電話", icon: PhoneCall },
  { key: "email", label: "メール・LINE", icon: Mail },
  { key: "site_visit", label: "現地調査", icon: Ruler },
  { key: "estimate", label: "見積もり", icon: FileText },
  { key: "contract", label: "成約", icon: Handshake },
  { key: "construction", label: "施工", icon: HardHat },
];
const ACT_ICON: Partial<Record<ActivityType, typeof Phone>> = {
  inquiry_received: Inbox, call: PhoneCall, email: Mail, note: StickyNote, status_changed: RefreshCw,
  site_visit: Ruler, estimate: FileText, contract: Handshake, construction: HardHat, other: MessageSquare,
};
const ACT_LABEL: Partial<Record<ActivityType, string>> = {
  inquiry_received: "お問い合わせ", call: "電話", email: "メール・LINE", note: "メモ", status_changed: "ステータス",
  site_visit: "現地調査", estimate: "見積もり", contract: "成約", construction: "施工", other: "その他",
};

const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

export default function ElevenLeadDetail({ paramsPromise }: { paramsPromise: Promise<{ id: string }> }) {
  const { id } = use(paramsPromise);
  const { handlingFor, setHandling, requestCall, staffById, meId } = useStaff();
  const [lead, setLead] = useState<LeadWithCustomer | null>(null);
  const [acts, setActs] = useState<Activity[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [images, setImages] = useState<LeadImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [statusOpen, setStatusOpen] = useState(false);
  const [busyMsg, setBusyMsg] = useState<string>("");

  const load = useCallback(async () => {
    const [l, a, n, i] = await Promise.all([
      fetch(`/api/admin/leads/${id}`), fetch(`/api/admin/leads/${id}/activities`),
      fetch(`/api/admin/leads/${id}/notes`), fetch(`/api/admin/leads/${id}/images`),
    ]);
    if (l.ok) setLead((await l.json()).lead);
    if (a.ok) setActs((await a.json()).activities ?? []);
    if (n.ok) setNotes((await n.json()).notes ?? []);
    if (i.ok) setImages((await i.json()).images ?? []);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
    const onChange = () => load();
    window.addEventListener("eleven-crm:changed", onChange);
    return () => window.removeEventListener("eleven-crm:changed", onChange);
  }, [load]);

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2400); };

  const timeline = useMemo<Item[]>(() => {
    const items: Item[] = [
      ...acts.map((a) => ({ kind: "activity" as const, a, at: a.created_at })),
      ...notes.map((n) => ({ kind: "note" as const, n, at: n.created_at })),
    ];
    return items.sort((x, y) => y.at.localeCompare(x.at));
  }, [acts, notes]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-3">
        <div className={`${card} h-40 animate-pulse`} />
        <div className={`${card} h-64 animate-pulse`} />
      </div>
    );
  }
  if (!lead) {
    return (
      <div className={`${card} max-w-xl mx-auto py-14 text-center space-y-3`}>
        <p className="font-bold">お客様が見つかりません</p>
        <Link href="/admin/leads" className={`${btn.soft} h-10 px-5 text-[13px]`}>一覧にもどる</Link>
      </div>
    );
  }

  const c = lead.customer;
  const h = handlingFor(lead.id);
  const mine = h?.staff_id === meId;
  const address = [c.prefecture, c.city, c.address].filter(Boolean).join("");
  const callLead = () => requestCall({ id: lead.id, name: c.name, phone: c.phone, status: lead.status });

  async function toggleHandling() {
    if (!lead) return;
    setBusyMsg("");
    if (h && mine) { await setHandling(lead.id, false); flash("対応を終えました"); return; }
    const r = await setHandling(lead.id, true, "manual", !!h);
    if (r.busy) setBusyMsg(`${r.busy.name}が対応中です`);
    else if (!r.ok) setBusyMsg(r.error ?? "");
    else flash("対応中にしました");
  }

  async function changeStatus(to: LeadStatus, lostReason?: string) {
    if (!lead) return;
    const from = lead.status;
    setStatusOpen(false);
    setLead({ ...lead, status: to, lost_reason: lostReason ?? lead.lost_reason });
    const res = await fetch(`/api/admin/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: to, status_changed_from: from, ...(lostReason ? { lost_reason: lostReason } : {}) }),
    });
    flash(res.ok ? `「${LEAD_STATUS_LABELS[to]}」にしました` : "変更できませんでした");
    load();
    window.dispatchEvent(new CustomEvent("eleven-crm:changed"));
  }

  return (
    <div className="max-w-6xl mx-auto pb-24 lg:pb-0">
      <div className="flex items-center justify-between gap-2 mb-3">
        <Link href="/admin/leads" className="inline-flex items-center gap-1.5 -ml-1 rounded-full px-2 py-1.5 text-[13.5px] font-bold text-[#4B5468] hover:bg-white">
          <ArrowLeft className="w-4 h-4" />顧客一覧
        </Link>
        <Watchers leadId={lead.id} />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6 space-y-4 lg:space-y-0">
        {/* ── 左（スマホでは上） ── */}
        <div className="space-y-4 min-w-0">
          {/* お客様 */}
          <section className={`${card} p-5 lg:p-6`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-[#6B7280]">{relTime(lead.created_at)}にお問い合わせ・{formatDate(lead.created_at)}</p>
                <h1 className="mt-1 text-[26px] lg:text-[30px] font-black tracking-tight leading-tight break-words">
                  {c.name}<span className="text-[16px] font-bold text-[#6B7280]"> 様</span>
                </h1>
                {address && <p className="mt-1 text-[13.5px] text-[#4B5468] flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{address}</p>}
              </div>
              <button type="button" onClick={() => setStatusOpen(true)} className="shrink-0 flex items-center gap-1 rounded-full hover:opacity-80" aria-label="ステータスを変更">
                <StatusChip status={lead.status} label={LEAD_STATUS_LABELS[lead.status]} size="md" />
                <ChevronDown className="w-4 h-4 text-[#9AA1AE]" />
              </button>
            </div>

            {/* 対応中 */}
            <div className={`mt-4 rounded-2xl px-4 py-3 flex items-center gap-3 ${h ? "bg-[#FFF5EA]" : "bg-[#F7F8FB]"}`}>
              {h ? (
                <>
                  <span className="ec-busy rounded-full"><StaffFace s={h.staff} size={40} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] font-extrabold text-[#9A4A07]">{mine ? "自分" : h.staff?.name ?? "だれか"}が対応中</p>
                    <p className="text-[12px] text-[#B4540A]">{relTime(h.started_at)}から・{h.kind === "call" ? "電話" : "対応中にした"}</p>
                  </div>
                  {mine ? (
                    <button type="button" onClick={toggleHandling} className={`${btn.ghost} h-10 px-3.5 text-[13px]`}>
                      <CheckCircle2 className="w-4 h-4" />対応を終える
                    </button>
                  ) : (
                    <button type="button" onClick={toggleHandling} className="text-[12px] font-bold text-[#B4540A] underline underline-offset-2 px-1">交代する</button>
                  )}
                </>
              ) : (
                <>
                  <span className="grid place-items-center w-10 h-10 rounded-full bg-white text-[#9AA1AE]"><Hand className="w-5 h-5" /></span>
                  <p className="flex-1 text-[13.5px] font-bold text-[#6B7280]">いまは誰も対応していません</p>
                  <button type="button" onClick={toggleHandling} className={`${btn.soft} h-10 px-3.5 text-[13px]`}>対応中にする</button>
                </>
              )}
            </div>
            {busyMsg && <p className="mt-2 text-[12.5px] font-bold text-[#C2272D]">{busyMsg}</p>}

            {/* 連絡ボタン */}
            <div className="mt-4 grid grid-cols-2 lg:grid-cols-3 gap-2.5">
              <button type="button" onClick={callLead} className={`${btn.call} h-[52px] text-[15px] max-lg:!hidden`}>
                <Phone className="w-5 h-5" />電話する
              </button>
              {c.email ? (
                <a href={`mailto:${c.email}`} className={`${btn.ghost} h-[52px] text-[14px]`}><Mail className="w-[18px] h-[18px]" />メール</a>
              ) : (
                <span className={`${btn.ghost} h-[52px] text-[14px] opacity-40`}><Mail className="w-[18px] h-[18px]" />メールなし</span>
              )}
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || c.city || "")}`}
                target="_blank"
                rel="noopener"
                className={`${btn.ghost} h-[52px] text-[14px] ${address ? "" : "opacity-40 pointer-events-none"}`}
              >
                <MapPin className="w-[18px] h-[18px]" />地図
              </a>
            </div>
            <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-[14px]">
              <Info label="電話番号"><a href={`tel:${c.phone}`} onClick={(e) => { e.preventDefault(); callLead(); }} className="font-bold text-[#2F55B8]">{formatPhone(c.phone)}</a></Info>
              <Info label="メール">{c.email ? <span className="break-all">{c.email}</span> : "—"}</Info>
              <Info label="流入元">{sourceName(lead.source)}</Info>
              <Info label="受付">{formatDate(lead.created_at)}</Info>
            </dl>
          </section>

          {/* お問い合わせ内容 */}
          <section className={`${card} p-5 lg:p-6`}>
            <h2 className="text-[16px] font-extrabold">お問い合わせ内容</h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {lead.work_types.length ? lead.work_types.map((w) => (
                <span key={w} className="rounded-full bg-[#EEF1F8] px-3 py-1 text-[13px] font-bold text-[#1E2A55]">{w}</span>
              )) : <span className="text-[13.5px] text-[#9AA1AE]">工事の希望はありません</span>}
            </div>
            {lead.design_style && <p className="mt-3 text-[13.5px]"><span className="font-bold text-[#6B7280]">デザイン：</span>{lead.design_style}</p>}
            {lead.inquiry_message && <InquiryMessage text={lead.inquiry_message} />}
          </section>

          {/* 画像 */}
          {images.length > 0 && <Images images={images} leadId={lead.id} onChanged={load} />}

          {/* 対応履歴 */}
          <section className={`${card} p-5 lg:p-6`}>
            <h2 className="text-[16px] font-extrabold">対応の記録</h2>
            <Composer leadId={lead.id} onAdded={() => { load(); flash("記録しました"); }} />
            <ol className="mt-5 relative">
              {timeline.length === 0 && <p className="text-[13.5px] text-[#9AA1AE]">まだ記録はありません</p>}
              {timeline.map((it, idx) => (
                <TimelineRow
                  key={it.kind + (it.kind === "note" ? it.n.id : it.a.id)}
                  item={it}
                  last={idx === timeline.length - 1}
                  staff={staffById(it.kind === "note" ? it.n.staff_id : it.a.staff_id)}
                  meId={meId}
                  leadId={lead.id}
                  onChanged={load}
                />
              ))}
            </ol>
          </section>
        </div>

        {/* ── 右（スマホでは下） ── */}
        <aside className="space-y-4 lg:sticky lg:top-[92px] lg:self-start">
          <DealCard lead={lead} onSaved={() => { load(); flash("保存しました"); }} onStatus={() => setStatusOpen(true)} />
          {lead.attribution && <Attribution a={lead.attribution} />}
        </aside>
      </div>

      {/* スマホ：下に固定の電話ボタン */}
      <div className="lg:hidden fixed inset-x-0 bottom-[calc(62px+env(safe-area-inset-bottom))] z-30 px-4 pb-3 pt-2 bg-gradient-to-t from-[#F4F5F9] via-[#F4F5F9]/90 to-transparent pointer-events-none">
        <div className="flex gap-2 pointer-events-auto">
          <button type="button" onClick={callLead} className={`${btn.call} h-[54px] flex-1 text-[16px]`}>
            <Phone className="w-5 h-5" />{c.name}様に電話
          </button>
          <button type="button" onClick={() => setStatusOpen(true)} className={`${btn.ghost} h-[54px] px-4 text-[13.5px] bg-white`}>ステータス</button>
        </div>
      </div>

      <StatusSheet open={statusOpen} current={lead.status} onClose={() => setStatusOpen(false)} onPick={changeStatus} />

      {toast && (
        <div className="fixed left-1/2 -translate-x-1/2 bottom-[calc(140px+env(safe-area-inset-bottom))] lg:bottom-8 z-[85] rounded-full bg-[#121933] text-white px-5 py-3 text-[14px] font-bold shadow-xl ec-rise flex items-center gap-2" role="status">
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />{toast}
        </div>
      )}
    </div>
  );
}

/** お問い合わせ本文。末尾の広告の計測情報（utm など）は折りたたむ */
function InquiryMessage({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const i = text.search(/\n?流入元[:：]\s*utm_/);
  const body = (i >= 0 ? text.slice(0, i) : text).trim();
  const tracking = i >= 0 ? text.slice(i).replace(/^\n?流入元[:：]\s*/, "").trim() : "";
  return (
    <div className="mt-3 rounded-2xl bg-[#F7F8FB] p-4">
      <p className="whitespace-pre-wrap text-[14px] leading-relaxed [overflow-wrap:anywhere]">{body}</p>
      {tracking && (
        <>
          <button type="button" onClick={() => setOpen(!open)} className="mt-2 inline-flex items-center gap-1 text-[12px] font-bold text-[#6B7280] hover:text-[#1E2A55]">
            広告の計測情報{open ? "を閉じる" : "を見る"}
            <ChevronDown className={`w-3.5 h-3.5 transition ${open ? "rotate-180" : ""}`} />
          </button>
          {open && <p className="mt-1.5 whitespace-pre-wrap text-[11.5px] leading-relaxed text-[#6B7280] break-all">{tracking}</p>}
        </>
      )}
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 min-w-0">
      <dt className="w-[64px] shrink-0 text-[12.5px] font-bold text-[#9AA1AE] pt-0.5">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

/** 同じお客様をほかの人も見ているとき */
function Watchers({ leadId }: { leadId: string }) {
  const { online, meId } = useStaff();
  const others = online.filter((s) => s.id !== meId && typeof s.viewing === "object" && s.viewing?.leadId === leadId);
  if (!others.length) return null;
  return (
    <div className="flex items-center gap-2 min-w-0 rounded-full bg-white border border-[#E6E9F0] pl-1 pr-3 py-1 ec-rise">
      <span className="flex -space-x-2">{others.map((s) => <StaffFace key={s.id} s={s} size={26} showOnline={false} />)}</span>
      <span className="text-[12px] font-extrabold text-[#1E2A55] truncate">{others.map((s) => s.name).join("・")}も見ています</span>
    </div>
  );
}

// ── 記録を追加 ──
function Composer({ leadId, onAdded }: { leadId: string; onAdded: () => void }) {
  const [kind, setKind] = useState<(typeof KINDS)[number]["key"]>("memo");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  async function add() {
    if (!text.trim()) return;
    setSaving(true);
    const res = kind === "memo"
      ? await fetch(`/api/admin/leads/${leadId}/notes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: text }) })
      : await fetch(`/api/admin/leads/${leadId}/activities`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ activity_type: kind, content: text }) });
    setSaving(false);
    if (res.ok) { setText(""); onAdded(); }
  }
  return (
    <div className="mt-3 rounded-3xl bg-[#F7F8FB] p-3">
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {KINDS.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => setKind(k.key)}
              className={`shrink-0 inline-flex items-center gap-1.5 h-9 rounded-full px-3 text-[12.5px] font-extrabold transition ${
                kind === k.key ? "bg-[#1E2A55] text-white" : "bg-white text-[#4B5468] border border-[#E6E9F0]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />{k.label}
            </button>
          );
        })}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        placeholder={kind === "memo" ? "メモを書く（あとから編集できます）" : "あったことを書く"}
        className={`${input} mt-2.5 resize-none`}
      />
      <div className="mt-2 flex justify-end">
        <button type="button" disabled={!text.trim() || saving} onClick={add} className={`${btn.primary} h-11 px-5 text-[14px]`}>
          {saving ? "記録中…" : "記録する"}
        </button>
      </div>
    </div>
  );
}

function TimelineRow({ item, last, staff, meId, leadId, onChanged }: {
  item: Item; last: boolean; staff: ReturnType<ReturnType<typeof useStaff>["staffById"]>; meId: string | null; leadId: string; onChanged: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(item.kind === "note" ? item.n.content : "");
  const isNote = item.kind === "note";
  const type: ActivityType = isNote ? "note" : item.a.activity_type;
  const Icon = ACT_ICON[type] ?? MessageSquare;
  const content = isNote ? item.n.content : item.a.content;
  const system = !isNote && (type === "status_changed" || type === "inquiry_received");
  const tone = type === "call" ? "#16A34A" : type === "status_changed" ? "#8A5CD1" : type === "inquiry_received" ? "#E5484D" : isNote ? "#E0A21B" : "#2F7BD9";

  return (
    <li className="relative flex gap-3 pb-5">
      {!last && <span className="absolute left-[19px] top-11 bottom-0 w-0.5 bg-[#EEF0F5]" />}
      <span className="relative block shrink-0 w-10 h-10">
        {staff ? <StaffFace s={staff} size={40} showOnline={false} /> : (
          <span className="grid place-items-center w-10 h-10 rounded-full bg-[#F1F3F8]"><Icon className="w-[18px] h-[18px]" style={{ color: tone }} /></span>
        )}
        {staff && (
          <span className="absolute -right-1 -bottom-1 grid place-items-center w-5 h-5 rounded-full bg-white shadow ring-1 ring-black/5">
            <Icon className="w-3 h-3" style={{ color: tone }} />
          </span>
        )}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-[12.5px] text-[#6B7280] flex flex-wrap items-center gap-x-1.5">
          <b className="text-[#121933] text-[13.5px]">{staff ? (staff.id === meId ? "自分" : staff.name) : system ? "システム" : "記録"}</b>
          <span className="font-bold" style={{ color: tone }}>{ACT_LABEL[type]}</span>
          <span>・{relTime(item.at)}</span>
        </p>
        {editing ? (
          <div className="mt-1.5 space-y-2">
            <textarea value={val} onChange={(e) => setVal(e.target.value)} rows={3} className={`${input} resize-none`} />
            <div className="flex gap-2">
              <button
                type="button"
                className={`${btn.primary} h-9 px-4 text-[13px]`}
                onClick={async () => {
                  if (item.kind !== "note") return;
                  await fetch(`/api/admin/leads/${leadId}/notes/${item.n.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: val }) });
                  setEditing(false); onChanged();
                }}
              ><Save className="w-3.5 h-3.5" />保存</button>
              <button type="button" className={`${btn.ghost} h-9 px-4 text-[13px]`} onClick={() => setEditing(false)}>やめる</button>
            </div>
          </div>
        ) : (
          <div className={`mt-1 text-[14px] leading-relaxed whitespace-pre-wrap break-words ${isNote ? "rounded-2xl bg-[#FFF9E8] px-3.5 py-2.5" : system ? "text-[#4B5468]" : ""}`}>
            {content}
          </div>
        )}
        {isNote && !editing && (
          <div className="mt-1 flex gap-1">
            <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[12px] font-bold text-[#6B7280] hover:bg-[#F1F3F8]"><Pencil className="w-3 h-3" />編集</button>
            <button
              type="button"
              onClick={async () => {
                if (item.kind !== "note" || !confirm("このメモを削除しますか？")) return;
                await fetch(`/api/admin/leads/${leadId}/notes/${item.n.id}`, { method: "DELETE" });
                onChanged();
              }}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[12px] font-bold text-[#6B7280] hover:bg-[#FDECEC] hover:text-[#C2272D]"
            ><Trash2 className="w-3 h-3" />削除</button>
          </div>
        )}
      </div>
    </li>
  );
}

// ── 商談（金額・日程） ──
function DealCard({ lead, onSaved, onStatus }: { lead: LeadWithCustomer; onSaved: () => void; onStatus: () => void }) {
  const [f, setF] = useState(() => ({
    estimated: lead.estimated_amount?.toString() ?? "", quoted: lead.quoted_amount?.toString() ?? "", contract: lead.contract_amount?.toString() ?? "",
    next: toLocal(lead.next_action_at), visit: toLocal(lead.site_visit_at),
  }));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    setF({
      estimated: lead.estimated_amount?.toString() ?? "", quoted: lead.quoted_amount?.toString() ?? "", contract: lead.contract_amount?.toString() ?? "",
      next: toLocal(lead.next_action_at), visit: toLocal(lead.site_visit_at),
    });
  }, [lead.estimated_amount, lead.quoted_amount, lead.contract_amount, lead.next_action_at, lead.site_visit_at]);
  const dirty =
    f.estimated !== (lead.estimated_amount?.toString() ?? "") || f.quoted !== (lead.quoted_amount?.toString() ?? "") ||
    f.contract !== (lead.contract_amount?.toString() ?? "") || f.next !== toLocal(lead.next_action_at) || f.visit !== toLocal(lead.site_visit_at);
  const overdue = f.next && new Date(f.next) < new Date();

  async function save() {
    setSaving(true);
    const body: Record<string, unknown> = {
      estimated_amount: f.estimated ? Number(f.estimated) : null,
      quoted_amount: f.quoted ? Number(f.quoted) : null,
      contract_amount: f.contract ? Number(f.contract) : null,
      next_action_at: f.next ? new Date(f.next).toISOString() : null,
      site_visit_at: f.visit ? new Date(f.visit).toISOString() : null,
    };
    if (f.visit && !lead.site_visit_at && ["new", "uncontacted", "contacted"].includes(lead.status)) {
      body.status = "site_visit_scheduled"; body.status_changed_from = lead.status;
    }
    await fetch(`/api/admin/leads/${lead.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setSaving(false);
    onSaved();
  }

  const money = (k: "estimated" | "quoted" | "contract", label: string) => (
    <label className="block">
      <span className="text-[12.5px] font-bold text-[#6B7280]">{label}</span>
      <div className="relative mt-1">
        <input
          inputMode="numeric"
          value={f[k]}
          onChange={(e) => setF({ ...f, [k]: e.target.value.replace(/[^\d]/g, "") })}
          placeholder="0"
          className={`${input} pr-10 text-right font-bold`}
        />
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-[#9AA1AE]">円</span>
      </div>
      {f[k] && Number(f[k]) >= 10000 && <span className="block mt-0.5 text-right text-[11.5px] text-[#6B7280]">{(Number(f[k]) / 10000).toLocaleString()}万円</span>}
    </label>
  );

  return (
    <section className={`${card} p-5`}>
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-extrabold">商談</h2>
        <button type="button" onClick={onStatus} className="text-[12.5px] font-bold text-[#2F55B8] hover:underline">ステータスを変える</button>
      </div>
      {lead.status === "lost" && lead.lost_reason && <p className="mt-2 text-[13px] text-[#6B7280]">失注理由：{lead.lost_reason}</p>}
      <div className="mt-3 space-y-3">
        <label className="block">
          <span className="text-[12.5px] font-bold text-[#6B7280]">次に連絡する日時</span>
          <input type="datetime-local" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} className={`${input} mt-1`} />
          {overdue && <span className="block mt-1 text-[12px] font-bold text-[#C2272D]">期限をすぎています</span>}
        </label>
        <label className="block">
          <span className="text-[12.5px] font-bold text-[#6B7280]">現地調査の日時</span>
          <input type="datetime-local" value={f.visit} onChange={(e) => setF({ ...f, visit: e.target.value })} className={`${input} mt-1`} />
          {f.visit && <span className="block mt-1 text-[12px] text-[#1E2A55] font-bold">「予定」に表示されます</span>}
        </label>
        <div className="grid grid-cols-1 gap-3">
          {money("estimated", "見込み金額")}
          {money("quoted", "見積金額")}
          {money("contract", "成約金額")}
        </div>
      </div>
      <button type="button" onClick={save} disabled={!dirty || saving} className={`${btn.primary} mt-4 w-full h-12 text-[15px]`}>
        {saving ? "保存しています…" : dirty ? "保存する" : "保存済み"}
      </button>
    </section>
  );
}

function Attribution({ a }: { a: NonNullable<LeadWithCustomer["attribution"]> }) {
  const [open, setOpen] = useState(false);
  const rows: [string, string | null][] = [
    ["媒体", a.utm_source], ["種類", a.utm_medium], ["キャンペーン", a.utm_campaign], ["広告", a.utm_content], ["キーワード", a.utm_term],
    ["Meta広告", a.fbclid ? "あり" : null], ["Google広告", a.gclid ? "あり" : null], ["TikTok広告", a.ttclid ? "あり" : null],
    ["ページ", a.landing_page], ["参照元", a.referrer], ["端末", a.device_type],
  ];
  const shown = rows.filter(([, v]) => v);
  if (!shown.length) return null;
  return (
    <section className={`${card} p-5`}>
      <button type="button" onClick={() => setOpen(!open)} className="w-full flex items-center justify-between text-[15px] font-extrabold">
        広告からの流入
        <ChevronDown className={`w-4 h-4 text-[#9AA1AE] transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <dl className="mt-3 space-y-2 text-[13px]">
          {shown.map(([k, v]) => (
            <div key={k} className="flex gap-3"><dt className="w-[86px] shrink-0 text-[#9AA1AE] font-bold">{k}</dt><dd className="min-w-0 break-all">{v}</dd></div>
          ))}
        </dl>
      )}
    </section>
  );
}

function Images({ images, leadId, onChanged }: { images: LeadImage[]; leadId: string; onChanged: () => void }) {
  async function download(img: LeadImage) {
    if (!img.signed_url) return;
    try {
      const blob = await (await fetch(img.signed_url)).blob();
      const url = URL.createObjectURL(blob);
      const el = document.createElement("a");
      el.href = url; el.download = img.original_filename || `${img.id}.jpg`;
      document.body.appendChild(el); el.click(); el.remove(); URL.revokeObjectURL(url);
    } catch { window.open(img.signed_url, "_blank"); }
  }
  return (
    <section className={`${card} p-5 lg:p-6`}>
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-extrabold">写真（{images.length}枚）</h2>
        <button type="button" onClick={async () => { for (const i of images) await download(i); }} className={`${btn.soft} h-9 px-3.5 text-[12.5px]`}>
          <Download className="w-4 h-4" />すべて保存
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {images.map((img) => (
          <div key={img.id} className="relative group">
            {img.signed_url && (
              <a href={img.signed_url} target="_blank" rel="noopener">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.signed_url} alt={img.original_filename ?? "写真"} className="w-full aspect-square object-cover rounded-2xl border border-[#E6E9F0]" />
              </a>
            )}
            <span className="absolute top-2 left-2 rounded-full bg-black/60 text-white text-[11px] font-bold px-2 py-0.5">{IMAGE_TYPE_LABELS[img.image_type] ?? img.image_type}</span>
            <div className="absolute bottom-2 right-2 flex gap-1.5">
              <button type="button" onClick={() => download(img)} className="p-2 rounded-xl bg-white/95 text-[#1E2A55] shadow" aria-label="保存"><Download className="w-4 h-4" /></button>
              <button
                type="button"
                onClick={async () => {
                  if (!confirm("この写真を削除しますか？元に戻せません。")) return;
                  await fetch(`/api/admin/leads/${leadId}/images/${img.id}`, { method: "DELETE" });
                  onChanged();
                }}
                className="p-2 rounded-xl bg-white/95 text-[#C2272D] shadow"
                aria-label="削除"
              ><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── ステータス変更 ──
function StatusSheet({ open, current, onClose, onPick }: { open: boolean; current: LeadStatus; onClose: () => void; onPick: (s: LeadStatus, lost?: string) => void }) {
  const [lostStep, setLostStep] = useState(false);
  useEffect(() => { if (!open) setLostStep(false); }, [open]);
  return (
    <Sheet open={open} onClose={onClose} title={lostStep ? "失注の理由は？" : "ステータスを変更"}>
      {lostStep ? (
        <div className="grid grid-cols-2 gap-2">
          {LOST_REASON_OPTIONS.map((r) => (
            <button key={r} type="button" onClick={() => onPick("lost", r)} className={`${btn.ghost} h-12 text-[14px]`}>{r}</button>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {STATUS_GROUPS.map((g) => (
            <div key={g.key}>
              <p className="text-[12px] font-extrabold text-[#9AA1AE] mb-1.5">{g.label}</p>
              <div className="flex flex-wrap gap-2">
                {g.statuses.filter((s) => LEAD_STATUSES.includes(s)).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => (s === current ? onClose() : s === "lost" ? setLostStep(true) : onPick(s))}
                    className={`rounded-full transition active:scale-95 ${s === current ? "ring-2 ring-[#1E2A55] ring-offset-2" : "hover:opacity-80"}`}
                  >
                    <StatusChip status={s} label={LEAD_STATUS_LABELS[s]} size="md" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Sheet>
  );
}
