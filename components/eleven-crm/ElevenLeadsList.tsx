"use client";

// イレブン：顧客一覧（スマホはカード、PCは表）
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Phone, Download, X, ChevronRight, CalendarClock, AlertCircle, MapPin } from "lucide-react";
import { LEAD_STATUS_LABELS, type LeadStatus } from "@/lib/types/crm";
import { formatPhone } from "@/lib/utils/format";
import { StaffFace } from "./ElevenShell";
import { useStaff, relTime } from "./staff-context";
import { STATUS_GROUPS, STATUS_STYLE, StatusChip, btn, card, sourceName } from "./ui";

type Row = {
  id: string;
  status: LeadStatus;
  work_types: string[];
  source: string | null;
  estimated_amount: number | null;
  quoted_amount: number | null;
  contract_amount: number | null;
  next_action_at: string | null;
  site_visit_at: string | null;
  created_at: string;
  updated_at: string;
  customer: { id: string; name: string; phone: string; email: string | null; prefecture: string | null; city: string | null } | null;
};


function isToday(iso: string | null) {
  if (!iso) return false;
  const f = (d: Date) => d.toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" });
  return f(new Date(iso)) === f(new Date());
}
function man(n: number | null) {
  if (n == null) return null;
  return n >= 10000 ? `${Math.round(n / 1000) / 10}万円` : `${n.toLocaleString()}円`;
}

