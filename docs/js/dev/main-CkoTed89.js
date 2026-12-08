//#region \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
//#endregion
//#region src/components/layout/header/plugins/scroll/scroll.js
function headerScroll() {
	const header = document.querySelector("[data-att-header-scroll]");
	const startPoint = header.dataset.attHeaderScroll ? header.dataset.attHeaderScroll : 1;
	let timer;
	document.addEventListener("scroll", function(e) {
		const scrollTop = window.scrollY;
		clearTimeout(timer);
		if (scrollTop >= startPoint) !header.classList.contains("--h-scroll") && header.classList.add("--h-scroll");
		else header.classList.contains("--h-scroll") && header.classList.remove("--h-scroll");
	});
}
document.querySelector("[data-att-header-scroll]") && window.addEventListener("load", headerScroll);
//#endregion
//#region src/components/effects/btn-clone/btn-clone.js
function cloneLabel(btn) {
	if (btn.querySelector(".btn__labels")) return;
	const label = document.createElement("span");
	label.className = "btn__label";
	label.append(...btn.childNodes);
	const clone = label.cloneNode(true);
	clone.classList.add("btn__label--clone");
	clone.setAttribute("aria-hidden", "true");
	const stack = document.createElement("span");
	stack.className = "btn__labels";
	stack.append(label, clone);
	btn.append(stack);
}
document.querySelectorAll("[data-att-btn-clone]").forEach(cloneLabel);
//#endregion
//#region src/components/custom/consent/consent.js
var KEY = "mua-consent";
var VERSION = 1;
var KEEP_DAYS = 183;
var GA_ID = /^G-[A-Z0-9]+$/;
var clean = (url) => {
	try {
		const u = new URL(url);
		return u.origin + u.pathname;
	} catch {
		return "";
	}
};
function readChoice() {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY));
		return saved && saved.v === VERSION && Date.now() - saved.at < KEEP_DAYS * 864e5 && typeof saved.analytics === "boolean" ? saved.analytics : null;
	} catch {
		return null;
	}
}
function saveChoice(analytics) {
	try {
		localStorage.setItem(KEY, JSON.stringify({
			v: VERSION,
			analytics,
			at: Date.now()
		}));
	} catch {}
}
var tagAdded = false;
function startAnalytics(id) {
	window[`ga-disable-${id}`] = false;
	if (tagAdded) {
		window.gtag("consent", "update", { analytics_storage: "granted" });
		return;
	}
	tagAdded = true;
	window.dataLayer = window.dataLayer || [];
	window.gtag = function gtag() {
		window.dataLayer.push(arguments);
	};
	window.gtag("consent", "default", {
		analytics_storage: "granted",
		ad_storage: "denied",
		ad_user_data: "denied",
		ad_personalization: "denied"
	});
	window.gtag("js", /* @__PURE__ */ new Date());
	window.gtag("config", id, {
		page_location: clean(location.href),
		page_referrer: document.referrer ? clean(document.referrer) : "",
		allow_google_signals: false,
		allow_ad_personalization_signals: false,
		cookie_expires: KEEP_DAYS * 86400,
		cookie_update: false
	});
	const script = document.createElement("script");
	script.async = true;
	script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
	document.head.append(script);
}
function stopAnalytics(id) {
	window[`ga-disable-${id}`] = true;
	window.gtag?.("consent", "update", { analytics_storage: "denied" });
	const parts = location.hostname.split(".");
	const domains = [""];
	for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
	document.cookie.split(";").forEach((pair) => {
		const name = pair.split("=")[0].trim();
		if (!/^_ga(_|$)/.test(name)) return;
		domains.forEach((domain) => {
			document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
		});
	});
}
function initConsent(banner) {
	const id = (banner.dataset.gaId || "").trim();
	if (!GA_ID.test(id)) return;
	const state = banner.querySelector("[data-consent-state]");
	let opener = null;
	const show = (withState) => {
		const choice = readChoice();
		state.hidden = !(withState && choice !== null);
		state.textContent = choice ? "Your current choice: analytics on." : "Your current choice: analytics off.";
		banner.hidden = false;
		if (withState) banner.querySelector("[data-consent]")?.focus();
	};
	const hide = () => {
		banner.hidden = true;
		opener?.focus();
		opener = null;
	};
	banner.addEventListener("click", (e) => {
		const button = e.target.closest("[data-consent]");
		if (!button) return;
		const analytics = button.dataset.consent === "accept";
		saveChoice(analytics);
		if (analytics) startAnalytics(id);
		else stopAnalytics(id);
		hide();
	});
	document.querySelectorAll("[data-consent-open]").forEach((link) => {
		link.hidden = false;
		link.addEventListener("click", (e) => {
			e.preventDefault();
			opener = link;
			show(true);
		});
	});
	document.addEventListener("mua:sent", (e) => {
		if (!tagAdded || window[`ga-disable-${id}`]) return;
		window.gtag("event", "generate_lead", { form_type: e.detail?.form === "booking" ? "booking" : "question" });
	});
	const choice = readChoice();
	if (choice) startAnalytics(id);
	else if (choice === null) show(false);
}
document.querySelectorAll("[data-att-consent]").forEach(initConsent);
//#endregion
