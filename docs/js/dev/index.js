import "./main.min.js";
import "./common.min.js";
import "./faq2.min.js";
import { n as lazyModule, t as __vitePreload } from "./cta.min.js";
/* empty css              */
import "./brands.min.js";
import "./testimonials.min.js";
//#region src/components/custom/arc-gallery/_config.js
var _config_default = {
	rootMargin: "500px 0px",
	scrollSpeed: 3.4,
	scrollEase: .07,
	snap: true,
	autoScroll: .25,
	wheelVertical: false,
	touchAngle: 45,
	bend: 3,
	gap: .18,
	itemSize: 1.3,
	itemAspect: .8,
	borderRadius: .09,
	wave: 1,
	fadeEdges: .1,
	shadow: .21,
	grayscale: false,
	showTitles: false,
	intro: true,
	openOnClick: true,
	dpr: 0,
	breakpoints: [{
		rootMargin: "640px 0px",
		maxWidth: 480.98,
		touchAngle: 45,
		scrollSpeed: 3.4,
		scrollEase: .07,
		bend: 2.5,
		gap: .18,
		itemSize: 1.25,
		fadeEdges: .01,
		itemAspect: .75
	}]
};
//#endregion
//#region src/components/custom/arc-gallery/arc-gallery.js
function initArcGallery(root) {
	if (root.dataset.attArcGalleryInit === "true") return;
	root.dataset.attArcGalleryInit = "true";
	const fallback = () => root.classList.add("is-fallback");
	const start = () => __vitePreload(async () => {
		const { mountArcGallery } = await import("./_engine.min.js");
		return { mountArcGallery };
	}, [], import.meta.url).then(({ mountArcGallery }) => {
		if (!mountArcGallery(root, _config_default)) fallback();
	}).catch(fallback);
	lazyModule(root, start, { rootMargin: _config_default.rootMargin });
}
document.querySelectorAll("[data-att-arc-gallery]").forEach(initArcGallery);
//#endregion
