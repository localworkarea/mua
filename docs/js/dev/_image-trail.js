//#region src/components/effects/image-trail/_image-trail.js
var EASE_SHOW = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
var EASE_HIDE = "cubic-bezier(0.215, 0.61, 0.355, 1)";
var DEFAULTS = {
	images: [],
	size: 190,
	aspect: 1.1,
	threshold: 80,
	show: .4,
	lifetime: .4,
	exitScale: .2,
	lerp: .1,
	ignore: "a, button, .btn",
	touch: false,
	enter: .3,
	exit: .7,
	burst: 3,
	burstSpread: 60,
	burstStagger: .07
};
var mix = (a, b, n) => (1 - n) * a + n * b;
function mountImageTrail(root, options = {}) {
	const touchMode = Boolean(options.touch);
	const cfg = {
		...DEFAULTS,
		...options,
		...touchMode && typeof options.touch === "object" ? options.touch : {}
	};
	if (!cfg.images.length || root.dataset.imageTrail) return;
	root.dataset.imageTrail = touchMode ? "touch" : "mouse";
	const layer = document.createElement("div");
	layer.className = touchMode ? "image-trail image-trail--page" : "image-trail";
	layer.setAttribute("aria-hidden", "true");
	layer.style.setProperty("--trail-size", typeof cfg.size === "number" ? `${cfg.size}px` : cfg.size);
	layer.style.setProperty("--trail-aspect", cfg.aspect);
	const items = cfg.images.map((src) => {
		const el = document.createElement("div");
		el.className = "image-trail__item";
		const img = document.createElement("div");
		img.className = "image-trail__img";
		img.style.backgroundImage = `url("${src}")`;
		el.append(img);
		layer.append(el);
		return {
			el,
			anim: null
		};
	});
	(touchMode ? document.body : root).append(layer);
	const mouse = {
		x: 0,
		y: 0
	};
	const cache = {
		x: 0,
		y: 0
	};
	const last = {
		x: 0,
		y: 0
	};
	let index = -1;
	let zIndex = 1;
	let raf = 0;
	let inside = false;
	let ignored = false;
	let touchPoint = null;
	const local = (x, y) => {
		const rect = layer.getBoundingClientRect();
		return {
			x: x - rect.left,
			y: y - rect.top
		};
	};
	const kick = () => {
		if (!raf) raf = requestAnimationFrame(tick);
	};
	const spawn = (from, to, delay = 0) => {
		index = (index + 1) % items.length;
		const item = items[index];
		const w = item.el.offsetWidth;
		const h = item.el.offsetHeight;
		const fit = (x) => touchMode ? Math.min(Math.max(x, w / 2), layer.clientWidth - w / 2) : x;
		const a = `translate(${fit(from.x) - w / 2}px, ${from.y - h / 2}px)`;
		const b = `translate(${fit(to.x) - w / 2}px, ${to.y - h / 2}px)`;
		const total = cfg.show + cfg.lifetime;
		item.anim?.cancel();
		item.el.style.zIndex = ++zIndex;
		item.anim = item.el.animate([
			{
				opacity: 1,
				transform: `${a} scale(1)`,
				easing: EASE_SHOW
			},
			{
				opacity: 1,
				transform: `${b} scale(1)`,
				offset: cfg.show / total,
				easing: EASE_HIDE
			},
			{
				opacity: 0,
				transform: `${b} scale(${cfg.exitScale})`
			}
		], {
			duration: total * 1e3,
			delay: delay * 1e3
		});
		item.anim.onfinish = () => {
			item.anim = null;
			if (items.every((i) => !i.anim)) zIndex = 1;
		};
	};
	const inZone = () => {
		const rect = root.getBoundingClientRect();
		const vh = window.innerHeight;
		return rect.top < vh * (1 - cfg.enter) && rect.bottom > vh * (1 - cfg.exit);
	};
	const menuOpen = () => document.documentElement.hasAttribute("data-att-menu-open");
	const touchBlocked = () => !inZone() || menuOpen() || Boolean(document.elementFromPoint(touchPoint.x, touchPoint.y)?.closest(cfg.ignore));
	function tick() {
		raf = 0;
		if (touchPoint) Object.assign(mouse, local(touchPoint.x, touchPoint.y));
		cache.x = mix(cache.x, mouse.x, cfg.lerp);
		cache.y = mix(cache.y, mouse.y, cfg.lerp);
		if (Math.hypot(mouse.x - last.x, mouse.y - last.y) > cfg.threshold) {
			if (!(touchPoint ? touchBlocked() : ignored)) spawn(cache, mouse);
			last.x = mouse.x;
			last.y = mouse.y;
		}
		const settled = Math.abs(cache.x - mouse.x) < .5 && Math.abs(cache.y - mouse.y) < .5;
		if (inside || !settled) kick();
	}
	if (!touchMode) {
		root.addEventListener("pointerenter", (event) => {
			if (event.pointerType !== "mouse") return;
			const p = local(event.clientX, event.clientY);
			Object.assign(mouse, p);
			Object.assign(cache, p);
			Object.assign(last, p);
			inside = true;
			kick();
		});
		root.addEventListener("pointermove", (event) => {
			if (event.pointerType !== "mouse") return;
			Object.assign(mouse, local(event.clientX, event.clientY));
			ignored = Boolean(event.target.closest?.(cfg.ignore));
			if (ignored) Object.assign(last, mouse);
			kick();
		});
		root.addEventListener("pointerleave", () => {
			inside = false;
			ignored = false;
		});
		return;
	}
	const burst = (p) => {
		for (let i = 0; i < cfg.burst; i++) {
			const angle = Math.random() * Math.PI * 2;
			const reach = cfg.burstSpread * (.4 + Math.random() * .6);
			spawn(p, {
				x: p.x + Math.cos(angle) * reach,
				y: p.y + Math.sin(angle) * reach
			}, i * cfg.burstStagger);
		}
	};
	let near = false;
	new IntersectionObserver(([entry]) => {
		near = entry.isIntersecting;
		if (!near) touchPoint = null;
	}).observe(root);
	window.addEventListener("touchstart", (event) => {
		const t = event.touches[0];
		if (!t || !near) return;
		touchPoint = {
			x: t.clientX,
			y: t.clientY
		};
		const p = local(t.clientX, t.clientY);
		Object.assign(mouse, p);
		Object.assign(cache, p);
		Object.assign(last, p);
		if (!touchBlocked()) burst(p);
		kick();
	}, { passive: true });
	window.addEventListener("touchmove", (event) => {
		const t = event.touches[0];
		if (!t || !near) return;
		if (!touchPoint) {
			const p = local(t.clientX, t.clientY);
			Object.assign(mouse, p);
			Object.assign(cache, p);
			Object.assign(last, p);
		}
		touchPoint = {
			x: t.clientX,
			y: t.clientY
		};
		kick();
	}, { passive: true });
	window.addEventListener("scroll", () => near && touchPoint && kick(), { passive: true });
}
//#endregion
export { mountImageTrail };
