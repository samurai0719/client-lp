"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { LeadStatus } from "@/lib/types/crm";

/** ページの一番外に出す（上のバーの中に閉じ込められないように） */
export function Portal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? createPortal(<div className="eleven-crm">{children}</div>, document.body) : null;
}

/** スマホは下から出るシート、PCは中央のウィンドウ */
export function Sheet({
  open, onClose, title, children, footer, wide,
}: {
  open: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open || !mounted) return null;
  // 上のバー（ぼかし効果）の中に閉じ込められないよう、ページの一番外に出す
  return createPortal(
    <div className="eleven-crm fixed inset-0 z-[80] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true">
      <button type="button" aria-label="閉じる" className="absolute inset-0 bg-[#0B1230]/45 ec-fade" onClick={onClose} />
      <div
        className={`relative w-full ${wide ? "sm:max-w-2xl" : "sm:max-w-md"} max-h-[92dvh] flex flex-col bg-white rounded-t-[28px] sm:rounded-3xl shadow-2xl ec-rise`}
      >
        <div className="sm:hidden mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-[#D8DCE6]" />
        {title && (
          <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2">
            <h2 className="text-[17px] font-bold text-[#121933]">{title}</h2>
            <button type="button" onClick={onClose} className="-mr-2 p-2 rounded-full text-[#6B7280] hover:bg-[#F1F3F8]" aria-label="閉じる">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="overflow-y-auto px-5 pb-5 pt-1 flex-1">{children}</div>
        {footer && <div className="px-5 pt-3 pb-[max(16px,env(safe-area-inset-bottom))] border-t border-[#EEF0F5]">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

/** ステータスの色とグループ */
export const STATUS_STYLE: Record<LeadStatus, { dot: string; chip: string }> = {
  new: { dot: "#E5484D", chip: "bg-[#FDECEC] text-[#C2272D]" },
  uncontacted: { dot: "#E5484D", chip: "bg-[#FDECEC] text-[#C2272D]" },
  contacted: { dot: "#2F7BD9", chip: "bg-[#E6F0FC] text-[#1F5FB3]" },
  site_visit_scheduled: { dot: "#8A5CD1", chip: "bg-[#F0E9FB] text-[#6B3FB5]" },
  site_visit_completed: { dot: "#6B4FD1", chip: "bg-[#ECE8FB] text-[#5236B0]" },
  estimating: { dot: "#F2862B", chip: "bg-[#FFF0E2] text-[#C25E0D]" },
  estimate_sent: { dot: "#E0A21B", chip: "bg-[#FFF6DC] text-[#9A6B00]" },
  considering: { dot: "#3BB4E5", chip: "bg-[#E2F5FC] text-[#147EA8]" },
  contracted: { dot: "#26A267", chip: "bg-[#E1F5EA] text-[#16774A]" },
  under_construction: { dot: "#1F9C8F", chip: "bg-[#DFF4F1] text-[#12706A]" },
  completed: { dot: "#16774A", chip: "bg-[#DCEFE4] text-[#0F5C38]" },
  lost: { dot: "#9AA3AF", chip: "bg-[#F1F2F4] text-[#5B6472]" },
  no_action: { dot: "#B8BEC8", chip: "bg-[#F4F5F7] text-[#7A8290]" },
};

export const STATUS_GROUPS: { key: string; label: string; statuses: LeadStatus[] }[] = [
  { key: "todo", label: "要対応", statuses: ["new", "uncontacted"] },
  { key: "deal", label: "商談中", statuses: ["contacted", "site_visit_scheduled", "site_visit_completed", "estimating", "estimate_sent", "considering"] },
  { key: "won", label: "成約・施工", statuses: ["contracted", "under_construction", "completed"] },
  { key: "closed", label: "終了", statuses: ["lost", "no_action"] },
];

export function StatusChip({ status, label, size = "sm" }: { status: LeadStatus; label: string; size?: "sm" | "md" }) {
  const s = STATUS_STYLE[status] ?? STATUS_STYLE.no_action;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-bold whitespace-nowrap ${s.chip} ${size === "md" ? "px-3 py-1 text-[13px]" : "px-2.5 py-0.5 text-[11.5px]"}`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
      {label}
    </span>
  );
}

export const btn = {
  primary: "inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1E2A55] text-white font-bold hover:bg-[#2A3A70] active:scale-[.98] transition disabled:opacity-40 disabled:pointer-events-none",
  call: "inline-flex items-center justify-center gap-2 rounded-2xl bg-[#16A34A] text-white font-bold hover:bg-[#15913F] active:scale-[.98] transition shadow-[0_6px_16px_-6px_rgba(22,163,74,.6)]",
  ghost: "inline-flex items-center justify-center gap-2 rounded-2xl border border-[#DCE0EA] bg-white text-[#1E2A55] font-bold hover:bg-[#F4F6FB] active:scale-[.98] transition disabled:opacity-40",
  soft: "inline-flex items-center justify-center gap-2 rounded-2xl bg-[#EEF1F8] text-[#1E2A55] font-bold hover:bg-[#E3E8F4] active:scale-[.98] transition",
};

export const card = "bg-white rounded-3xl border border-[#E6E9F0] shadow-[0_1px_2px_rgba(16,24,40,.04)]";
export const input = "w-full rounded-2xl border border-[#DCE0EA] bg-white px-3.5 py-3 text-[15px] text-[#121933] placeholder:text-[#A0A7B5] focus:outline-none focus:border-[#3A4F99] focus:ring-4 focus:ring-[#3A4F99]/12";

/** 流入元の表示名（広告の utm_source の略語を読みやすく） */
const SOURCE_NAMES: Record<string, string> = {
  meta: "Meta広告", ig: "Instagram", instagram: "Instagram", fb: "Facebook", facebook: "Facebook", th: "Threads",
  an: "Meta広告", msg: "Messenger", google: "Google", tiktok: "TikTok", organic: "検索・直接", hp: "ホームページ", lp: "LP",
};
export const sourceName = (s: string | null | undefined) => (s ? SOURCE_NAMES[s.toLowerCase()] ?? s : "—");
