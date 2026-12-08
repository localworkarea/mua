import "./main-CkoTed89.min.js";
import { t as __vitePreload } from "./common-DrbIjwz5.min.js";
import { n as lazyModule } from "./watcher-M0deBCBW.min.js";
import "./cta-DSv6uxJx.min.js";
import "./parallax-Zo3zSY_h.min.js";
/* empty css                      */
/* empty css                       */
import "./brands-cJC7Ejht.min.js";
import "./ask-dialog-DpK4qNWP.min.js";
import "./testimonials-DZlKQeFk.min.js";
//#region src/components/custom/photogrid/config.js
var config_default = {
	rootMargin: "500px 0px",
	columns: "auto",
	columnWidth: 250,
	gap: 12,
	animateFrom: "bottom",
	stagger: .09,
	duration: .6,
	bounce: .15,
	blurToFocus: false,
	parallax: .92,
	lightbox: true,
	mobileMax: 768,
	breakpoints: [{
		maxWidth: 480.98,
		columns: 2
	}]
};
//#endregion
//#region src/components/custom/photogrid/photogrid.js
var loadLightbox = () => __vitePreload(() => import("./lightbox-239K6wV9.min.js"), [], import.meta.url);
function initPhotogrid(root) {
	if (root.dataset.attPhotogridInit === "true") return;
	root.dataset.attPhotogridInit = "true";
	const limit = Number(root.dataset.limit) || 0;
	if (limit) root.querySelectorAll(".photogrid__item").forEach((li, i) => i >= limit && li.remove());
	lazyModule(root, () => __vitePreload(async () => {
		const { mountPhotogrid } = await import("./engine-Cdb7Eare.min.js");
		return { mountPhotogrid };
	}, [], import.meta.url).then(({ mountPhotogrid }) => mountPhotogrid(root, config_default)).catch(() => {}));
	if (config_default.lightbox === false) return;
	const prefetch = () => {
		loadLightbox().catch(() => {});
		root.removeEventListener("pointerover", prefetch);
		root.removeEventListener("focusin", prefetch);
	};
	root.addEventListener("pointerover", prefetch, { passive: true });
	root.addEventListener("focusin", prefetch);
	root.addEventListener("click", (event) => {
		const link = event.target.closest(".photogrid__card");
		if (!link || !root.contains(link)) return;
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
		event.preventDefault();
		const links = [...root.querySelectorAll(".photogrid__card")];
		loadLightbox().then(({ openLightbox }) => openLightbox(links, links.indexOf(link), config_default)).catch(() => {
			window.location.href = link.href;
		});
	});
}
document.querySelectorAll("[data-att-photogrid]").forEach(initPhotogrid);
//#endregion
