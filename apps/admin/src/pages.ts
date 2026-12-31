import type { Invitation, Member, Role, SsoConfig, Workspace } from "./store.ts";
import type { DeviceRow } from "./devices.ts";
import type { HostingState } from "./hosting.ts";
import { PLANS, TRIAL_DAYS, type Catalog, type Cycle, type Order, type PlanId, type Subscription } from "./plans.ts";
import type { LedgerRow } from "./wallet.ts";

export type Html = { readonly html: string };
export const raw = (html: string): Html => ({ html });

export function esc(value: unknown): string {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

/** Tagged template: interpolated values are escaped unless they are already Html. */
export function h(strings: TemplateStringsArray, ...values: unknown[]): Html {
  let out = strings[0]!;
  values.forEach((value, index) => {
    const parts = Array.isArray(value) ? value : [value];
    out += parts.map((part) => part && typeof part === "object" && "html" in part ? (part as Html).html : part === false || part == null ? "" : esc(part)).join("");
    out += strings[index + 1]!;
  });
  return raw(out);
}

const STYLE = `
:root{--canvas:#0f0f10;--surface:#1a1a1c;--hairline:#383838;--ink:#f5f5f5;--ink-2:#f5f5f5a8;--accent:#1084fe;--accent-text:#7fc0ff;--danger:#ff5667;--success:#38d591;color-scheme:dark}
@media (prefers-color-scheme:light){:root{--canvas:#f7f7f8;--surface:#fff;--hairline:#e2e2e5;--ink:#141416;--ink-2:#14141699;--accent:#1084fe;--accent-text:#0a64c8;--danger:#d92d3f;--success:#178a5a;color-scheme:light}}
*{box-sizing:border-box}body{margin:0;background:var(--canvas);color:var(--ink);font:15px/1.5 "Geist",-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif}
header{display:flex;align-items:center;gap:10px;padding:14px 20px;border-bottom:1px solid var(--hairline)}header img{width:32px;height:32px}header b{font-weight:600}
header nav{margin-left:auto;display:flex;gap:12px;align-items:center;font-size:13px;color:var(--ink-2)}@media (max-width:560px){header nav>span{display:none}}
main{max-width:760px;margin:0 auto;padding:28px 16px 64px}main.wide{max-width:1140px}h1{font-size:22px;margin:0 0 6px}h2{font-size:15px;margin:28px 0 10px}
p.muted,.muted{color:var(--ink-2);font-size:13px}a{color:var(--accent-text)}
.card{background:var(--surface);border:1px solid var(--hairline);border-radius:12px;padding:16px;margin:12px 0}
.row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--hairline)}.row:last-child{border-bottom:0}.grow{flex:1;min-width:0;overflow-wrap:anywhere}
form.inline{display:inline-flex;gap:6px;align-items:center;margin:0}
label{display:block;font-size:13px;color:var(--ink-2);margin:10px 0 4px}
input,select{font:inherit;color:var(--ink);background:var(--canvas);border:1px solid var(--hairline);border-radius:8px;padding:8px 10px;width:100%}
form.inline input,form.inline select{width:auto}
button,a.button{text-decoration:none;display:inline-block;font:inherit;font-size:14px;border:1px solid var(--hairline);background:var(--surface);color:var(--ink);border-radius:8px;padding:7px 12px;cursor:pointer}
button.primary,a.button.primary{background:var(--accent);border-color:var(--accent);color:#fff}button.danger{color:var(--danger)}
.notice{border-left:3px solid var(--accent);padding:8px 12px;background:var(--surface);border-radius:6px;margin:12px 0}.notice.error{border-color:var(--danger)}
code{font-family:"Geist Mono",ui-monospace,Menlo,monospace;font-size:13px;overflow-wrap:anywhere}
.mascot{display:block;width:88px;height:88px;margin:8px auto 16px}.center{text-align:center}.narrow{max-width:400px;margin:0 auto}
textarea{font:inherit;color:var(--ink);background:var(--canvas);border:1px solid var(--hairline);border-radius:8px;padding:8px 10px;width:100%;min-height:90px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}.stats div{background:var(--surface);border:1px solid var(--hairline);border-radius:12px;padding:12px}
.stats span{display:block;font-size:12px;color:var(--ink-2)}.stats b{font-size:20px}.stats small{display:block;font-size:12px;color:var(--ink-2)}
.meter{height:10px;border-radius:99px;background:var(--hairline);overflow:hidden;margin:8px 0}.meter i{display:block;height:100%;background:var(--accent);border-radius:99px}
.levels{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.levels>div{border:1px solid var(--hairline);border-radius:12px;padding:12px;background:var(--surface)}.levels>div.on{border-color:var(--accent)}
.steps{counter-reset:step;list-style:none;padding:0;margin:0}.steps li{counter-increment:step;display:flex;gap:10px;align-items:flex-start;margin:8px 0}.steps li::before{content:counter(step);flex:none;width:24px;height:24px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:13px;font-weight:600}
.actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}details{margin:12px 0}summary{cursor:pointer;font-weight:600}
footer.help{max-width:720px;margin:0 auto;padding:8px 20px 32px;font-size:13px;color:var(--ink-2);text-align:center}footer.help a{color:var(--accent-text)}
`;

/** A submitted form's button says the request is on its way, so a payment page that takes seconds to open never looks dead. */
const PENDING_SCRIPT = `document.addEventListener("submit",function(e){var b=e.submitter||e.target.querySelector("button");if(!b)return;setTimeout(function(){b.disabled=true;b.dataset.label=b.textContent;b.textContent="Patientez…"},0)});
window.addEventListener("pageshow",function(){document.querySelectorAll("button[data-label]").forEach(function(b){b.disabled=false;b.textContent=b.dataset.label;delete b.dataset.label})});`;

/** Where customers write for help; the sign-in emails name it too. */
export const SUPPORT_EMAIL = "support@deliobot.fun";

/** `brand`: "Deliobot" for customers, "Deliobot Admin" on the operators' console. */
/** `nonce`: the page's script nonce, for the one script that shows a form is on its way. */
export function page(input: { title: string; body: Html; email?: string | null; wide?: boolean; script?: string; mascot?: "idle" | "happy" | "sad" | "curious"; brand?: string; nonce?: string; billingRefresh?: { workspace: string; paymentVersion: number } }): string {
  const brand = input.brand ?? "Deliobot";
  const mascot = input.mascot ? h`<img class="mascot" src="/assets/delio-${input.mascot}.webp" alt="">` : raw("");
  return `<!doctype html>${h`<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${input.title} · ${brand}</title><link rel="icon" href="/assets/delio-idle.webp"><style>${raw(STYLE)}</style>${input.billingRefresh && input.nonce ? h`<script nonce="${input.nonce}" src="/assets/billing-refresh.js" defer data-workspace="${input.billingRefresh.workspace}" data-payment-version="${input.billingRefresh.paymentVersion}"></script>` : ""}</head><body>
<header><img src="/assets/delio-idle.webp" alt=""><b>${brand}</b><nav>${input.email ? h`<span>${input.email}</span>
<form class="inline" method="post" action="/logout"><button>Se déconnecter</button></form>` : ""}</nav></header>
<main class="${input.wide ? "wide" : ""}">${mascot}${input.body}</main>
<footer class="help">Besoin d'aide ? <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></footer>${input.nonce ? h`<script nonce="${input.nonce}">${raw(PENDING_SCRIPT + (input.script ?? ""))}</script>` : ""}</body></html>`.html}`;
}

export const notice = (text: string | null | undefined, kind: "info" | "error" = "info") => text ? h`<div class="notice ${kind}">${text}</div>` : raw("");

/** The plan a visitor picked on the site before signing in, shown back to them on the way to paying. */
export interface ChosenOffer { name: string; price: string }

const offerNote = (offer: ChosenOffer) => h`<div class="card row" style="margin:16px 0 0;padding:12px 16px"><div class="grow"><span class="muted" style="font-size:12px">Votre choix</span><br><b>${offer.name}</b></div><b>${offer.price}</b></div>`;

export function loginPage(next: string, error?: string, offer?: ChosenOffer, signup = false): Html {
  return h`<div class="narrow"><h1 class="center">${offer ? "Créez votre compte ou connectez-vous" : signup ? "Créer votre compte" : "Connexion ou inscription"}</h1>
<p class="muted center">${signup ? "Un code par e-mail, pas de mot de passe. Vous avez déjà un compte ? Le même code vous connecte." : "Pas de mot de passe : nous vous envoyons un code par e-mail. Nouveau ? Votre compte est créé avec ce premier code."}</p>
${offer ? offerNote(offer) : ""}${notice(error, "error")}<form method="post" action="/login" class="card"><input type="hidden" name="next" value="${next}">
<label for="email">Adresse e-mail</label><input id="email" name="email" type="email" autocomplete="email" required autofocus>
<p><button class="primary" style="width:100%">${offer ? "Recevoir mon code et continuer" : signup ? "Créer mon compte" : "Recevoir mon code"}</button></p></form>
<p class="muted center" style="font-size:12px">Les comptes d'entreprise passent par la connexion unique (SSO).</p></div>`;
}

/** A customer names a workspace; it is created on the server once its plan is paid. */
/** Without `domain` the workspace is an account for the desktop app, and the slug is only its short name. */
export function signupPage(input: { domain?: string; plan: string; cycle: string; name?: string; slug?: string; error?: string }): Html {
  return h`<div class="narrow"><h1 class="center">Créer votre espace</h1>
<p class="muted center">${input.domain ? "Vos bots et votre équipe y vivent. Vous choisissez ensuite un forfait, puis l'espace est prêt en quelques minutes." : "Votre forfait, vos crédits et votre équipe. Vous choisissez ensuite un forfait, puis vous y connectez l'application Deliobot."}</p>
${notice(input.error, "error")}<form method="post" action="/signup" class="card">
<input type="hidden" name="plan" value="${input.plan}"><input type="hidden" name="cycle" value="${input.cycle}">
<label for="name">Nom</label><input id="name" name="name" required maxlength="80" placeholder="Acme" value="${input.name ?? ""}" autofocus>
<label for="slug">${input.domain ? "Adresse" : "Identifiant"}</label><div class="row" style="gap:6px"><input id="slug" name="slug" required pattern="[a-z][a-z0-9-]{1,30}" maxlength="31" placeholder="acme" value="${input.slug ?? ""}" style="flex:1">
${input.domain ? h`<span class="muted">.${input.domain}</span>` : ""}</div>
<p class="muted" style="font-size:12px">Lettres minuscules, chiffres et tirets. Il ne pourra plus être changé.</p>
<p><button class="primary" style="width:100%">Continuer vers le paiement</button></p></form></div>`;
}

export function codePage(email: string, next: string, error?: string, offer?: ChosenOffer): Html {
  return h`<div class="narrow"><h1 class="center">Vérifiez vos e-mails</h1><p class="muted center">Nous avons envoyé un code à 8 chiffres à <b>${email}</b>. Il expire dans 10 minutes.</p>
${offer ? offerNote(offer) : ""}${notice(error, "error")}<form method="post" action="/login/verify" class="card"><input type="hidden" name="email" value="${email}"><input type="hidden" name="next" value="${next}">
<label for="code">Code</label><input id="code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{8,9}" required autofocus>
<p><button class="primary" style="width:100%">${offer ? "Valider et passer au paiement" : "Valider"}</button></p></form><p class="center muted"><a href="/login?next=${encodeURIComponent(next)}">Utiliser une autre adresse</a></p></div>`;
}

export function homePage(input: { workspaces: Array<Workspace & { role: Role }>; operator: boolean; all: Workspace[]; signup?: boolean; message?: string; error?: string;
  ambassador?: { level: string; availableUsd: number } | null }): Html {
  const mine = input.workspaces.length === 0
    ? h`<p class="muted">Vous n'êtes encore dans aucun espace. ${input.signup ? h`<a href="/signup">Créez-en un</a>, ou demandez` : "Demandez"} une invitation à un administrateur.</p>`
    : input.workspaces.map((workspace) => h`<div class="row"><div class="grow"><b>${workspace.name}</b><div class="muted">${workspace.slug} · ${workspace.role === "admin" ? "administrateur" : "membre"}</div></div>
<a href="${workspace.tenantUrl}">Ouvrir</a>${workspace.role === "admin" ? h` <a href="/people?workspace=${workspace.slug}">Membres</a> <a href="/sso?workspace=${workspace.slug}">SSO</a> <a href="/billing?workspace=${workspace.slug}">Facturation</a>` : ""}</div>`);
  const operator = input.operator ? h`<h2>Tous les espaces</h2><div class="card">${input.all.length === 0 ? h`<p class="muted">Aucun pour l'instant.</p>`
    : input.all.map((workspace) => h`<div class="row"><div class="grow"><b>${workspace.slug}</b><div class="muted">${workspace.tenantUrl}</div></div><a href="/people?workspace=${workspace.slug}">Membres</a> <a href="/billing?workspace=${workspace.slug}">Facturation</a></div>`)}</div>
<h2>Nouvel espace</h2><form method="post" action="/workspaces" class="card">
<label for="slug">Identifiant</label><input id="slug" name="slug" pattern="[a-z][a-z0-9-]{1,30}" required placeholder="acme">
<label for="name">Nom</label><input id="name" name="name" required maxlength="80" placeholder="Acme">
<label for="tenant">Adresse de l'espace</label><input id="tenant" name="tenantUrl" type="url" required placeholder="https://acme.deliobot.com">
<label for="owner">E-mail du premier administrateur</label><input id="owner" name="ownerEmail" type="email" required>
<p><button class="primary">Créer l'espace</button></p></form>` : raw("");
  const ambassador = input.ambassador ? h`<div class="card row"><div class="grow"><b>Espace ambassadeur</b><div class="muted">Niveau ${input.ambassador.level} · ${input.ambassador.availableUsd.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $ disponibles</div></div>
<a class="button primary" href="/ambassadeur">Ouvrir mon espace</a></div>` : "";
  return h`<h1>Vos espaces</h1>${notice(input.message)}${notice(input.error, "error")}${ambassador}<div class="card">${mine}</div>
${input.signup && input.workspaces.length ? h`<p><a href="/signup">Créer un autre espace</a></p>` : ""}${operator}`;
}

