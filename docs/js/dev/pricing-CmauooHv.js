import { c as saveBooking, i as watchSticky, n as readCatalog, o as continueToDetails, r as toggleSummary, s as readBooking, t as createCart } from "./catalog-core-TkNZg5qn.min.js";
//#region src/components/custom/pricing/pricing.js
function filterCategories(root) {
	const only = (root.dataset.only || "").split(" ").filter(Boolean);
	if (!only.length) return;
	root.querySelectorAll(".bk-cat").forEach((cat) => {
		cat.hidden = !only.includes(cat.id);
	});
	root.querySelectorAll(".pricing__links a").forEach((link) => {
		link.hidden = !only.includes(link.getAttribute("href").slice(1));
	});
}
function initPricing(root) {
	if (root.dataset.prInit === "true") return;
	root.dataset.prInit = "true";
	const summary = root.querySelector("[data-bk-summary]");
	if (!summary) return;
	filterCategories(root);
	const state = readBooking();
	const cart = createCart(readCatalog(root), state);
	const error = summary.querySelector("[data-bk-step-error]");
	watchSticky(summary);
	function showError(text) {
		error.textContent = text || "";
		error.hidden = !text;
	}
	function render() {
		cart.renderRows();
		cart.renderSummary(summary);
	}
	root.addEventListener("click", (e) => {
		const t = e.target.closest("button, a");
		if (!t || !root.contains(t)) return;
		if (cart.rowClick(t)) showError("");
		else if (t.matches("[data-bk-remove]")) cart.remove(t.dataset.bkRemove);
		else if (t.matches("[data-bk-summary-toggle]")) {
			toggleSummary(summary, t);
			return;
		} else if (t.matches("[data-bk-next]")) {
			if (!cart.selected().length) return showError("Choose at least one service.");
			continueToDetails(state, t.dataset.bkUrl);
			return;
		} else return;
		saveBooking(state);
		render();
	});
	window.addEventListener("pageshow", (e) => {
		if (!e.persisted) return;
		Object.assign(state, readBooking());
		render();
	});
	render();
}
document.querySelectorAll("[data-att-pricing]").forEach(initPricing);
//#endregion
