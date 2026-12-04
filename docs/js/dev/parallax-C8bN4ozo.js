import { a as bodyLockToggle, i as bodyLockStatus, u as uniqArray } from "./common-DrbIjwz5.min.js";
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
//#region src/js/common/lazy-module.js
var observers = /* @__PURE__ */ new Map();
var started = /* @__PURE__ */ new WeakMap();
function getObserver(rootMargin) {
	if (!observers.has(rootMargin)) {
		const pending = /* @__PURE__ */ new WeakMap();
		const io = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				io.unobserve(entry.target);
				const loads = pending.get(entry.target) || [];
				pending.delete(entry.target);
				loads.forEach((load) => load(entry.target));
			}
		}, { rootMargin });
		observers.set(rootMargin, {
			io,
			pending
		});
	}
	return observers.get(rootMargin);
}
function toElements(targets) {
	if (typeof targets === "string") return [...document.querySelectorAll(targets)];
	if (targets instanceof Element) return [targets];
	return [...targets || []];
}
function lazyModule(targets, load, { rootMargin = "500px 0px" } = {}) {
	for (const el of toElements(targets)) {
		const done = started.get(el) || /* @__PURE__ */ new Set();
		if (done.has(load)) continue;
		done.add(load);
		started.set(el, done);
		if (!("IntersectionObserver" in window)) {
			load(el);
			continue;
		}
		const { io, pending } = getObserver(el.dataset.lazyMargin || rootMargin);
		pending.set(el, [...pending.get(el) || [], load]);
		io.observe(el);
	}
}
//#endregion
//#region src/js/common/bg-video.js
function start(video) {
	const sources = [...video.querySelectorAll("source")];
	const pick = sources.find((source) => !source.media || window.matchMedia(source.media).matches);
	if (!pick) return;
	const src = pick.src;
	sources.forEach((source) => source.remove());
	video.preload = "auto";
	video.src = src;
	const playing = video.play();
	if (playing) playing.catch(() => {});
}
function bgVideo(targets, { rootMargin = "300px 0px" } = {}) {
	lazyModule(targets, start, { rootMargin });
}
//#endregion
//#region src/components/layout/footer/footer.js
bgVideo(".footer__video video");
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
function update(list) {
	const vh = window.innerHeight;
	const values = list.map((el) => {
		const rect = el.closest("[data-att-parallax-parent]").getBoundingClientRect();
		const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
		const range = Number(el.dataset.attParallaxRange) || DEFAULTS.range;
		return `translate3d(0, ${((el.dataset.attParallaxDirection === "-" ? -1 : 1) * range * (progress * 2 - 1)).toFixed(3)}%, 0)`;
	});
	list.forEach((el, i) => {
		el.style.transform = values[i];
	});
}
function onScroll() {
	if (ticking) return;
	ticking = true;
	requestAnimationFrame(() => {
		update([...active]);
		ticking = false;
	});
}
function initParallax() {
	const images = document.querySelectorAll("[data-att-parallax-parent] [data-att-parallax]");
	if (!images.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const observer = new IntersectionObserver((entries) => {
		const entering = [];
		entries.forEach((entry) => {
			const el = entry.target.querySelector("[data-att-parallax]");
			if (entry.isIntersecting) {
				active.add(el);
				entering.push(el);
			} else active.delete(el);
		});
		if (entering.length) update(entering);
	}, { rootMargin: "20% 0px" });
	images.forEach((el) => observer.observe(el.closest("[data-att-parallax-parent]")));
	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll);
}
initParallax();
//#endregion
export { lazyModule as n, bgVideo as t };