export function peoplePage(input: { workspace: Workspace; members: Member[]; invitations: Invitation[]; self: string; inviteLink?: string; message?: string; error?: string;
  audit: Array<{ actor: string | null; action: string; target: string | null; at: number }>; seats?: number | null; showCaps?: boolean }): Html {
  const slug = input.workspace.slug;
  const roleSelect = (role: Role) => h`<select name="role" aria-label="Rôle"><option value="member"${role === "member" ? raw(" selected") : ""}>Membre</option><option value="admin"${role === "admin" ? raw(" selected") : ""}>Administrateur</option></select>`;
  return h`<h1>${input.workspace.name}</h1><p class="muted">Les personnes qui peuvent se connecter à <a href="${input.workspace.tenantUrl}">${input.workspace.tenantUrl}</a>.
Retirer quelqu'un ou changer son rôle s'applique à ses sessions ouvertes en moins de 15 secondes.</p>
${notice(input.message)}${notice(input.error, "error")}
${input.inviteLink ? h`<div class="notice">Lien d'invitation (aussi envoyé par e-mail) : <code>${input.inviteLink}</code></div>` : ""}
<h2>Membres</h2>${input.seats != null ? h`<p class="muted">${input.seats} places payées sur cette offre Équipe : chaque personne compte pour une place, ajoutez-en pour inviter davantage.</p>` : ""}<div class="card">${input.members.map((member) => h`<div class="row"><div class="grow">${member.email}${member.accountId === input.self ? h` <span class="muted">(vous)</span>` : ""}</div>
<form class="inline" method="post" action="/people/role"><input type="hidden" name="workspace" value="${slug}"><input type="hidden" name="account" value="${member.accountId}">${roleSelect(member.role)}<button>Enregistrer</button></form>
${input.showCaps ? h`<form class="inline" method="post" action="/people/credit-cap"><input type="hidden" name="workspace" value="${slug}"><input type="hidden" name="account" value="${member.accountId}"><input name="cap" inputmode="numeric" value="${member.creditCap}" aria-label="Plafond de crédits par mois" style="width:90px" title="Plafond de crédits par mois (0 = sans plafond)"><button>Plafond</button></form>` : ""}
<form class="inline" method="post" action="/people/remove"><input type="hidden" name="workspace" value="${slug}"><input type="hidden" name="account" value="${member.accountId}"><button class="danger">Retirer</button></form></div>`)}</div>
<h2>Inviter</h2><form method="post" action="/people/invite" class="card"><input type="hidden" name="workspace" value="${slug}">
<label for="invite-email">E-mail</label><input id="invite-email" name="email" type="email" required><label for="invite-role">Rôle</label>${roleSelect("member")}
<p><button class="primary">Envoyer l'invitation</button></p></form>
${input.invitations.length ? h`<h2>Invitations en attente</h2><div class="card">${input.invitations.map((invitation) => h`<div class="row"><div class="grow">${invitation.email}<div class="muted">${invitation.role === "admin" ? "administrateur" : "membre"} · expire le ${new Date(invitation.expiresAt).toISOString().slice(0, 10)}</div></div>
<form class="inline" method="post" action="/people/cancel"><input type="hidden" name="workspace" value="${slug}"><input type="hidden" name="invitation" value="${invitation.id}"><button>Annuler</button></form></div>`)}</div>` : ""}
<h2>Activité récente</h2><div class="card">${input.audit.length === 0 ? h`<p class="muted">Rien pour l'instant.</p>` : input.audit.map((entry) => h`<div class="row"><div class="grow"><code>${entry.action}</code> <span class="muted">${entry.target ?? ""}</span></div><span class="muted">${entry.actor ?? "système"} · ${new Date(entry.at).toISOString().replace("T", " ").slice(0, 16)}</span></div>`)}</div>`;
}

export function invitePage(input: { invitation: Invitation; workspace: Workspace; token: string; email: string | null }): Html {
  const matches = input.email === input.invitation.email;
  return h`<div class="narrow center"><h1>Rejoindre ${input.workspace.name}</h1><p class="muted">Invitation pour <b>${input.invitation.email}</b> en tant que ${input.invitation.role === "admin" ? "administrateur" : "membre"}.</p>
${!input.email ? h`<p><a href="/login?next=${encodeURIComponent(`/invite?token=${input.token}`)}">Connectez-vous en tant que ${input.invitation.email} pour accepter</a></p>`
    : matches ? h`<form method="post" action="/invite/accept"><input type="hidden" name="token" value="${input.token}"><button class="primary">Accepter l'invitation</button></form>`
    : h`${notice(`Vous êtes connecté en tant que ${input.email}. Déconnectez-vous, puis connectez-vous en tant que ${input.invitation.email} pour accepter.`, "error")}`}</div>`;
}

export function ssoPage(input: { workspace: Workspace; sso: SsoConfig | null; redirectUri: string; message?: string; error?: string }): Html {
  const sso = input.sso;
  return h`<h1>Connexion unique · ${input.workspace.name}</h1><p class="muted">Connectez un fournisseur OpenID Connect (Google Workspace, Microsoft Entra ID, Okta, Auth0…).
Les personnes dont l'e-mail vérifié se termine par le domaine ci-dessous se connectent par lui au lieu des codes par e-mail.</p>
${notice(input.message)}${notice(input.error, "error")}
<div class="card"><label>URI de redirection à déclarer chez votre fournisseur</label><code>${input.redirectUri}</code></div>
<form method="post" action="/sso" class="card"><input type="hidden" name="workspace" value="${input.workspace.slug}">
<label for="issuer">URL de l'émetteur</label><input id="issuer" name="issuer" type="url" required value="${sso?.issuer ?? ""}" placeholder="https://accounts.google.com">
<label for="client">Identifiant client</label><input id="client" name="clientId" required value="${sso?.clientId ?? ""}">
<label for="secret">Secret client</label><input id="secret" name="clientSecret" type="password" ${sso ? "" : raw("required")} placeholder="${sso ? "Inchangé" : ""}" autocomplete="off">
<label for="domain">Domaine e-mail</label><input id="domain" name="domain" required value="${sso?.domain ?? ""}" placeholder="acme.com">
<label><input type="checkbox" name="autoJoin" value="1" style="width:auto"${sso?.autoJoin ? raw(" checked") : ""}> Ajouter les personnes de ce domaine comme membres à leur première connexion</label>
<p><button class="primary">Enregistrer</button></p></form>
${sso && !sso.verified ? h`<div class="card"><b>Dernière étape : prouver que ${sso.domain} vous appartient</b>
<p class="muted">Ajoutez cet enregistrement DNS chez l'hébergeur de votre domaine, puis cliquez sur « Vérifier ». Tant que ce n'est pas fait, personne ne se connecte par ce fournisseur.</p>
<label>Type</label><code>TXT</code><label>Nom</label><code>_deliobot.${sso.domain}</code><label>Valeur</label><code>deliobot-verify=${sso.verifyToken ?? ""}</code>
<form method="post" action="/sso/verify"><input type="hidden" name="workspace" value="${input.workspace.slug}"><p><button class="primary">Vérifier</button></p></form></div>`
  : sso ? h`<div class="notice">Domaine ${sso.domain} vérifié : la connexion unique est active.</div>` : ""}
${sso ? h`<form method="post" action="/sso/remove"><input type="hidden" name="workspace" value="${input.workspace.slug}"><button class="danger">Désactiver la connexion unique</button></form>` : ""}`;
}

export function slackPage(workspace: Workspace): Html {
  return h`<h1>Slack · ${workspace.name}</h1><p class="muted">Slack se connecte depuis l'espace lui-même : ouvrez <a href="${workspace.tenantUrl}">${workspace.tenantUrl}</a> et ajoutez Slack à un bot depuis ses réglages.</p>`;
}

