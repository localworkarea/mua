import { n as lazyModule, t as __vitePreload } from "./cta-CfS4-f3A.min.js";
//#region src/components/custom/testimonials/testimonials.js
lazyModule("[data-testi-slider]", (el) => __vitePreload(async () => {
	const { mountTestiSlider } = await import("./testi-slider-C4XqKCtn.min.js");
	return { mountTestiSlider };
}, [], import.meta.url).then(({ mountTestiSlider }) => mountTestiSlider(el)), { rootMargin: "600px 0px" });
//#endregion
