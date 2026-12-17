"use client";

// 設定 › メンバー（似顔絵の編集・追加・外す）
import { useState } from "react";
import { Pencil, Plus, UserMinus, Repeat } from "lucide-react";
import AvatarEditor from "./AvatarEditor";
import { StaffFace } from "./ElevenShell";
import { useStaff, relTime, type Staff } from "./staff-context";
import { Sheet, btn, card } from "./ui";

export default function TeamSettings() {
  const { activeStaff, meId, me, selectMe, refresh } = useStaff();
  const [editing, setEditing] = useState<Staff | "new" | null>(null);
  const [removing, setRemoving] = useState<Staff | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  if (editing) {
    const isNew = editing === "new";
    return (
      <div className="fixed inset-0 z-[90] bg-[#F4F5F9] overflow-y-auto">
        <AvatarEditor
          title={isNew ? "メンバーを追加" : `${editing.name}の似顔絵を編集`}
          initialAvatar={isNew ? undefined : editing.avatar}
          initialName={isNew ? "" : editing.name}
          saveLabel={isNew ? "追加する" : "保存する"}
          saving={saving}
          error={err}
          onBack={() => { setEditing(null); setErr(""); }}
          onSave={async (avatar, name) => {
            setSaving(true); setErr("");
            const res = await fetch(isNew ? "/api/admin/eleven/staff" : `/api/admin/eleven/staff/${editing.id}`, {
              method: isNew ? "POST" : "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ avatar, name }),
            });
            setSaving(false);
            if (!res.ok) { setErr((await res.json().catch(() => ({}))).error ?? "保存に失敗しました"); return; }
            await refresh();
            setEditing(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-[22px] font-extrabold">メンバー</h1>

      {me && (
        <div className={`${card} p-4 sm:p-5 flex items-center gap-4`}>
          <StaffFace s={{ ...me, online: true }} size={56} />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-bold text-[#6B7280]">この端末を使っている人</p>
            <p className="text-[17px] font-extrabold truncate">{me.name}</p>
          </div>
          <button type="button" onClick={() => selectMe(null)} className={`${btn.soft} h-11 px-4 text-[13.5px]`}>
            <Repeat className="w-4 h-4" />
            <span className="hidden sm:inline">切り替える</span>
          </button>
        </div>
      )}

      <div className={`${card} overflow-hidden`}>
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[#EEF0F5]">
          <p className="text-[14px] font-extrabold">全員（{activeStaff.length}人）</p>
          <button type="button" onClick={() => setEditing("new")} className={`${btn.primary} h-10 px-4 text-[13px]`}>
            <Plus className="w-4 h-4" />
            追加
          </button>
        </div>
        <ul className="divide-y divide-[#EEF0F5]">
          {activeStaff.map((s) => {
            const on = s.online || s.id === meId;
            return (
              <li key={s.id} className="flex items-center gap-3.5 px-4 sm:px-5 py-3">
                <StaffFace s={{ ...s, online: on }} size={46} />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-extrabold truncate">
                    {s.name}
                    {s.id === meId && <span className="ml-1.5 align-middle rounded-full bg-[#1E2A55] text-white text-[10.5px] px-2 py-0.5">自分</span>}
                  </p>
                  <p className="text-[12.5px] text-[#6B7280] truncate">
                    {on ? `ログイン中${s.device ? `・${s.device}` : ""}` : s.last_seen_at ? `最後に使った：${relTime(s.last_seen_at)}${s.device ? `（${s.device}）` : ""}` : "まだ使っていません"}
                  </p>
                </div>
                <button type="button" onClick={() => setEditing(s)} className="p-2.5 rounded-full text-[#1E2A55] hover:bg-[#F1F3F8]" aria-label={`${s.name}を編集`}>
                  <Pencil className="w-[18px] h-[18px]" />
                </button>
                {s.id !== meId && (
                  <button type="button" onClick={() => setRemoving(s)} className="p-2.5 rounded-full text-[#9AA1AE] hover:text-[#C2272D] hover:bg-[#FDECEC]" aria-label={`${s.name}を外す`}>
                    <UserMinus className="w-[18px] h-[18px]" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <p className="text-[12.5px] text-[#6B7280] px-1">
        ログインは会社共通のままです。各スマホ・パソコンで最初に「自分」を選ぶと、その端末はその人として表示されます。
      </p>

      <Sheet open={!!removing} onClose={() => setRemoving(null)} title="メンバーから外しますか？">
        {removing && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <StaffFace s={removing} size={48} />
              <p className="font-extrabold text-[16px]">{removing.name}</p>
            </div>
            <p className="text-[13.5px] text-[#4B5468]">一覧から消えます。これまでの対応履歴の名前と顔はそのまま残ります。この端末で使っていた場合は、次に開いたときに選び直しになります。</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" className={`${btn.ghost} h-12`} onClick={() => setRemoving(null)}>やめる</button>
              <button
                type="button"
                className="h-12 rounded-2xl bg-[#C2272D] text-white font-bold hover:bg-[#A91F25]"
                onClick={async () => {
                  await fetch(`/api/admin/eleven/staff/${removing.id}`, { method: "DELETE" });
                  setRemoving(null);
                  await refresh();
                }}
              >
                外す
              </button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}