export function messagePage(title: string, text: string, link?: { href: string; label: string }): Html {
  return h`<div class="narrow center"><h1>${title}</h1><p class="muted">${text}</p>${link ? h`<p><a href="${link.href}">${link.label}</a></p>` : ""}</div>`;
}

/** Where a customer types a promo code: credits land at once, a percentage shows the plans at their new price. */
export function promoPage(input: { code?: string; error?: string; message?: string;
  offers?: Array<{ id: string; name: string; usd: number; usdYear: number | null; percent: number }> }): Html {
  const price = (usd: number, percent: number) => `${(Math.max(0.01, Math.round(usd * (100 - percent)) / 100)).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} $`;
  const offers = input.offers?.length ? h`<div class="card">${input.offers.map((offer) => h`<div class="row"><div class="grow"><b>${offer.name}</b><br>
<span class="muted"><s>${offer.usd} $</s> ${price(offer.usd, offer.percent)} par mois${offer.usdYear !== null ? h` · <s>${offer.usdYear} $</s> ${price(offer.usdYear, offer.percent)} par an` : ""}</span></div>
<a class="button primary" href="/pay?plan=${offer.id}&cycle=month&code=${input.code ?? ""}">Mensuel</a>${offer.usdYear !== null ? h` <a class="button" href="/pay?plan=${offer.id}&cycle=year&code=${input.code ?? ""}">Annuel</a>` : ""}</div>`)}</div>` : "";
  return h`<div class="narrow"><h1 class="center">Code promo</h1><p class="muted center">Entrez votre code : des crédits sont ajoutés tout de suite, une réduction s'applique au forfait que vous choisissez.</p>
${notice(input.error, "error")}${notice(input.message)}${offers}<form method="post" action="/code" class="card">
<label for="code">Votre code</label><input id="code" name="code" value="${input.code ?? ""}" autocomplete="off" autocapitalize="characters" maxlength="32" required ${input.offers?.length ? "" : raw("autofocus")}>
<p><button class="primary" style="width:100%">Utiliser ce code</button></p></form></div>`;
}

