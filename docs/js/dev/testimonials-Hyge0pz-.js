import { t as __vitePreload } from "./common-DrbIjwz5.min.js";
import { n as lazyModule } from "./parallax-C9Owt6_X.min.js";
//#region src/components/custom/testimonials/testimonials.js
lazyModule("[data-testi-slider]", (el) => __vitePreload(async () => {
	const { mountTestiSlider } = await import("./testi-slider-CgflVotL.min.js");
	return { mountTestiSlider };
}, [], import.meta.url).then(({ mountTestiSlider }) => mountTestiSlider(el)), { rootMargin: "600px 0px" });
//#endregion
