import { n as bodyLockStatus, r as bodyLockToggle, s as uniqArray } from "./common.min.js";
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
//#region src/components/layout/menu/menu.js
function menuInit() {
	document.addEventListener("click", function(e) {
		if (bodyLockStatus && e.target.closest("[data-att-menu]")) {
			bodyLockToggle();
			document.documentElement.toggleAttribute("data-att-menu-open");
		}
	});
}
document.querySelector("[data-att-menu]") && window.addEventListener("load", menuInit);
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
//#region src/components/effects/watcher/watcher.js
var ScrollWatcher = class {
	constructor(props) {
		let defaultConfig = { logging: true };
		this.config = Object.assign(defaultConfig, props);
		this.observer;
		!document.documentElement.hasAttribute("data-att-watch") && this.scrollWatcherRun();
	}
	scrollWatcherUpdate() {
		this.scrollWatcherRun();
	}
	scrollWatcherRun() {
		document.documentElement.setAttribute("data-att-watch", "");
		this.scrollWatcherConstructor(document.querySelectorAll("[data-att-watcher]"));
	}
	scrollWatcherConstructor(items) {
		if (items.length) uniqArray(Array.from(items).map(function(item) {
			if (item.dataset.attWatcher === "navigator" && !item.dataset.attWatcherThreshold) {
				let valueOfThreshold;
				if (item.clientHeight > 2) {
					valueOfThreshold = window.innerHeight / 2 / (item.clientHeight - 1);
					if (valueOfThreshold > 1) valueOfThreshold = 1;
				} else valueOfThreshold = 1;
				item.setAttribute("data-att-watcher-threshold", valueOfThreshold.toFixed(2));
			}
			return `${item.dataset.attWatcherRoot ? item.dataset.attWatcherRoot : null}|${item.dataset.attWatcherMargin ? item.dataset.attWatcherMargin : "0px"}|${item.dataset.attWatcherThreshold ? item.dataset.attWatcherThreshold : 0}`;
		})).forEach((uniqParam) => {
			let uniqParamArray = uniqParam.split("|");
			let paramsWatch = {
				root: uniqParamArray[0],
				margin: uniqParamArray[1],
				threshold: uniqParamArray[2]
			};
			let groupItems = Array.from(items).filter(function(item) {
				let watchRoot = item.dataset.attWatcherRoot ? item.dataset.attWatcherRoot : null;
				let watchMargin = item.dataset.attWatcherMargin ? item.dataset.attWatcherMargin : "0px";
				let watchThreshold = item.dataset.attWatcherThreshold ? item.dataset.attWatcherThreshold : 0;
				if (String(watchRoot) === paramsWatch.root && String(watchMargin) === paramsWatch.margin && String(watchThreshold) === paramsWatch.threshold) return item;
			});
			let configWatcher = this.getScrollWatcherConfig(paramsWatch);
			this.scrollWatcherInit(groupItems, configWatcher);
		});
	}
	getScrollWatcherConfig(paramsWatch) {
		let configWatcher = {};
		if (document.querySelector(paramsWatch.root)) configWatcher.root = document.querySelector(paramsWatch.root);
		configWatcher.rootMargin = paramsWatch.margin;
		if (paramsWatch.margin.indexOf("px") < 0 && paramsWatch.margin.indexOf("%") < 0) return;
		if (paramsWatch.threshold === "prx") {
			paramsWatch.threshold = [];
			for (let i = 0; i <= 1; i += .005) paramsWatch.threshold.push(i);
		} else paramsWatch.threshold = paramsWatch.threshold.split(",");
		configWatcher.threshold = paramsWatch.threshold;
		return configWatcher;
	}
	scrollWatcherCreate(configWatcher) {
		this.observer = new IntersectionObserver((entries, observer) => {
			entries.forEach((entry) => {
				this.scrollWatcherCallback(entry, observer);
			});
		}, configWatcher);
	}
	scrollWatcherInit(items, configWatcher) {
		this.scrollWatcherCreate(configWatcher);
		items.forEach((item) => this.observer.observe(item));
	}
	scrollWatcherIntersecting(entry, targetElement) {
		if (entry.isIntersecting) !targetElement.classList.contains("--watcher-view") && targetElement.classList.add("--watcher-view");
		else targetElement.classList.contains("--watcher-view") && targetElement.classList.remove("--watcher-view");
	}
	scrollWatcherOff(targetElement, observer) {
		observer.unobserve(targetElement);
	}
	scrollWatcherCallback(entry, observer) {
		const targetElement = entry.target;
		this.scrollWatcherIntersecting(entry, targetElement);
		targetElement.hasAttribute("data-att-watcher-once") && entry.isIntersecting && this.scrollWatcherOff(targetElement, observer);
		document.dispatchEvent(new CustomEvent("watcherCallback", { detail: { entry } }));
	}
};
document.querySelector("[data-att-watcher]") && window.addEventListener("load", () => new ScrollWatcher({}));
//#endregion
//#region src/components/effects/parallax/parallax.js
var DEFAULTS = { range: 6 };
var active = /* @__PURE__ */ new Set();
var ticking = false;
function update(el) {
	const rect = el.closest("[data-att-parallax-parent]").getBoundingClientRect();
	const vh = window.innerHeight;
	const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
	const range = Number(el.dataset.attParallaxRange) || DEFAULTS.range;
	const sign = el.dataset.attParallaxDirection === "-" ? -1 : 1;
	el.style.transform = `translate3d(0, ${(sign * range * (progress * 2 - 1)).toFixed(3)}%, 0)`;
}
function onScroll() {
	if (ticking) return;
	ticking = true;
	requestAnimationFrame(() => {
		active.forEach(update);
		ticking = false;
	});
}
function initParallax() {
	const images = document.querySelectorAll("[data-att-parallax-parent] [data-att-parallax]");
	if (!images.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const observer = new IntersectionObserver((entries) => {
		entries.forEach((entry) => {
			const el = entry.target.querySelector("[data-att-parallax]");
			if (entry.isIntersecting) {
				active.add(el);
				update(el);
			} else active.delete(el);
		});
	});
	images.forEach((el) => {
		update(el);
		observer.observe(el.closest("[data-att-parallax-parent]"));
	});
	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);
}
initParallax();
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