/** A workspace link opened while signed in with another address: say so, and offer to switch address and come back. */
export function otherAccountPage(email: string, next: string): Html {
  return h`<div class="narrow center"><h1>Cet espace appartient à une autre adresse</h1>
<p class="muted">Vous êtes connecté en tant que <b>${email}</b>. Connectez-vous avec l'adresse utilisée dans l'application Deliobot pour continuer.</p>
<form method="post" action="/logout"><input type="hidden" name="next" value="${next}"><button class="primary" style="width:100%">Utiliser une autre adresse</button></form>
<p><a href="/">Rester avec ${email}</a></p></div>`;
}

const credits = (value: number) => value.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

function hostingCard(workspace: Workspace, hosting: { state: HostingState; error: string | null; retry: boolean }): Html {
  const line: Record<HostingState, string> = {
    waiting: "Choisissez un forfait ci-dessous : l'espace est créé dès qu'il est payé.",
    creating: "En cours de création. Cela prend quelques minutes ; vous recevrez un e-mail quand il sera prêt.",
    ready: "Prêt.",
    failed: "La création n'a pas encore abouti. Elle est relancée automatiquement, et l'équipe Deliobot est prévenue si l'échec persiste.",
    suspended: "En pause car son forfait est terminé. Renouvelez-le ci-dessous : vos bots et vos données sont conservés.",
  };
  return h`<h2>Espace</h2><div class="card" data-hosting="${hosting.state}"><div class="row"><div class="grow"><b>${workspace.tenantUrl}</b><div class="muted">${line[hosting.state]}</div>
${hosting.error ? h`<div class="muted" style="font-size:12px">${hosting.error}</div>` : ""}</div>
${hosting.state === "ready" ? h`<a class="button primary" href="${workspace.tenantUrl}">Ouvrir</a>` : ""}
${hosting.retry ? h`<form class="inline" method="post" action="/billing/hosting/retry"><input type="hidden" name="workspace" value="${workspace.slug}"><button>Réessayer maintenant</button></form>` : ""}</div></div>`;
}