export default function ElevenLeadsList() {
  const router = useRouter();
  const { handlingFor, handling, requestCall, meId } = useStaff();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<string>("all");
  const [source, setSource] = useState("");
  const [limit, setLimit] = useState(40);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/eleven/leads").catch(() => null);
    if (res?.ok) { setRows((await res.json()).leads ?? []); setFailed(false); }
    else setFailed(true);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => { if (document.visibilityState === "visible") load(); }, 60_000);
    const onChange = () => load();
    window.addEventListener("eleven-crm:changed", onChange);
    return () => { clearInterval(t); window.removeEventListener("eleven-crm:changed", onChange); };
  }, [load]);

  const sources = useMemo(() => [...new Set(rows.map((r) => r.source).filter(Boolean) as string[])], [rows]);
  const groupOf = (s: LeadStatus) => STATUS_GROUPS.find((g) => g.statuses.includes(s))?.key ?? "closed";

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length, busy: 0, today: 0 };
    STATUS_GROUPS.forEach((g) => (c[g.key] = 0));
    for (const r of rows) {
      c[groupOf(r.status)]++;
      if (isToday(r.next_action_at) || isToday(r.site_visit_at)) c.today++;
    }
    c.busy = rows.filter((r) => handlingFor(r.id)).length;
    return c;
  }, [rows, handling]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const word = q.trim().toLowerCase();
    const digits = word.replace(/[^\d]/g, "");
    return rows.filter((r) => {
      if (tab === "busy" ? !handlingFor(r.id) : tab === "today" ? !(isToday(r.next_action_at) || isToday(r.site_visit_at)) : tab !== "all" && groupOf(r.status) !== tab) return false;
      if (source && r.source !== source) return false;
      if (!word) return true;
      const c = r.customer;
      return (
        (c?.name ?? "").toLowerCase().includes(word) ||
        (c?.city ?? "").includes(word) ||
        r.work_types.join(" ").includes(word) ||
        (digits.length >= 3 && (c?.phone ?? "").replace(/[^\d]/g, "").includes(digits))
      );
    });
  }, [rows, tab, source, q, handling]); // eslint-disable-line react-hooks/exhaustive-deps

  const call = (r: Row) => r.customer && requestCall({ id: r.id, name: r.customer.name, phone: r.customer.phone, status: r.status });

  const tabs = [
    { key: "all", label: "すべて" },
    ...STATUS_GROUPS.map((g) => ({ key: g.key, label: g.label })),
  ];

  return (
    <div className="space-y-4 lg:space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[24px] lg:text-[28px] font-extrabold tracking-tight">顧客</h1>
          <p className="text-[12.5px] text-[#6B7280] font-bold">全{rows.length}件</p>
        </div>
        <div className="flex items-center gap-2">
            {sources.length > 1 && (
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="h-10 max-w-[150px] sm:max-w-none rounded-full border border-[#DCE0EA] bg-white pl-3 pr-2 text-[13px] font-bold text-[#4B5468] focus:outline-none"
                aria-label="流入元で絞り込む"
              >
                <option value="">流入元：全部</option>
                {sources.map((s) => <option key={s} value={s}>{sourceName(s)}</option>)}
              </select>
            )}
          <a href="/api/admin/csv" className={`${btn.ghost} h-10 px-3.5 text-[13px]`} target="_blank" rel="noopener">
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">CSV出力</span>
        </a>
        </div>
      </div>

      {/* まとめ */}
      <div className="grid grid-cols-3 gap-2.5 lg:gap-4">
        <SummaryTile label="要対応" value={counts.todo} tone="red" active={tab === "todo"} onClick={() => setTab(tab === "todo" ? "all" : "todo")} icon={<AlertCircle className="w-4 h-4" />} />
        <SummaryTile label="今日の予定" value={counts.today} tone="blue" active={tab === "today"} onClick={() => setTab(tab === "today" ? "all" : "today")} icon={<CalendarClock className="w-4 h-4" />} />
        <SummaryTile label="対応中" value={counts.busy} tone="orange" active={tab === "busy"} onClick={() => setTab(tab === "busy" ? "all" : "busy")} icon={<Phone className="w-4 h-4" />} />
      </div>

      {/* 検索・絞り込み */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[#9AA1AE]" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setLimit(40); }}
            placeholder="名前・電話番号・地域・工事で検索"
            className="w-full h-12 rounded-2xl border border-[#DCE0EA] bg-white pl-11 pr-10 text-[15px] placeholder:text-[#A0A7B5] focus:outline-none focus:border-[#3A4F99] focus:ring-4 focus:ring-[#3A4F99]/12"
            enterKeyHint="search"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full text-[#9AA1AE] hover:bg-[#F1F3F8]" aria-label="検索をクリア">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 flex-1 min-w-0">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => { setTab(t.key); setLimit(40); }}
                className={`shrink-0 h-10 rounded-full px-4 text-[13.5px] font-extrabold transition flex items-center gap-1.5 ${
                  tab === t.key ? "bg-[#1E2A55] text-white" : "bg-white border border-[#E6E9F0] text-[#4B5468] hover:bg-[#F1F3F8]"
                }`}
              >
                {t.label}
                <span className={`text-[11.5px] ${tab === t.key ? "text-white/70" : "text-[#9AA1AE]"}`}>{counts[t.key] ?? 0}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 一覧 */}
      {loading ? (
        <div className="space-y-2.5">{[0, 1, 2, 3].map((i) => <div key={i} className={`${card} h-[92px] animate-pulse`} />)}</div>
      ) : failed ? (
        <div className={`${card} py-14 text-center`}>
          <p className="font-bold">読み込めませんでした</p>
          <button type="button" onClick={load} className={`${btn.soft} mt-3 h-10 px-5 text-[13px]`}>もう一度読み込む</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className={`${card} py-14 text-center text-[14px] text-[#6B7280] font-bold`}>該当するお客様はいません</div>
      ) : (
        <>
          {/* スマホ：カード */}
          <ul className="lg:hidden space-y-2.5">
            {filtered.slice(0, limit).map((r) => {
              const h = handlingFor(r.id);
              const overdue = r.next_action_at && new Date(r.next_action_at) < new Date() && groupOf(r.status) !== "closed" && groupOf(r.status) !== "won";
              return (
                <li key={r.id} className={`${card} relative overflow-hidden`}>
                  <span className="absolute left-0 inset-y-0 w-1.5" style={{ background: STATUS_STYLE[r.status]?.dot }} />
                  <div className="flex items-stretch">
                    <Link href={`/admin/leads/${r.id}`} className="flex-1 min-w-0 pl-5 pr-2 py-3.5 active:bg-[#F7F8FB]">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className="text-[16.5px] font-extrabold truncate">{r.customer?.name ?? "（名前なし）"}<span className="text-[13px] font-bold text-[#6B7280]"> 様</span></p>
                        <span className="shrink-0 text-[11.5px] font-bold text-[#9AA1AE]">{relTime(r.created_at)}</span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-[#6B7280] truncate">
                        {[r.customer?.city, r.work_types.join("・")].filter(Boolean).join("　") || "—"}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <StatusChip status={r.status} label={LEAD_STATUS_LABELS[r.status]} />
                        {h && <BusyBadge name={h.staff?.name} staff={h.staff} mine={h.staff_id === meId} />}
                        {overdue && <span className="text-[11.5px] font-extrabold text-[#C2272D]">連絡期限すぎ</span>}
                      </div>
                    </Link>
                    {r.customer?.phone && (
                      <div className="flex items-center pr-3.5">
                        <button
                          type="button"
                          onClick={() => call(r)}
                          className={`${btn.call} w-12 h-12 rounded-full`}
                          aria-label={`${r.customer.name}様に電話する`}
                        >
                          <Phone className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* PC：表 */}
          <div className={`${card} hidden lg:block overflow-hidden`}>
            <table className="w-full text-[14px]">
              <thead>
                <tr className="text-left text-[12px] font-extrabold text-[#6B7280] bg-[#F7F8FB] border-b border-[#EEF0F5]">
                  <th className="pl-6 pr-3 py-3.5 font-extrabold">お客様</th>
                  <th className="px-3 py-3.5 font-extrabold">ステータス</th>
                  <th className="px-3 py-3.5 font-extrabold">対応</th>
                  <th className="px-3 py-3.5 font-extrabold">希望工事</th>
                  <th className="px-3 py-3.5 font-extrabold">金額</th>
                  <th className="px-3 py-3.5 font-extrabold">流入元</th>
                  <th className="px-3 py-3.5 font-extrabold">受付</th>
                  <th className="pr-6 pl-3 py-3.5 font-extrabold text-right">電話</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF0F5]">
                {filtered.slice(0, limit).map((r) => {
                  const h = handlingFor(r.id);
                  const amount = man(r.contract_amount ?? r.quoted_amount ?? r.estimated_amount);
                  return (
                    <tr key={r.id} onClick={() => router.push(`/admin/leads/${r.id}`)} className="group cursor-pointer hover:bg-[#F7F8FB] transition">
                      <td className="pl-6 pr-3 py-3.5">
                        <Link href={`/admin/leads/${r.id}`} onClick={(e) => e.stopPropagation()} className="font-extrabold text-[15px] group-hover:text-[#2F55B8]">
                          {r.customer?.name ?? "（名前なし）"} 様
                        </Link>
                        <p className="text-[12px] text-[#6B7280] flex items-center gap-1 mt-0.5">
                          {r.customer?.city && <><MapPin className="w-3 h-3" />{r.customer.city}</>}
                        </p>
                      </td>
                      <td className="px-3 py-3.5"><StatusChip status={r.status} label={LEAD_STATUS_LABELS[r.status]} /></td>
                      <td className="px-3 py-3.5">{h ? <BusyBadge name={h.staff?.name} staff={h.staff} mine={h.staff_id === meId} /> : <span className="text-[#C9CFDD]">—</span>}</td>
                      <td className="px-3 py-3.5 text-[13px] text-[#374151] max-w-[220px] truncate">{r.work_types.join("・") || "—"}</td>
                      <td className="px-3 py-3.5 text-[13px] font-bold text-[#374151] whitespace-nowrap">{amount ?? <span className="text-[#C9CFDD]">—</span>}</td>
                      <td className="px-3 py-3.5 text-[13px] text-[#374151]">{sourceName(r.source)}</td>
                      <td className="px-3 py-3.5 text-[13px] text-[#6B7280] whitespace-nowrap">{relTime(r.created_at)}</td>
                      <td className="pr-6 pl-3 py-3" onClick={(e) => e.stopPropagation()}>
                        {r.customer?.phone && (
                          <button type="button" onClick={() => call(r)} className={`${btn.call} ml-auto h-10 px-3.5 text-[13px] whitespace-nowrap`}>
                            <Phone className="w-4 h-4" />
                            {formatPhone(r.customer.phone)}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length > limit && (
            <button type="button" onClick={() => setLimit((l) => l + 40)} className={`${btn.ghost} w-full h-12 text-[14px]`}>
              もっと見る（残り{filtered.length - limit}件）
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </>
      )}
    </div>
  );
}

function SummaryTile({ label, value, tone, icon, active, onClick }: { label: string; value: number; tone: "red" | "blue" | "orange"; icon: React.ReactNode; active: boolean; onClick: () => void }) {
  const c = { red: ["#C2272D", "#FDECEC"], blue: ["#1F5FB3", "#E6F0FC"], orange: ["#C25E0D", "#FFF0E2"] }[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`text-left rounded-3xl border px-3.5 py-3 lg:px-5 lg:py-4 transition active:scale-[.97] ${active ? "border-transparent ring-2" : "bg-white border-[#E6E9F0] hover:border-[#C9CFDD]"}`}
      style={active ? { background: c[1], boxShadow: `inset 0 0 0 2px ${c[0]}` } : undefined}
    >
      <span className="flex items-center gap-1.5 text-[12px] lg:text-[13px] font-extrabold" style={{ color: c[0] }}>{icon}{label}</span>
      <span className="block mt-1 text-[26px] lg:text-[32px] leading-none font-black tracking-tight">{value}<span className="text-[13px] font-bold text-[#6B7280] ml-0.5">件</span></span>
    </button>
  );
}

export function BusyBadge({ name, staff, mine }: { name?: string; staff?: Parameters<typeof StaffFace>[0]["s"]; mine?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1E2] text-[#B4540A] pl-0.5 pr-2.5 py-0.5 text-[11.5px] font-extrabold whitespace-nowrap ec-busy">
      <StaffFace s={staff} size={20} showOnline={false} />
      {mine ? "自分" : name ?? "だれか"}が対応中
    </span>
  );
}
