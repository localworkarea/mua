//#region src/components/custom/request/booking-store.js
var KEY = "mua-booking";
var empty = () => ({
	services: {},
	details: {},
	step: 1,
	reached: 1
});
function readBooking() {
	try {
		const data = JSON.parse(sessionStorage.getItem(KEY));
		if (!data || typeof data !== "object") return empty();
		return {
			services: data.services && typeof data.services === "object" ? data.services : {},
			details: {},
			step: Math.min(Number(data.step) || 1, 2),
			reached: Math.min(Number(data.reached) || 1, 2)
		};
	} catch {
		return empty();
	}
}
function saveBooking(state) {
	try {
		const { services, step, reached } = state;
		sessionStorage.setItem(KEY, JSON.stringify({
			services,
			step,
			reached
		}));
	} catch {}
}
function clearBooking() {
	try {
		sessionStorage.removeItem(KEY);
	} catch {}
}
function continueToDetails(state, url) {
	state.step = 2;
	state.reached = Math.max(state.reached, 2);
	saveBooking(state);
	window.location.href = url || "booking.html";
}
var money = (n) => `£${n.toLocaleString("en-GB")}`;
function readCatalog(root) {
	const items = /* @__PURE__ */ new Map();
	root.querySelectorAll("[data-bk-item]").forEach((el) => {
		items.set(el.dataset.id, {
			el,
			id: el.dataset.id,
			name: el.dataset.name,
			price: Number(el.dataset.price) || 0,
			unit: el.dataset.unit,
			cat: el.dataset.cat,
			multi: el.dataset.qty === "true",
			groupPrice: Number(el.dataset.groupPrice) || 0,
			groupFrom: Number(el.dataset.groupFrom) || 0,
			quote: el.dataset.quote || ""
		});
	});
	return items;
}
function createCart(items, state) {
	for (const id of Object.keys(state.services)) if (!items.has(id)) delete state.services[id];
	const selected = () => [...items.values()].filter((it) => state.services[it.id]);
	const qtyOf = (it) => state.services[it.id] || 1;
	const unitPrice = (it) => it.groupPrice && it.groupFrom && qtyOf(it) >= it.groupFrom ? it.groupPrice : it.price;
	const lineTotal = (it) => qtyOf(it) * unitPrice(it);
	const total = () => selected().reduce((sum, it) => sum + lineTotal(it), 0);
	const hasQuote = () => selected().some((it) => it.quote === "always" || it.quote === "group" && qtyOf(it) >= 2);
	const lineName = (it) => it.multi ? `${it.name} × ${qtyOf(it)}` : it.name;
	const lineCalc = (it) => it.multi && qtyOf(it) > 1 ? `${qtyOf(it)} × ${money(unitPrice(it))}` : "";
	function rowClick(t) {
		const row = t.closest("[data-bk-item]");
		if (!row || !items.has(row.dataset.id)) return false;
		const id = row.dataset.id;
		if (t.matches("[data-bk-toggle]")) if (state.services[id]) delete state.services[id];
		else state.services[id] = 1;
		else if (t.matches("[data-bk-inc]")) state.services[id] = Math.min((state.services[id] || 1) + 1, 20);
		else if (t.matches("[data-bk-dec]")) state.services[id] = Math.max((state.services[id] || 1) - 1, 1);
		else return false;
		return true;
	}
	function remove(id) {
		delete state.services[id];
	}
	function renderRows() {
		items.forEach((it) => {
			const qty = state.services[it.id] || 0;
			const on = qty > 0;
			it.el.classList.toggle("is-selected", on);
			const btn = it.el.querySelector("[data-bk-toggle]");
			btn.setAttribute("aria-pressed", String(on));
			btn.setAttribute("aria-label", `${on ? "Remove" : "Add"} ${it.name}`);
			const count = it.el.querySelector("[data-bk-count]");
			if (count) count.textContent = String(qty || 1);
		});
	}
	function renderSummary(summary) {
		const chosen = selected();
		const icon = summary.querySelector("[data-bk-remove-icon]");
		summary.querySelector("[data-bk-list]").replaceChildren(...chosen.map((it) => {
			const li = document.createElement("li");
			li.className = "bk-summary__line";
			const name = document.createElement("span");
			name.textContent = lineName(it);
			const calc = lineCalc(it);
			if (calc) {
				const small = document.createElement("small");
				small.className = "bk-summary__calc";
				small.textContent = calc;
				name.append(small);
			}
			const price = document.createElement("span");
			price.textContent = money(lineTotal(it));
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = "bk-summary__remove";
			btn.dataset.bkRemove = it.id;
			btn.setAttribute("aria-label", `Remove ${it.name}`);
			if (icon?.firstElementChild) btn.append(icon.firstElementChild.cloneNode(true));
			li.append(name, price, btn);
			return li;
		}));
		summary.querySelector("[data-bk-empty]").hidden = chosen.length > 0;
		summary.querySelector("[data-bk-total]").textContent = money(total());
		summary.querySelector("[data-bk-count-label]").textContent = chosen.length ? `${chosen.length} ${chosen.length === 1 ? "service" : "services"} selected` : "No services yet";
	}
	return {
		items,
		selected,
		qtyOf,
		unitPrice,
		lineTotal,
		total,
		hasQuote,
		rowClick,
		remove,
		renderRows,
		renderSummary
	};
}
function watchSticky(summary) {
	if (!("IntersectionObserver" in window)) return;
	new IntersectionObserver(([e]) => {
		const stuck = e.intersectionRatio < 1 && e.boundingClientRect.bottom >= e.rootBounds.bottom - 1;
		summary.classList.toggle("is-static", e.isIntersecting && !stuck);
	}, {
		rootMargin: "0px 0px -1px 0px",
		threshold: [0, 1]
	}).observe(summary);
}
function toggleSummary(summary, btn, open = !summary.classList.contains("is-open")) {
	summary.classList.toggle("is-open", open);
	btn?.setAttribute("aria-expanded", String(open));
}
//#endregion
export { clearBooking as a, saveBooking as c, watchSticky as i, readCatalog as n, continueToDetails as o, toggleSummary as r, readBooking as s, createCart as t };
