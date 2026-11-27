//#region src/components/custom/photogrid/_lightbox.js
var ICON = {
	close: "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\"/></svg>",
	prev: "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15 5l-7 7 7 7\"/></svg>",
	next: "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M9 5l7 7-7 7\"/></svg>"
};
var SWIPE = 50;
var ui = null;
var current = null;
var ready = /* @__PURE__ */ new Set();
function fullUrl(link, config) {
	return window.matchMedia(`(max-width: ${config.mobileMax || 768}px)`).matches && link.dataset.fullMob || link.href;
}
function preload(url) {
	if (ready.has(url)) return Promise.resolve();
	const img = new Image();
	img.decoding = "async";
	img.src = url;
	return (img.decode ? img.decode() : new Promise((res, rej) => (img.onload = res, img.onerror = rej))).then(() => {
		ready.add(url);
	});
}
function build() {
	const el = document.createElement("div");
	el.className = "photogrid-lb";
	el.hidden = true;
	el.setAttribute("role", "dialog");
	el.setAttribute("aria-modal", "true");
	el.setAttribute("aria-label", "Photo viewer");
	el.innerHTML = `
		<div class="photogrid-lb__stage" data-lb-stage>
			<img class="photogrid-lb__img" data-lb-img alt="" draggable="false">
		</div>
		<p class="photogrid-lb__count text-sm" data-lb-count aria-live="polite"></p>
		<button class="photogrid-lb__btn photogrid-lb__btn--close" type="button" data-lb-close aria-label="Close viewer">${ICON.close}</button>
		<button class="photogrid-lb__btn photogrid-lb__btn--prev" type="button" data-lb-prev aria-label="Previous photo">${ICON.prev}</button>
		<button class="photogrid-lb__btn photogrid-lb__btn--next" type="button" data-lb-next aria-label="Next photo">${ICON.next}</button>`;
	document.body.append(el);
	const parts = {
		el,
		stage: el.querySelector("[data-lb-stage]"),
		img: el.querySelector("[data-lb-img]"),
		count: el.querySelector("[data-lb-count]"),
		close: el.querySelector("[data-lb-close]"),
		prev: el.querySelector("[data-lb-prev]"),
		next: el.querySelector("[data-lb-next]")
	};
	parts.close.addEventListener("click", close);
	parts.prev.addEventListener("click", () => go(-1));
	parts.next.addEventListener("click", () => go(1));
	let down = null;
	parts.stage.addEventListener("pointerdown", (e) => {
		down = {
			x: e.clientX,
			y: e.clientY,
			onImg: e.target === parts.img
		};
	});
	parts.stage.addEventListener("pointerup", (e) => {
		if (!down) return;
		const dx = e.clientX - down.x;
		const dy = e.clientY - down.y;
		if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
		else if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && !down.onImg) close();
		down = null;
	});
	parts.stage.addEventListener("pointercancel", () => down = null);
	el.addEventListener("keydown", (e) => {
		if (e.key === "Escape") close();
		else if (e.key === "ArrowLeft") go(-1);
		else if (e.key === "ArrowRight") go(1);
		else if (e.key === "Tab") {
			const focusable = [
				parts.close,
				parts.prev,
				parts.next
			].filter((b) => !b.hidden);
			const i = focusable.indexOf(document.activeElement);
			e.preventDefault();
			focusable[(i + (e.shiftKey ? -1 : 1) + focusable.length) % focusable.length].focus();
		}
	});
	window.addEventListener("resize", () => current && fit());
	return parts;
}
function fit() {
	const thumb = current.links[current.index].querySelector("img");
	const aspect = (+thumb.getAttribute("height") || thumb.naturalHeight || 1) / (+thumb.getAttribute("width") || thumb.naturalWidth || 1);
	const box = ui.stage.getBoundingClientRect();
	let w = box.width;
	let h = w * aspect;
	if (h > box.height) {
		h = box.height;
		w = h / aspect;
	}
	ui.img.style.width = `${Math.round(w)}px`;
	ui.img.style.height = `${Math.round(h)}px`;
}
function show() {
	const { links, index, config } = current;
	const link = links[index];
	const thumb = link.querySelector("img");
	const url = fullUrl(link, config);
	ui.img.alt = thumb?.alt || "";
	ui.count.textContent = `${index + 1} / ${links.length}`;
	const single = links.length < 2;
	ui.prev.hidden = single;
	ui.next.hidden = single;
	fit();
	if (ready.has(url)) {
		ui.img.src = url;
		ui.el.classList.remove("is-loading");
	} else {
		ui.img.src = thumb?.currentSrc || thumb?.src || url;
		ui.el.classList.add("is-loading");
		preload(url).then(() => {
			if (current && current.links[current.index] === link) {
				ui.img.src = url;
				ui.el.classList.remove("is-loading");
			}
		}).catch(() => ui.el.classList.remove("is-loading"));
	}
	if (!single) {
		const near = [links[(index + 1) % links.length], links[(index - 1 + links.length) % links.length]];
		setTimeout(() => near.forEach((l) => preload(fullUrl(l, config)).catch(() => {})), 300);
	}
}
function go(step) {
	if (!current) return;
	current.index = (current.index + step + current.links.length) % current.links.length;
	show();
}
function lockScroll(lock) {
	const html = document.documentElement;
	if (lock) {
		const bar = window.innerWidth - html.clientWidth;
		html.style.overflow = "hidden";
		if (bar > 0) html.style.paddingRight = `${bar}px`;
	} else {
		html.style.overflow = "";
		html.style.paddingRight = "";
	}
}
function openLightbox(links, index, config) {
	if (!links.length || index < 0) return;
	if (!ui) ui = build();
	current = {
		links,
		index,
		config,
		returnFocus: document.activeElement
	};
	ui.el.hidden = false;
	lockScroll(true);
	show();
	requestAnimationFrame(() => ui.el.classList.add("is-open"));
	ui.close.focus({ preventScroll: true });
}
function close() {
	if (!current || !ui) return;
	const { returnFocus } = current;
	current = null;
	ui.el.classList.remove("is-open");
	const finish = () => {
		if (current) return;
		ui.el.hidden = true;
		ui.img.removeAttribute("src");
		lockScroll(false);
	};
	window.matchMedia("(prefers-reduced-motion: reduce)").matches ? finish() : setTimeout(finish, 260);
	returnFocus?.focus?.({ preventScroll: true });
}
//#endregion
export { close, openLightbox };