/** A dollar price as the site shows it, with the francs a payer is charged in small type beneath. */
function price(usd: number, francs: number, per: string): Html {
  const dollars = `${usd.toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(usd) ? 0 : 2, maximumFractionDigits: 2 })} $`;
  return h`<div><span style="font-size:24px;font-weight:600">${dollars}</span> <span class="muted">${per}</span></div>
<div class="muted" style="font-size:12px">≈ ${francs.toLocaleString("fr-FR")} FCFA</div>`;
}

export function billingPage(input: { workspace: Workspace; operator: boolean; balance: number; usedThisMonth: number; hasToken: boolean; ledger: LedgerRow[];
  gatewayUrl: string; devices: DeviceRow[]; subscription: Subscription; orders: Order[]; payments: boolean; currency: string; trialAvailable: boolean;
  catalog: Catalog; chosen?: PlanId; cycle?: Cycle; hosting?: { state: HostingState; error: string | null; retry: boolean } | null; token?: string; message?: string; error?: string }): Html {
  const slug = input.workspace.slug;
  const sub = input.subscription;
  const cycle = input.cycle ?? "month";
  const francs = input.currency === "XOF" || input.currency === "XAF";
  const money = (amount: string) => `${Number(amount).toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ${francs ? "FCFA" : input.currency}`;
  const day = (at: number) => new Date(at).toISOString().slice(0, 10);
  const status = sub.status === "none" ? "Pas encore de forfait"
    : sub.status === "trialing" ? `Essai jusqu'au ${day(sub.periodEnd)}`
    : sub.status === "active" ? `${PLANS[sub.plan].name} · ${sub.cycle === "year" ? "annuel" : "mensuel"} · jusqu'au ${day(sub.periodEnd)}`
    : sub.status === "grace" ? `${PLANS[sub.plan].name} terminé le ${day(sub.periodEnd)} : renouvelez avant le ${day(sub.periodEnd + 7 * 24 * 60 * 60_000)}`
    : `${PLANS[sub.plan].name} terminé le ${day(sub.periodEnd)}`;
  const disabled = input.payments ? "" : raw(" disabled");
  const hidden = (fields: Record<string, string>) => Object.entries(fields).map(([name, value]) => h`<input type="hidden" name="${name}" value="${value}">`);
  const cycleLink = (value: Cycle, label: string) => value === cycle
    ? h`<b style="padding:6px 12px;border-radius:999px;background:rgba(127,127,127,.18)">${label}</b>`
    : h`<a href="/billing?workspace=${slug}&cycle=${value}${input.chosen ? `&plan=${input.chosen}` : ""}" style="padding:6px 12px">${label}</a>`;
  const planCard = (plan: Catalog["plans"][number]) => {
    const yearly = cycle === "year" && plan.usdYear !== null && plan.francsYear !== null;
    const current = sub.plan === plan.id && sub.cycle === cycle && (sub.status === "active" || sub.status === "grace");
    const highlight = input.chosen === plan.id || (!input.chosen && plan.id === input.catalog.recommended);
    return h`<form method="post" action="/billing/checkout" target="_blank" rel="noopener" class="card" style="margin:0${highlight ? ";outline:2px solid #0a84ff" : ""}">
${hidden({ workspace: slug, kind: "plan", plan: plan.id, cycle })}
<div class="row"><b class="grow">${plan.name}</b>${plan.id === input.catalog.recommended ? h`<span class="muted" style="font-size:12px">Le plus choisi</span>` : ""}${plan.perSeat ? h`<span class="muted" style="font-size:12px">pour 2 personnes</span>` : ""}</div>
${yearly ? price(plan.usdYear!, plan.francsYear!, "/an") : price(plan.usd, plan.francs, "/mois")}
${yearly ? h`<div class="muted" style="font-size:12px">Un mois offert · ${(plan.usdYear! / 12).toFixed(2).replace(".", ",")} $ par mois</div>` : ""}
${plan.perSeat ? h`<div class="muted" style="font-size:12px">Personne ajoutée : ${plan.perSeat.usd} $/mois (${plan.perSeat.francs.toLocaleString("fr-FR")} FCFA) ou ${plan.perSeat.usdYear} $/an, +1 000 crédits</div>` : ""}
<ul class="muted" style="padding-left:18px;margin:10px 0">${plan.gateway
      ? h`<li>${plan.credits.toLocaleString("fr-FR")} crédits IA par mois</li><li>${plan.computerHours} heures d'ordinateur cloud par mois</li><li>${plan.computers === 1 ? "1 ordinateur cloud" : `${plan.computers} ordinateurs cloud en même temps`}</li>${plan.perSeat ? h`<li>Rôles et plafond de crédits par membre</li>` : ""}`
      : h`<li>Vos propres clés IA (OpenRouter, fal.ai)</li><li>Votre propre clé d'ordinateur cloud (Boat)</li><li>Toutes les fonctionnalités de Deliobot</li>`}</ul>
<p><button class="primary"${disabled}>${current ? "Renouveler" : "Choisir"}</button></p></form>`;
  };
  const trial = input.catalog.plans.find((plan) => plan.id === "trial")!;
  const sold = input.catalog.plans.filter((plan) => plan.id !== "trial");
  return h`<h1>Facturation · ${input.workspace.name}</h1><p class="muted">Les crédits Deliobot paient l'IA que cet espace utilise avec les clés de Deliobot : texte, images, vidéo et musique.</p>
${notice(input.message)}${notice(input.error, "error")}
<div class="card"><div class="row"><div class="grow"><div class="muted">Solde</div><div style="font-size:28px;font-weight:600">${credits(input.balance)} crédits</div></div>
<div class="grow"><div class="muted">Utilisés ce mois-ci</div><div style="font-size:20px">${credits(input.usedThisMonth)} crédits</div></div></div></div>
${input.operator ? h`<h2>Ajouter des crédits</h2><form method="post" action="/billing/credit" class="card"><input type="hidden" name="workspace" value="${slug}">
<label for="credits">Crédits (un nombre négatif en retire)</label><input id="credits" name="credits" inputmode="decimal" required placeholder="2000">
<label for="note">Note</label><input id="note" name="note" maxlength="200" placeholder="Crédits Pro du mois">
<p><button class="primary">Ajouter</button></p></form>
<h2>Jeton de l'espace</h2><div class="card"><p class="muted">Le serveur de l'espace utilise ce jeton pour joindre la passerelle IA de Deliobot à <code>${input.gatewayUrl}</code>. En créer un nouveau révoque l'ancien.</p>
${input.token ? h`<div class="notice">Copiez-le maintenant, il n'est affiché qu'une fois : <code>${input.token}</code></div>` : input.hasToken ? h`<p>Un jeton est actif.</p>` : h`<p>Pas encore de jeton.</p>`}
<form method="post" action="/billing/token"><input type="hidden" name="workspace" value="${slug}"><button>${input.hasToken ? "Créer un nouveau jeton" : "Créer un jeton"}</button></form></div>` : ""}
${input.hosting ? hostingCard(input.workspace, input.hosting) : ""}
<h2>Forfait</h2><div class="card"><b>${status}</b>${!input.payments ? h`<p class="muted">Les paiements ne sont pas encore activés.</p>` : ""}</div>
${input.trialAvailable && sub.status === "none" ? h`<form method="post" action="/billing/checkout" target="_blank" rel="noopener" class="card">${hidden({ workspace: slug, kind: "plan", plan: "trial" })}
<div class="row"><div class="grow"><b>Essayez Deliobot pendant ${TRIAL_DAYS} jours</b><div class="muted">${trial.credits} crédits IA · ${trial.computerHours} heures d'ordinateur cloud</div></div>
<div style="text-align:right">${price(trial.usd, trial.francs, `pour ${TRIAL_DAYS} jours`)}</div></div>
<p><button class="primary"${disabled}>Commencer l'essai</button></p></form>` : ""}
<div class="row" style="margin:8px 0 12px">${cycleLink("month", "Mensuel")}${cycleLink("year", "Annuel · 1 mois offert")}</div>
<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px">${sold.map(planCard)}</div>
${sub.plan === "team" && sub.status === "active" ? h`<h2>Personne ajoutée</h2><div class="card"><div style="display:flex;flex-wrap:wrap;gap:8px">${(["month", "year"] as const).map((seatCycle) => {
  const seat = input.catalog.plans.find((plan) => plan.id === "team")!.perSeat!;
  return h`<form class="inline" method="post" action="/billing/checkout" target="_blank" rel="noopener">${hidden({ workspace: slug, kind: "seat", cycle: seatCycle })}
<button${disabled} style="text-align:left;line-height:1.35">1 personne · ${seatCycle === "year" ? `${seat.usdYear} $/an` : `${seat.usd} $/mois`}<br><small class="muted">≈ ${(seatCycle === "year" ? seat.francsYear : seat.francs).toLocaleString("fr-FR")} FCFA · +1 000 crédits/mois</small></button></form>`;
})}</div><p class="muted">La personne est ajoutée tout de suite avec ses crédits au prorata, et quitte l'espace à la fin de la période payée.</p></div>` : ""}
<h2>Recharger des crédits</h2><div class="card"><div style="display:flex;flex-wrap:wrap;gap:8px">${input.catalog.topups.map((pack) => h`<form class="inline" method="post" action="/billing/checkout" target="_blank" rel="noopener">
${hidden({ workspace: slug, kind: "topup", topup: pack.id })}<button${disabled} style="text-align:left;line-height:1.35">${pack.credits.toLocaleString("fr-FR")} crédits · ${pack.usd} $<br><small class="muted">≈ ${pack.francs.toLocaleString("fr-FR")} FCFA</small></button></form>`)}</div>
<p class="muted">Payé par Mobile Money ou carte via SasPay, en francs CFA. Les crédits des recharges restent jusqu'à leur utilisation.</p></div>
${input.orders.length ? h`<h2>Paiements</h2><div class="card">${input.orders.map((order) => h`<div class="row"><div class="grow">${order.kind === "plan" && order.plan ? `${PLANS[order.plan].name}${order.plan === "trial" ? "" : order.cycle === "year" ? " · annuel" : " · mensuel"}` : order.kind === "seat" ? "Équipe · personne ajoutée" : "Recharge"} · ${order.credits.toLocaleString("fr-FR")} crédits</div>
<span class="muted">${money(order.amount)}</span><code>${order.status === "paid" ? "payé" : order.status === "failed" ? "échoué" : "en attente"}</code><span class="muted">${day(order.createdAt)}</span></div>`)}</div>` : ""}
<h2>Applications connectées</h2><div class="card">${input.devices.length === 0 ? h`<p class="muted">Aucune application n'est connectée. Dans l'application : Réglages → Clés API → Compte Deliobot.</p>`
  : input.devices.map((device) => h`<div class="row"><div class="grow">${device.label}<div class="muted">connectée le ${new Date(device.createdAt).toISOString().slice(0, 10)}${device.lastUsedAt ? ` · utilisée le ${new Date(device.lastUsedAt).toISOString().slice(0, 10)}` : ""}</div></div>
<form class="inline" method="post" action="/billing/device"><input type="hidden" name="workspace" value="${slug}"><input type="hidden" name="device" value="${device.id}"><button class="danger">Déconnecter</button></form></div>`)}</div>
<h2>Historique</h2><div class="card">${input.ledger.length === 0 ? h`<p class="muted">Rien pour l'instant.</p>` : input.ledger.map((row) => h`<div class="row"><div class="grow"><code>${({ grant: "forfait", topup: "recharge", usage: "usage", refund: "remboursement", adjust: "ajustement" } as Record<string, string>)[row.kind] ?? row.kind}</code> <span class="muted">${row.model ?? row.note ?? ""}</span></div>
<span style="color:${row.delta < 0 ? "var(--ink-2)" : "var(--success)"}">${row.delta > 0 ? "+" : ""}${credits(row.delta / 1_000_000)}</span>
<span class="muted">${new Date(row.at).toISOString().replace("T", " ").slice(0, 16)}</span></div>`)}</div>`;
}

/** `email`: who is signed in, with a way to switch address and come back to this same code. */
/** Every app connected to the workspaces this person administers, each with a button that signs it out. */
export function devicesPage(input: { rows: Array<{ id: string; workspace: string; workspaceName: string; label: string; createdAt: number; lastUsedAt: number | null }>; message?: string }): Html {
  const day = (at: number | null) => at ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(at)) : "jamais";
  return h`<h1>Mes appareils</h1><p class="muted">Les applications Deliobot connectées à vos comptes. Si vous n'en reconnaissez pas une, déconnectez-la : elle ne pourra plus utiliser vos crédits.</p>
${notice(input.message)}<div class="card">${input.rows.length ? input.rows.map((row) => h`<div class="row"><div class="grow"><b>${row.label}</b><div class="muted">${row.workspaceName} · connectée le ${day(row.createdAt)} · dernier usage : ${day(row.lastUsedAt)}</div></div>
<form class="inline" method="post" action="/appareils/deconnecter"><input type="hidden" name="workspace" value="${row.workspace}"><input type="hidden" name="device" value="${row.id}"><button class="danger">Déconnecter</button></form></div>`)
  : h`<p class="muted">Aucune application connectée.</p>`}</div>`;
}

const longDay = (at: number) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(at));

/** Where a payment comes back to: what became of it, and the way back into the app. */
/** The computer a browser runs on, from its user agent, to offer the right download. */
export type VisitorDevice = "windows" | "linux" | "mac" | "phone" | "other";

export function visitorDevice(userAgent: string | undefined): VisitorDevice {
  const agent = userAgent ?? "";
  if (/Android|iPhone|iPad|Mobile/i.test(agent)) return "phone";
  if (/Windows/i.test(agent)) return "windows";
  if (/Macintosh|Mac OS X/i.test(agent)) return "mac";
  if (/Linux|X11/i.test(agent)) return "linux";
  return "other";
}

const DOWNLOAD = "https://deliobot.fun/download";

function getTheApp(device: VisitorDevice): Html {
  const primary = device === "linux"
    ? h`<a class="button primary" href="${DOWNLOAD}/Deliobot.deb">Télécharger pour Linux (.deb)</a> <a class="button" href="${DOWNLOAD}/Deliobot.AppImage">AppImage</a>`
    : h`<a class="button primary" href="${DOWNLOAD}/Deliobot-Setup.exe">Télécharger pour Windows</a> <a class="button" href="https://deliobot.fun/#telecharger">Autres systèmes</a>`;
  const lead = device === "phone" ? "Deliobot s'installe sur un ordinateur Windows ou Linux. Ouvrez deliobot.fun sur votre ordinateur pour le télécharger."
    : device === "mac" ? "La version macOS arrive bientôt. Vous pouvez dès maintenant l'installer sur un ordinateur Windows ou Linux."
    : "Installez l'application, puis connectez-vous avec la même adresse e-mail : votre forfait est déjà dedans.";
  return h`<div class="card" style="text-align:left;margin-top:20px"><b>Pas encore l'application ?</b><p class="muted" style="margin:6px 0 12px">${lead}</p>
${device === "phone" ? "" : h`<p style="margin:0 0 12px">${primary}</p>`}<ol class="steps"><li><span>Installez Deliobot sur votre ordinateur.</span></li><li><span>Ouvrez-le et entrez votre adresse e-mail, puis le code reçu.</span></li><li><span>C'est prêt : vos bots utilisent votre forfait.</span></li></ol></div>`;
}

