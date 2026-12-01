import { n as lazyModule, t as __vitePreload } from "./cta-CfS4-f3A.min.js";
//#region src/components/custom/brands/brands.js
var MARQUEE = {
	speed: 500,
	rootMargin: "500px 0px"
};
lazyModule("[data-brands-track]", (el) => {
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	el.setAttribute("data-att-marquee", "");
	el.setAttribute("data-att-marquee-speed", MARQUEE.speed);
	return __vitePreload(() => import("./marquee-CYK_okGf.min.js"), [], import.meta.url);
}, { rootMargin: MARQUEE.rootMargin });
//#endregion
