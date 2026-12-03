import { h, raw, type Html } from "../pages.ts";
import type { MediaSettings } from "../operator-settings.ts";
import { badge, empty, n } from "./pages.ts";

export interface KeyField { name: string; label: string; secret: boolean; placeholder?: string }
export interface KeyStatus { set: boolean; tail: string }

/** The providers' keys and the media providers' sale settings, on one operator page. */
export function mediaPage(input: { fields: KeyField[] | null; status: Record<string, KeyStatus>; media: MediaSettings; ready: Record<string, boolean>;
  usage: Array<{ provider: string; model: string; count: number; credits: number }>;
  votes?: Array<{ provider: string; model: string; up: number; down: number }> }): Html {
  const keys = input.fields === null
    ? h`<p class="muted small" style="margin:0">Sur ce serveur, les clés se règlent dans les variables d'environnement du portail.</p>`
    : h`<form method="post" action="/cles" class="stack" autocomplete="off" data-confirm="Enregistrer ces clés ?" data-detail="Le portail redémarre avec elles ; les champs laissés vides gardent leur clé actuelle." data-action="Enregistrer">
${input.fields.map((field) => {
  const state = input.status[field.name];
  return h`<label class="stack" style="gap:4px"><span><b>${field.label}</b> ${state?.set ? badge("ok", field.secret ? `Enregistrée · …${state.tail}` : "Réglé") : badge("warn", "Absente")}</span>
<input name="${field.name}" type="${field.secret ? "password" : "text"}" spellcheck="false" autocomplete="off" placeholder="${field.placeholder ?? (state?.set ? "Laisser vide pour garder la valeur actuelle" : "")}"></label>`;
})}
<button class="btn primary">Enregistrer les clés</button></form>
<p class="muted small" style="margin:0">Une clé enregistrée n'est jamais réaffichée. Pour en retirer une, tapez un seul tiret « - » dans son champ.</p>`;
  const media = input.media;
  const votes = input.votes?.length ? h`<table><thead><tr><th>Fournisseur</th><th>Modèle</th><th class="num">👍</th><th class="num">👎</th></tr></thead><tbody>
${input.votes.map((row) => h`<tr><td>${row.provider}</td><td class="mono small">${row.model}</td><td class="num">${n(row.up)}</td><td class="num">${n(row.down)}</td></tr>`)}</tbody></table>`
    : empty("Aucun avis pour l'instant.");
  const usage = input.usage.length ? h`<table><thead><tr><th>Fournisseur</th><th>Modèle</th><th class="num">Générations</th><th class="num">Crédits</th></tr></thead><tbody>
${input.usage.map((row) => h`<tr><td>${row.provider}</td><td class="mono small">${row.model}</td><td class="num">${n(row.count)}</td><td class="num">${n(Math.round(row.credits))}</td></tr>`)}</tbody></table>`
    : empty("Aucune génération ce mois-ci.");
  return h`<div class="grid split"><section class="card stack"><h2>Clés des services<small>Saisies ici, gardées dans le portail, jamais affichées</small></h2>${keys}</section>
<aside class="card stack"><h2>Médias inclus<small>Payés avec les crédits des clients</small></h2>
<ul class="list">${[["fal", "fal.ai"], ["higgsfield", "Higgsfield"]].map(([id, label]) => h`<li><span class="grow"><b>${label}</b></span>${input.ready[id!] ? badge("ok", "En service") : badge("warn", "Coupé ou sans clé")}</li>`)}</ul>
<form method="post" action="/medias" class="stack">
<label><input type="checkbox" name="fal" value="1" ${media.providers.fal ? raw("checked") : ""}> fal.ai proposé</label>
<label><input type="checkbox" name="higgsfield" value="1" ${media.providers.higgsfield ? raw("checked") : ""}> Higgsfield proposé</label>
<label class="stack" style="gap:4px"><span>Marge ajoutée au prix du fournisseur (%)</span><input name="margin" type="number" min="0" max="500" step="1" value="${String(media.marginPct)}"></label>
<label class="stack" style="gap:4px"><span>Confirmation demandée au-delà de ($ par génération)</span><input name="confirm" type="number" min="0" max="1000" step="0.1" value="${String(media.confirmUsd)}"></label>
<label class="stack" style="gap:4px"><span>Générations en même temps par client</span><input name="concurrency" type="number" min="1" max="32" step="1" value="${String(media.concurrency)}"></label>
<label class="stack" style="gap:4px"><span>Modèles bloqués (un par ligne, ex. <span class="mono">kling-video/v3.0/4k</span>)</span><textarea name="blocked" rows="4" spellcheck="false">${media.blocked.join("\n")}</textarea></label>
<button class="btn primary">Enregistrer</button></form>
<h2>Ce mois-ci</h2>${usage}
<h2>Avis des clients<small>👍 et 👎 sur les médias choisis par Auto</small></h2>${votes}</aside></div>`;
}
