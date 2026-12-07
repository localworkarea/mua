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