export const OPEN_APP_SCRIPT = `setTimeout(function(){location.href="opendeliobot://cloud"},400);`;

export function openAppPage(device: VisitorDevice): Html {
  return h`<div class="narrow center"><h1>Ouverture de Deliobot…</h1>
<p class="muted">Votre navigateur vous demande d'ouvrir l'application : acceptez, et vous y êtes.</p>
<p><a class="button primary" href="opendeliobot://cloud">Ouvrir Deliobot</a></p>
${getTheApp(device)}
<p class="muted" style="margin-top:18px"><a href="/">Gérer mon compte</a></p></div>`;
}

export function paymentReturnPage(status: string, device: VisitorDevice = "other"): Html {
  const [title, text] = status === "paid" ? ["Paiement reçu ✅", "Votre forfait ou vos crédits sont actifs."]
    : status === "failed" ? ["Paiement non abouti", "Le paiement a échoué ou a été annulé. Aucun montant n'a été pris. Vous pouvez réessayer depuis votre abonnement."]
    : ["Paiement en cours de confirmation", "Mobile Money confirme parfois après quelques minutes. Vous pouvez fermer cette page : votre forfait s'active dès la confirmation."];
  return h`<div class="narrow center"><h1>${title}</h1><p class="muted">${text}</p>
${status === "failed" ? h`<p><a class="button primary" href="/abonnement">Réessayer</a></p>` : h`${getTheApp(device)}
<p class="muted" style="margin-top:18px">Vous avez déjà l'application ? <a href="opendeliobot://cloud">Ouvrir Deliobot</a> · <a href="/abonnement">Mon abonnement</a></p>`}</div>`;
}

