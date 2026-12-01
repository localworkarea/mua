import "./main-BBnnQFvL.min.js";
import "./common-BSsnr7XE.min.js";
import "./parallax-aTT2Ce_i.min.js";
import { n as lazyModule, t as __vitePreload } from "./cta-CfS4-f3A.min.js";
/* empty css                      */
/* empty css                       */
import "./brands-DfQLXfi6.min.js";
import "./testimonials-CzVlNfvG.min.js";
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
