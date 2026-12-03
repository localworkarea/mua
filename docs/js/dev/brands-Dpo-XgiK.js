import { n as lazyModule } from "./parallax-DQ9wW8Ln.min.js";
import { t as __vitePreload } from "./cta-CSm-FUlb.min.js";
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