/** A customer's plan on the web, for anyone without the app at hand: what runs, until when, renewing, payments and apps. */
export function subscriptionPage(input: { plan: string | null; status: string; periodEnd: number; credits: number; plans: Array<{ id: string; name: string; usd: number; francs: number }>;
  orders: Array<{ what: string; usd: number; status: string; at: number }>; devices: number }): Html {
  const running = input.status === "active" || input.status === "trialing" || input.status === "grace";
  return h`<h1>Mon abonnement</h1>
<div class="stats"><div><span>Forfait</span><b>${input.plan ?? "Aucun"}</b><small>${running ? `${input.status === "grace" ? "terminé, renouvelez avant le" : "jusqu'au"} ${longDay(input.status === "grace" ? input.periodEnd + 7 * 24 * 60 * 60_000 : input.periodEnd)}` : "aucun forfait en cours"}</small></div>
<div><span>Crédits</span><b>${Math.round(input.credits).toLocaleString("fr-FR")}</b><small>disponibles</small></div>
<div><span>Appareils connectés</span><b>${input.devices}</b><small><a href="/appareils">Gérer</a></small></div></div>
<h2>${running ? "Renouveler ou changer de forfait" : "Choisir un forfait"}</h2><div class="card">${input.plans.map((plan) => h`<div class="row"><div class="grow"><b>${plan.name}</b><div class="muted">${plan.usd} $ par mois · ≈ ${plan.francs.toLocaleString("fr-FR")} FCFA</div></div>
<a class="button primary" href="/pay?plan=${plan.id}&cycle=month">Mensuel</a> <a class="button" href="/pay?plan=${plan.id}&cycle=year">Annuel</a></div>`)}</div>
${running ? h`<p class="muted">Un autre forfait choisi maintenant commence à la fin de celui en cours, sauf une montée vers un forfait mensuel plus cher, qui commence tout de suite.</p>` : ""}
<p><a class="button" href="/pay?topup=small">Recharger des crédits</a> <a class="button" href="/code">J'ai un code promo</a></p>
<h2>Mes paiements</h2><div class="card">${input.orders.length ? input.orders.map((order) => h`<div class="row"><span class="grow">${longDay(order.at)} · ${order.what}</span><b>${order.usd > 0 ? `${order.usd} $` : "offert"}</b><span class="muted">${order.status === "paid" ? "payé" : order.status === "pending" ? "en attente" : order.status === "refunded" ? "remboursé" : "non abouti"}</span></div>`)
  : h`<p class="muted">Aucun paiement pour l'instant.</p>`}</div>`;
}

