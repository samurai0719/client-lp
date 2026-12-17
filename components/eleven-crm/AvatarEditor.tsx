"use client";

// 似顔絵をつくる画面（パーツを選んで組み合わせる）
import { useState } from "react";
import { Dices, Check, ArrowLeft } from "lucide-react";
import Avatar, {
  type AvatarConfig, COLORS, HAIR_COLORS, SKINS, PART_COUNTS, normalizeAvatar, randomAvatar,
  FACE_LABELS, HAIR_LABELS, EYES_LABELS, BROWS_LABELS, NOSE_LABELS, MOUTH_LABELS,
  CHEEKS_LABELS, GLASSES_LABELS, BEARD_LABELS, HAT_LABELS,
} from "./avatar";
import { btn, input } from "./ui";

type Tab = { key: keyof AvatarConfig; label: string; labels?: string[]; swatch?: string[] };
const TABS: Tab[] = [
  { key: "face", label: "りんかく", labels: FACE_LABELS },
  { key: "skin", label: "はだ", swatch: SKINS },
  { key: "hair", label: "かみがた", labels: HAIR_LABELS },
  { key: "hairColor", label: "かみの色", swatch: HAIR_COLORS },
  { key: "eyes", label: "め", labels: EYES_LABELS },
  { key: "brows", label: "まゆ", labels: BROWS_LABELS },
  { key: "nose", label: "はな", labels: NOSE_LABELS },
  { key: "mouth", label: "くち", labels: MOUTH_LABELS },
  { key: "cheeks", label: "ほっぺ", labels: CHEEKS_LABELS },
  { key: "glasses", label: "めがね", labels: GLASSES_LABELS },
  { key: "beard", label: "ひげ", labels: BEARD_LABELS },
  { key: "hat", label: "ぼうし", labels: HAT_LABELS },
  { key: "color", label: "すきな色", swatch: COLORS.map((c) => c.c) },
];

