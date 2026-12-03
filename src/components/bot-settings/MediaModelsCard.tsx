import { useEffect, useState } from "react";
import { t } from "@/lib/i18n";
import type { LocaleKey } from "@/locales";
import { api, type Bot } from "@/state/store";
import { Select } from "../Select";
import { useFalModels } from "../VideoGenerationSettings";

type MediaKind = "image" | "video" | "music";
type HiggsfieldChoice = "included" | "own";
const KINDS: ReadonlyArray<[MediaKind, LocaleKey]> = [["image", "media.bot.image"], ["video", "media.bot.video"], ["music", "media.bot.music"]];

interface IncludedModel { id: string; provider: "fal" | "higgsfield"; name: string; usd: number }
interface IncludedMedia { ready: boolean; connector: boolean; models: { image: IncludedModel[]; video: IncludedModel[] } }

function useIncludedMedia(): IncludedMedia | null {
  const [included, setIncluded] = useState<IncludedMedia | null>(null);
  useEffect(() => {
    let cancelled = false;
    api<IncludedMedia>("/api/media/included").then((answer) => { if (!cancelled && answer?.models) setIncluded(answer); }, () => {});
    return () => { cancelled = true; };
  }, []);
  return included;
}

const priced = (name: string, usd: number | undefined) => (usd === undefined ? name : `${name} · ${t("media.bot.price", { price: `$${usd < 0.1 ? usd.toFixed(3) : usd.toFixed(2)}` })}`);

function MediaModelRow({ kind, label, value, included, ownHiggsfield, onChange }: {
  kind: MediaKind; label: LocaleKey; value: string; included: IncludedMedia | null; ownHiggsfield: boolean; onChange: (model: string) => void;
}) {
  const list = useFalModels(kind, true);
  const models = list?.models ?? [];
  const routes = kind === "music" || !included?.ready ? [] : included.models[kind];
  const price = (id: string) => routes.find((route) => route.id === id)?.usd;
  const higgsfield = ownHiggsfield ? [] : routes.filter((route) => route.provider === "higgsfield");
  const known = value === "auto" || models.some((model) => model.id === value) || higgsfield.some((route) => route.id === value);
  return (
    <label className="flex flex-col gap-1 text-[13px] text-ink-secondary">
      {t(label)}
      <Select id={`bot-media-${kind}`} className="max-w-full" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="auto">{t("media.bot.auto")}</option>
        {!known && <option value={value}>{value}</option>}
        <optgroup label={t("media.bot.recommended")}>
          {models.filter((model) => model.group === "recommended" && model.id !== "auto").map((model) => <option key={model.id} value={model.id}>{priced(model.name, price(model.id))}</option>)}
        </optgroup>
        {higgsfield.length > 0 && (
          <optgroup label={t("media.bot.higgsfieldIncluded")}>
            {higgsfield.map((route) => <option key={route.id} value={route.id}>{priced(route.name, route.usd)}</option>)}
          </optgroup>
        )}
        {models.some((model) => model.group === "more") && (
          <optgroup label={t("media.bot.more")}>
            {models.filter((model) => model.group === "more").map((model) => <option key={model.id} value={model.id}>{priced(model.name, price(model.id))}</option>)}
          </optgroup>
        )}
      </Select>
    </label>
  );
}

/** The bot's own image, video and music models, and whose Higgsfield it uses; Auto picks one per request. An empty object clears them. */
export function MediaModelsCard({ bot, onChange }: { bot: Bot; onChange: (media: NonNullable<Bot["media"]>) => void }) {
  const media = bot.media ?? {};
  const included = useIncludedMedia();
  const higgsfield: HiggsfieldChoice | "auto" = media.higgsfield ?? "auto";
  const ownHiggsfield = higgsfield === "own" || (higgsfield === "auto" && included?.connector === true);
  const save = (next: NonNullable<Bot["media"]>) => onChange(Object.fromEntries(Object.entries(next).filter(([, model]) => model)) as NonNullable<Bot["media"]>);
  const set = (kind: MediaKind, model: string) => save({ ...media, [kind]: model === "auto" ? undefined : model });
  const setHiggsfield = (choice: string) => {
    const next: NonNullable<Bot["media"]> = { ...media, higgsfield: choice === "included" || choice === "own" ? choice : undefined };
    if (choice === "own") for (const kind of ["image", "video"] as const) if (next[kind]?.startsWith("higgsfield:")) next[kind] = undefined;
    save(next);
  };
  return (
    <div data-bot-media className="rounded-xl bg-card p-4">
      <div className="text-[15px] font-medium text-ink">{t("media.bot.title")}</div>
      <div className="mt-0.5 text-[13px] text-ink-secondary">{t("media.bot.help")}</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {KINDS.map(([kind, label]) => <MediaModelRow key={kind} kind={kind} label={label} value={media[kind] ?? "auto"} included={included} ownHiggsfield={ownHiggsfield} onChange={(model) => set(kind, model)} />)}
      </div>
      {included?.ready && (
        <label className="mt-3 flex flex-col gap-1 text-[13px] text-ink-secondary">
          {t("media.bot.higgsfield")}
          <Select id="bot-media-higgsfield" className="max-w-full sm:max-w-[320px]" value={higgsfield} onChange={(event) => setHiggsfield(event.target.value)}>
            <option value="auto">{t(included.connector ? "media.bot.higgsfieldAutoOwn" : "media.bot.higgsfieldAutoIncluded")}</option>
            <option value="included">{t("media.bot.higgsfieldIncludedChoice")}</option>
            <option value="own">{t("media.bot.higgsfieldOwn")}</option>
          </Select>
        </label>
      )}
    </div>
  );
}
