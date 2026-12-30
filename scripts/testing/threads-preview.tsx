import { createRoot } from "react-dom/client";
import App from "../../src/App";
import { setAnalyticsEnabled, setEmailGateDone } from "../../src/lib/analytics";
import { ADVANCED_MODE_KEY, setAdvancedMode } from "../../src/lib/interface-mode";
import { languageChoice, setLanguageChoice } from "../../src/lib/language-preference";
import { markSimpleModePromptSeen } from "../../src/lib/simple-mode-prompt";
import { CLOUD_OFFER_NOTICE, STAR_NOTICE } from "../../src/lib/notices";
import { applySkin, applySkinChoice, readSkinChoice } from "../../src/lib/skins";
import "../../src/styles.css";

// This entry point is served only by the disposable verification launcher.
// The voice-latency harness opts in with ?odbVoiceProbe=1; the recorder in
// src/lib/voice-latency-probe stays inert without this sink.
if (new URLSearchParams(location.search).has("odbVoiceProbe")) {
  (window as typeof window & { __odbVoiceProbe?: unknown[] }).__odbVoiceProbe = [];
}
setAnalyticsEnabled(false);
// Tests use English accessibility names from the first render, including after a reload.
if (languageChoice() === null) setLanguageChoice("en");
// Every launch is a new browser, so it opens in Simple mode as a new install does, unless a test chose a mode first.
// ?onboarding=1 plays a brand-new install.
if (localStorage.getItem(ADVANCED_MODE_KEY) == null) setAdvancedMode(false);
if (!new URLSearchParams(location.search).has("onboarding")) setEmailGateDone("skipped");
// Every launch is a new browser, so the once-per-browser Simple mode popup shows only with ?simpleModePrompt=1.
if (!new URLSearchParams(location.search).has("simpleModePrompt")) markSimpleModePromptSeen();
// The once-per-desktop Delio plans popup. ?cloudOffer=1 plays this computer's page in the desktop app for someone signed
// out of Delio (the popup due); ?cloudOffer=seen the same page with it closed before. The offer stands in for the portal's.
const cloudOffer = new URLSearchParams(location.search).get("cloudOffer");
if (cloudOffer !== "1") localStorage.setItem(CLOUD_OFFER_NOTICE, "1");
else localStorage.removeItem(CLOUD_OFFER_NOTICE);
if (cloudOffer) {
  sessionStorage.removeItem("odb.launch.notice");
  localStorage.setItem(STAR_NOTICE, "1");
  installDesktopStandIn(cloudOffer === "seen" ? [CLOUD_OFFER_NOTICE] : []);
}
applySkinChoice(readSkinChoice());
// For a test's screenshots in each theme: a bundled page (ODB_PREVIEW_BUNDLE) serves no source module to import.
Object.assign(window, { __odbApplySkin: applySkin });
createRoot(document.getElementById("root")!).render(<App />);

function installDesktopStandIn(seen: string[]) {
  const credit = (usd: number) => ({ cpus: 1, memoryMb: 1024, diskGb: 10, maxDiskGb: 10, computers: 1, computerHours: 10, voiceCharacters: 1, claudeCreditUsdPerMonth: usd, claudeCreditFirstMonthOnly: true as const });
  const offer = { plans: [{ tier: "starter", label: "Starter", amount: 1500, allowances: credit(3) }, { tier: "pro", label: "Pro", amount: 4900, allowances: credit(5) },
    { tier: "max", label: "Max", amount: 9900, allowances: credit(10) }, { tier: "team", label: "Team", amount: 4000 }], recommended: "pro", refundDays: 14 };
  const account = { status: "signed-out" as const };
  Object.assign(window, { odb: {
    remoteClient: { active: false, state: async () => ({ active: false }) },
    cloudAccount: { state: async () => account, onState: () => () => {}, offer: async () => offer },
    desktopNotices: { state: async () => ({ seen, cloud: true }), seen: async () => {} },
  } });
}