export default function AvatarEditor({
  initialAvatar, initialName = "", title, saveLabel = "これで決定", saving, error, onSave, onBack,
}: {
  initialAvatar?: unknown;
  initialName?: string;
  title: string;
  saveLabel?: string;
  saving?: boolean;
  error?: string;
  onSave: (avatar: AvatarConfig, name: string) => void;
  onBack?: () => void;
}) {
  const [a, setA] = useState<AvatarConfig>(() => (initialAvatar ? normalizeAvatar(initialAvatar) : randomAvatar()));
  const [name, setName] = useState(initialName);
  const [tab, setTab] = useState<Tab>(TABS[2]);
  const [pop, setPop] = useState(0);
  const set = (k: keyof AvatarConfig, v: number) => { setA((x) => ({ ...x, [k]: v })); setPop((p) => p + 1); };
  const trimmed = name.trim();

  return (
    <div className="min-h-[100dvh] bg-[#F4F5F9] flex flex-col">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-[#E6E9F0] px-4 h-14 flex items-center gap-2">
        {onBack && (
          <button type="button" onClick={onBack} className="-ml-2 p-2 rounded-full hover:bg-[#F1F3F8]" aria-label="もどる">
            <ArrowLeft className="w-5 h-5 text-[#1E2A55]" />
          </button>
        )}
        <h1 className="text-[16px] font-bold text-[#121933]">{title}</h1>
      </header>

      <div className="flex-1 w-full max-w-5xl mx-auto lg:grid lg:grid-cols-[360px_1fr] lg:gap-8 lg:p-8">
        {/* プレビュー（スマホは上に固定して、選びながら見えるように） */}
        <section className="sticky top-14 z-[6] lg:top-24 lg:self-start bg-[#F4F5F9] lg:bg-transparent">
          <div className="relative flex flex-col items-center pt-3 pb-3 lg:pt-8 lg:pb-7 lg:rounded-[32px] lg:bg-white lg:border lg:border-[#E6E9F0]">
            <div key={pop} className="ec-pop">
              <Avatar avatar={a} size={132} className="lg:hidden shadow-[0_12px_26px_-12px_rgba(30,42,85,.45)]" />
              <Avatar avatar={a} size={184} className="hidden lg:block shadow-[0_14px_30px_-12px_rgba(30,42,85,.45)]" />
            </div>
            <button
              type="button"
              onClick={() => { setA(randomAvatar()); setPop((p) => p + 1); }}
              className="absolute right-4 top-3 lg:right-5 lg:top-5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF1E2] text-[#C25E0D] px-3 py-2 text-[13px] font-bold hover:bg-[#FFE6CC] active:scale-95 transition"
            >
              <Dices className="w-4 h-4" />
              おまかせ
            </button>
            <div className="hidden lg:block w-full px-6 mt-6 space-y-3">
              <NameField name={name} setName={setName} />
              <SaveButton disabled={!trimmed || saving} saving={saving} label={saveLabel} onClick={() => onSave(a, trimmed)} />
              {error && <p className="text-[13px] text-[#C2272D] font-bold">{error}</p>}
            </div>
          </div>
          {/* スマホ：パーツの種類 */}
          <div className="lg:hidden bg-white rounded-t-[28px] pt-3 pb-2 border-b border-[#EEF0F5] shadow-[0_-6px_20px_-12px_rgba(16,24,40,.15)]">
            <TabBar tab={tab} setTab={setTab} />
          </div>
        </section>

        {/* パーツ選び */}
        <section className="bg-white lg:rounded-[32px] lg:border lg:border-[#E6E9F0] pb-44 lg:pb-6 min-h-[50vh]">
          <div className="hidden lg:block pt-4 pb-2 border-b border-[#EEF0F5]">
            <TabBar tab={tab} setTab={setTab} />
          </div>
          <div className="p-4">
            {tab.swatch ? (
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-3">
                {tab.swatch.map((c, i) => {
                  const on = a[tab.key] === i;
                  return (
                    <button
                      key={c + i}
                      type="button"
                      onClick={() => set(tab.key, i)}
                      aria-label={tab.key === "color" ? COLORS[i].name : `${tab.label} ${i + 1}`}
                      aria-pressed={on}
                      className={`aspect-square rounded-full grid place-items-center transition active:scale-90 ${on ? "ring-4 ring-[#1E2A55] ring-offset-2" : "ring-1 ring-black/10 hover:scale-105"}`}
                      style={{ background: c }}
                    >
                      {on && <Check className={`w-5 h-5 ${tab.key === "hairColor" && i === 4 ? "text-[#1E2A55]" : "text-white"} drop-shadow`} />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2.5">
                {Array.from({ length: PART_COUNTS[tab.key] }, (_, i) => {
                  const on = a[tab.key] === i;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => set(tab.key, i)}
                      aria-pressed={on}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl p-2.5 transition active:scale-95 ${
                        on ? "bg-[#E9EDF9] ring-2 ring-[#1E2A55]" : "bg-[#F7F8FB] hover:bg-[#EEF1F8]"
                      }`}
                    >
                      <Avatar avatar={{ ...a, [tab.key]: i }} size={72} zoom={ZOOM.has(tab.key)} />
                      <span className={`text-[12px] font-bold ${on ? "text-[#1E2A55]" : "text-[#5B6472]"}`}>{tab.labels?.[i]}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* スマホ：名前と決定ボタンを下に固定 */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-20 bg-white/95 backdrop-blur border-t border-[#E6E9F0] px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] space-y-2.5">
        <NameField name={name} setName={setName} />
        {error && <p className="text-[13px] text-[#C2272D] font-bold">{error}</p>}
        <SaveButton disabled={!trimmed || saving} saving={saving} label={saveLabel} onClick={() => onSave(a, trimmed)} />
      </div>
    </div>
  );
}

const ZOOM = new Set<keyof AvatarConfig>(["eyes", "brows", "nose", "mouth", "cheeks", "glasses", "beard"]);

function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <div className="flex gap-1.5 overflow-x-auto lg:flex-wrap px-4 pb-1 no-scrollbar">
      {TABS.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => setTab(t)}
          className={`shrink-0 rounded-full px-3.5 py-2 text-[13.5px] font-bold transition ${
            tab.key === t.key ? "bg-[#1E2A55] text-white" : "bg-[#F1F3F8] text-[#4B5468] hover:bg-[#E6E9F2]"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function NameField({ name, setName }: { name: string; setName: (v: string) => void }) {
  return (
    <label className="block">
      <span className="sr-only">名前</span>
      <input
        value={name}
        onChange={(e) => setName(e.target.value.slice(0, 20))}
        placeholder="名前（例：たなか、ゆうき）"
        className={`${input} text-center font-bold`}
        maxLength={20}
        enterKeyHint="done"
      />
    </label>
  );
}

function SaveButton({ disabled, saving, label, onClick }: { disabled?: boolean; saving?: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`${btn.primary} w-full h-[52px] text-[16px]`}>
      {saving ? "保存しています…" : label}
    </button>
  );
}