/** The code is always typed from the app's own screen: a link that carries one could come from someone else's app. */
export function devicePage(input: { email: string; error?: string }): Html {
  return h`<div class="narrow"><h1 class="center">Connecter une application</h1>
<p class="muted center">Tapez le code affiché <b>dans votre application Deliobot</b>, sur votre ordinateur. Si quelqu'un vous a envoyé ce lien ou un code, ne continuez pas : cette application pourrait utiliser vos crédits.</p>
${notice(input.error, "error")}<form method="post" action="/device" class="card">
<label for="code">Code</label><input id="code" name="code" required autocomplete="off" autofocus placeholder="BCDF-GHJK" style="font-size:20px;letter-spacing:.12em;text-transform:uppercase">
<p class="muted">L'application utilisera le forfait et les crédits de votre compte <b>${input.email}</b>.</p>
<p style="display:flex;gap:8px"><button class="primary" name="decision" value="allow" style="flex:1">Connecter</button><button name="decision" value="deny">Refuser</button></p></form>
<p class="center muted"><a href="/appareils">Voir et déconnecter mes appareils</a></p>
<form method="post" action="/logout" class="center muted"><input type="hidden" name="next" value="/device">
Connecté en tant que <b>${input.email}</b>. Pas vous ? <button>Utiliser une autre adresse</button></form></div>`;
}
