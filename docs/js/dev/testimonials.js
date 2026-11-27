import { n as lazyModule, t as __vitePreload } from "./cta.min.js";
//#region src/components/custom/testimonials/testimonials.js
lazyModule("[data-testi-slider]", (el) => __vitePreload(async () => {
	const { mountTestiSlider } = await import("./testi-slider.min.js");
	return { mountTestiSlider };
}, [], import.meta.url).then(({ mountTestiSlider }) => mountTestiSlider(el)), { rootMargin: "600px 0px" });
//#endregion
