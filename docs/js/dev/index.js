import "./main-BBnnQFvL.min.js";
import { t as __vitePreload } from "./common-DrbIjwz5.min.js";
import "./faq-LpNcmxsk.min.js";
import { n as lazyModule, t as bgVideo } from "./watcher-M0deBCBW.min.js";
import "./cta-g_813ivd.min.js";
import "./parallax-Zo3zSY_h.min.js";
/* empty css                      */
import "./brands-cJC7Ejht.min.js";
import "./ask-dialog-VmyiBS1X.min.js";
import "./testimonials-DZlKQeFk.min.js";
//#region src/components/pages/index/index.js
bgVideo(".hero__video video");
//#endregion
//#region src/components/custom/arc-gallery/config.js
var config_default = {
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
		const { mountArcGallery } = await import("./engine-BMmDL9dc.min.js");
		return { mountArcGallery };
	}, [], import.meta.url).then(({ mountArcGallery }) => {
		if (!mountArcGallery(root, config_default)) fallback();
	}).catch(fallback);
	lazyModule(root, start, { rootMargin: config_default.rootMargin });
}
document.querySelectorAll("[data-att-arc-gallery]").forEach(initArcGallery);
//#endregion
