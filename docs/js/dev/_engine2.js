//#region src/components/custom/photogrid/_engine.js
var clamp = (v, min, max) => Math.min(max, Math.max(min, v));
var REVEAL_MARGIN = "0px 0px -6% 0px";
var LOAD_TIMEOUT = 2500;
var SUBSTEP = 1 / 240;
var PARALLAX_BAND = 200;
function resolveSettings(config) {
	const width = window.innerWidth;
	const bp = [...config.breakpoints || []].sort((a, b) => a.maxWidth - b.maxWidth).find((b) => width <= b.maxWidth);
	const { breakpoints, maxWidth, rootMargin, ...settings } = {
		...config,
		...bp || {}
	};
	return settings;
}
function mountPhotogrid(root, config) {
	if (root.__photogrid) return root.__photogrid;
	const list = root.querySelector("[data-photogrid-list]");
	if (!list || !list.children.length) return null;
	const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	let s = resolveSettings(config);
	const isStill = () => reduceMotion.matches || s.animateFrom === "none";
	const tiles = [...list.children].map((li) => {
		const img = li.querySelector("img");
		const w = +img?.getAttribute("width") || img?.naturalWidth || 1;
		const h = +img?.getAttribute("height") || img?.naturalHeight || 1;
		return {
			li,
			img,
			media: li.querySelector("[data-photogrid-media]"),
			aspect: h / w,
			x: 0,
			y: 0,
			w: 0,
			h: 0,
			ox: 0,
			oy: 0,
			os: 0,
			vx: 0,
			vy: 0,
			vs: 0,
			opacity: 1,
			blur: 0,
			state: "shown",
			start: 0
		};
	});
	let listWidth = 0;
	function layout() {
		s = resolveSettings(config);
		listWidth = list.clientWidth;
		const gap = Math.max(0, +s.gap || 0);
		const fixed = Number(s.columns);
		const count = fixed > 0 ? Math.round(fixed) : Math.max(1, Math.floor((listWidth + gap) / (Math.max(40, +s.columnWidth || 200) + gap)));
		const colW = (listWidth - gap * (count - 1)) / count;
		const heights = new Array(count).fill(0);
		for (const t of tiles) {
			let c = 0;
			for (let i = 1; i < count; i++) if (heights[i] < heights[c] - .5) c = i;
			t.w = colW;
			t.h = Math.max(1, colW * t.aspect);
			t.x = c * (colW + gap);
			t.y = heights[c];
			heights[c] += t.h + gap;
			t.li.style.width = `${t.w}px`;
			t.li.style.height = `${t.h}px`;
			apply(t);
		}
		list.style.height = `${Math.max(0, Math.max(...heights) - gap)}px`;
		parallaxDirty = true;
		wake();
	}
	function apply(t) {
		const scale = 1 + t.os;
		t.li.style.transform = `translate3d(${(t.x + t.ox).toFixed(2)}px, ${(t.y + t.oy).toFixed(2)}px, 0)` + (Math.abs(t.os) > 1e-4 ? ` scale(${scale.toFixed(4)})` : "");
		t.li.style.opacity = t.opacity >= 1 ? "" : t.opacity.toFixed(3);
		t.li.style.filter = t.blur > .05 ? `blur(${t.blur.toFixed(2)}px)` : "";
	}
	const queue = [];
	function enqueue(t) {
		if (t.state !== "waiting") return;
		t.state = "queued";
		queue.push(t);
		wake();
	}
	function whenLoaded(t) {
		const img = t.img;
		if (!img || img.complete && img.naturalWidth) return enqueue(t);
		const done = () => enqueue(t);
		img.addEventListener("load", done, { once: true });
		img.addEventListener("error", done, { once: true });
		setTimeout(done, LOAD_TIMEOUT);
	}
	const revealObserver = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			revealObserver.unobserve(entry.target);
			const t = tiles.find((tile) => tile.li === entry.target);
			if (t && t.state === "hidden") {
				t.state = "waiting";
				whenLoaded(t);
			}
		}
	}, { rootMargin: REVEAL_MARGIN });
	function startQueued(now) {
		if (!queue.length) return;
		queue.sort((a, b) => a.y - b.y || a.x - b.x);
		const stagger = Math.max(0, +s.stagger || 0) * 1e3;
		queue.forEach((t, rank) => {
			const distance = 60 + Math.min(t.h, 280) * .35;
			t.ox = s.animateFrom === "left" ? -distance : s.animateFrom === "right" ? distance : 0;
			t.oy = s.animateFrom === "top" ? -distance : s.animateFrom === "left" || s.animateFrom === "right" ? 0 : distance;
			t.os = -.04;
			t.vx = t.vy = t.vs = 0;
			t.start = now + rank * stagger;
			t.last = 0;
			t.state = "animating";
		});
		queue.length = 0;
	}
	function stepReveal(t, now) {
		if (now < t.start) return true;
		const duration = Math.max(.05, +s.duration || .6);
		const omega = 2 * Math.PI / duration;
		const zeta = clamp(1 - clamp(+s.bounce || 0, 0, .9), .1, 1);
		const dt = Math.min(1 / 30, t.last ? (now - t.last) / 1e3 : 1 / 60);
		t.last = now;
		for (let left = dt; left > 1e-6; left -= SUBSTEP) {
			const h = Math.min(SUBSTEP, left);
			t.vx += (-omega * omega * t.ox - 2 * zeta * omega * t.vx) * h;
			t.vy += (-omega * omega * t.oy - 2 * zeta * omega * t.vy) * h;
			t.vs += (-omega * omega * t.os - 2 * zeta * omega * t.vs) * h;
			t.ox += t.vx * h;
			t.oy += t.vy * h;
			t.os += t.vs * h;
		}
		const r = clamp((now - t.start) / (duration * 1e3), 0, 1);
		const eased = 1 - (1 - r) ** 3;
		t.opacity = eased;
		t.blur = s.blurToFocus ? (1 - eased) * 12 : 0;
		const resting = r >= 1 && Math.abs(t.ox) < .1 && Math.abs(t.oy) < .1 && Math.abs(t.vx) < .5 && Math.abs(t.vy) < .5 && Math.abs(t.os) < 5e-4;
		if (resting) {
			t.ox = t.oy = t.os = t.vx = t.vy = t.vs = 0;
			t.opacity = 1;
			t.blur = 0;
			t.state = "shown";
		}
		apply(t);
		return !resting;
	}
	function hideForReveal() {
		for (const t of tiles) {
			t.state = "hidden";
			t.opacity = 0;
			apply(t);
			revealObserver.observe(t.li);
		}
	}
	function showAll() {
		revealObserver.disconnect();
		queue.length = 0;
		for (const t of tiles) {
			t.ox = t.oy = t.os = t.vx = t.vy = t.vs = 0;
			t.opacity = 1;
			t.blur = 0;
			t.state = "shown";
			apply(t);
		}
	}
	let parallaxDirty = true;
	let parallaxOn = false;
	function updateParallax() {
		const p = isStill() ? 0 : clamp(+s.parallax || 0, 0, 1);
		if (!p) {
			if (parallaxOn) {
				for (const t of tiles) if (t.media) t.media.style.transform = "";
			}
			parallaxOn = false;
			return;
		}
		parallaxOn = true;
		const viewH = window.innerHeight;
		const listTop = list.getBoundingClientRect().top;
		const scale = (1 + p * .4 + .002).toFixed(4);
		for (const t of tiles) {
			if (!t.media) continue;
			const top = listTop + t.y;
			if (top + t.h < -200 || top > viewH + PARALLAX_BAND) continue;
			const reach = p * .2 * t.h;
			const shift = clamp(-(top + t.h / 2 - viewH / 2) * p * .25, -reach, reach);
			t.media.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(${scale})`;
		}
	}
	let frame = 0;
	function wake() {
		if (!frame) frame = requestAnimationFrame(tick);
	}
	function tick(now) {
		frame = 0;
		startQueued(now);
		let busy = false;
		for (const t of tiles) if (t.state === "animating" && stepReveal(t, now)) busy = true;
		if (parallaxDirty) {
			parallaxDirty = false;
			updateParallax();
		}
		if (busy) wake();
	}
	const onScroll = () => {
		parallaxDirty = true;
		wake();
	};
	const resizeObserver = new ResizeObserver(() => {
		if (list.clientWidth !== listWidth) layout();
	});
	const onMotionChange = () => {
		if (isStill()) showAll();
		parallaxDirty = true;
		wake();
	};
	root.classList.add("is-ready");
	layout();
	if (!isStill()) hideForReveal();
	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", onScroll, { passive: true });
	resizeObserver.observe(list);
	reduceMotion.addEventListener?.("change", onMotionChange);
	const api = {
		layout,
		destroy() {
			cancelAnimationFrame(frame);
			revealObserver.disconnect();
			resizeObserver.disconnect();
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
			reduceMotion.removeEventListener?.("change", onMotionChange);
			root.classList.remove("is-ready");
			list.style.height = "";
			for (const t of tiles) {
				t.li.removeAttribute("style");
				if (t.media) t.media.style.transform = "";
			}
			delete root.__photogrid;
		}
	};
	root.__photogrid = api;
	return api;
}
//#endregion
export { mountPhotogrid };
