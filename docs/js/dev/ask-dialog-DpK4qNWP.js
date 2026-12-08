const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ask-form-C2Y1OuHB.min.js","./send-CRCDUwoW.min.js"])))=>i.map(i=>d[i]);
import { o as bodyUnlock, r as bodyLock, t as __vitePreload } from "./common-DrbIjwz5.min.js";
//#region src/components/custom/ask-form/ask-dialog.js
var TRIGGER = "a[href$=\"#ask\"], [data-ask-open]";
var loading = null;
var load = () => loading ||= __vitePreload(() => import("./ask-form-C2Y1OuHB.min.js").then((n) => n.t), __vite__mapDeps([0,1]), import.meta.url);
function initAskDialog(dialog) {
	if (dialog.dataset.askDialogInit === "true") return;
	dialog.dataset.askDialogInit = "true";
	let opener = null;
	const prefetch = (e) => {
		if (e.target.closest?.(TRIGGER)) load().catch(() => {});
	};
	document.addEventListener("pointerover", prefetch, { passive: true });
	document.addEventListener("touchstart", prefetch, { passive: true });
	document.addEventListener("focusin", prefetch);
	document.addEventListener("click", async (e) => {
		const trigger = e.target.closest?.(TRIGGER);
		if (!trigger || dialog.contains(trigger)) return;
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
		e.preventDefault();
		opener = trigger;
		try {
			const { initAskForm } = await load();
			initAskForm(dialog, { service: trigger.dataset.askService || dialog.dataset.service });
		} catch {
			window.location.href = trigger.getAttribute("href") || "contact.html#ask";
			return;
		}
		dialog.showModal();
		bodyLock(0);
	});
	dialog.addEventListener("click", (e) => {
		if (e.target.closest("[data-ask-close]") || e.target === dialog) dialog.close();
	});
	dialog.addEventListener("close", () => {
		bodyUnlock(0);
		opener?.focus();
	});
}
document.querySelectorAll("[data-att-ask-dialog]").forEach(initAskDialog);
//#endregion
