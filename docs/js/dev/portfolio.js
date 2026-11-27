import "./main.min.js";
import "./common.min.js";
import { n as lazyModule, t as __vitePreload } from "./cta.min.js";
/* empty css              */
/* empty css              */
import "./brands.min.js";
import "./testimonials.min.js";
//#region src/components/custom/photogrid/_config.js
var _config_default = {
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
var loadLightbox = () => __vitePreload(() => import("./_lightbox.min.js"), [], import.meta.url);
function initPhotogrid(root) {
	if (root.dataset.attPhotogridInit === "true") return;
	root.dataset.attPhotogridInit = "true";
	lazyModule(root, () => __vitePreload(async () => {
		const { mountPhotogrid } = await import("./_engine2.min.js");
		return { mountPhotogrid };
	}, [], import.meta.url).then(({ mountPhotogrid }) => mountPhotogrid(root, _config_default)).catch(() => {}));
	if (_config_default.lightbox === false) return;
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
		loadLightbox().then(({ openLightbox }) => openLightbox(links, links.indexOf(link), _config_default)).catch(() => {
			window.location.href = link.href;
		});
	});
}
document.querySelectorAll("[data-att-photogrid]").forEach(initPhotogrid);
//#endregion
