import "./main-BBnnQFvL.min.js";
import "./common-BSsnr7XE.min.js";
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
			details: data.details && typeof data.details === "object" ? data.details : {},
			step: Number(data.step) || 1,
			reached: Number(data.reached) || 1
		};
	} catch {
		return empty();
	}
}
function saveBooking(state) {
	try {
		sessionStorage.setItem(KEY, JSON.stringify(state));
	} catch {}
}
function clearBooking() {
	try {
		sessionStorage.removeItem(KEY);
	} catch {}
}
//#endregion
//#region src/components/forms/picker/picker.js
var MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
var WEEKDAYS = [
	"Mo",
	"Tu",
	"We",
	"Th",
	"Fr",
	"Sa",
	"Su"
];
var GAP = 6;
var pad = (n) => String(n).padStart(2, "0");
var toIso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
var fromIso = (s) => {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
	return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
};
var startOfToday = () => {
	const d = /* @__PURE__ */ new Date();
	d.setHours(0, 0, 0, 0);
	return d;
};
var addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
var sameDay = (a, b) => !!a && !!b && toIso(a) === toIso(b);
var toMinutes = (s) => {
	const m = /^(\d{1,2}):(\d{2})$/.exec(s || "");
	return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
var fromMinutes = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;
var formatTime = (hhmm) => {
	const m = toMinutes(hhmm);
	if (m === null) return hhmm || "";
	const h = Math.floor(m / 60);
	return `${pad(h % 12 || 12)}:${pad(m % 60)} ${h < 12 ? "am" : "pm"}`;
};
var formatDate = (iso) => {
	const d = fromIso(iso);
	return d ? d.toLocaleDateString("en-GB", {
		weekday: "short",
		day: "numeric",
		month: "long",
		year: "numeric"
	}) : "";
};
var current = null;
var listening = false;
function listenOnce() {
	if (listening) return;
	listening = true;
	document.addEventListener("pointerdown", (e) => {
		if (current && !current.root.contains(e.target)) current.close();
	});
	window.addEventListener("resize", () => current?.close({ focus: false }));
}
function createPicker(root) {
	const type = root.dataset.picker === "time" ? "time" : "date";
	const display = root.querySelector("[data-picker-display]");
	const hidden = root.querySelector("[data-picker-value]");
	if (!display || !hidden) return;
	const pop = document.createElement("div");
	pop.className = `picker__pop picker__pop--${type}`;
	pop.setAttribute("role", "dialog");
	pop.setAttribute("aria-label", type === "date" ? "Choose a date" : "Choose a time");
	pop.hidden = true;
	if (!display.id) display.id = `picker-${Math.random().toString(36).slice(2, 8)}`;
	pop.id = `${display.id}-pop`;
	display.setAttribute("aria-haspopup", "dialog");
	display.setAttribute("aria-expanded", "false");
	display.setAttribute("aria-controls", pop.id);
	root.append(pop);
	const picker = {
		root,
		open,
		close,
		refresh
	};
	const minDate = () => root.dataset.pickerMin === "today" ? startOfToday() : fromIso(root.dataset.pickerMin);
	let view = null;
	let focusDay = null;
	function buildDate() {
		pop.innerHTML = `
			<div class="picker__head">
				<button type="button" class="picker__nav picker__nav--prev" data-picker-prev aria-label="Previous month"></button>
				<p class="picker__title" aria-live="polite"></p>
				<button type="button" class="picker__nav picker__nav--next" data-picker-next aria-label="Next month"></button>
			</div>
			<div class="picker__weekdays" aria-hidden="true">${WEEKDAYS.map((d) => `<span>${d}</span>`).join("")}</div>
			<div class="picker__days"></div>`;
		const chevron = root.querySelector("[data-picker-chevron]");
		pop.querySelectorAll(".picker__nav").forEach((btn) => {
			if (chevron?.firstElementChild) btn.append(chevron.firstElementChild.cloneNode(true));
		});
	}
	function renderDate() {
		const year = view.getFullYear();
		const month = view.getMonth();
		const min = minDate();
		const selected = fromIso(hidden.value);
		const today = startOfToday();
		pop.querySelector(".picker__title").textContent = `${MONTHS[month]} ${year}`;
		const prev = pop.querySelector("[data-picker-prev]");
		prev.disabled = !!min && new Date(year, month, 1) <= new Date(min.getFullYear(), min.getMonth(), 1);
		const days = pop.querySelector(".picker__days");
		const cells = [];
		const offset = (new Date(year, month, 1).getDay() + 6) % 7;
		for (let i = 0; i < offset; i++) cells.push("<span class=\"picker__day picker__day--empty\"></span>");
		const count = new Date(year, month + 1, 0).getDate();
		for (let n = 1; n <= count; n++) {
			const d = new Date(year, month, n);
			const iso = toIso(d);
			const off = !!min && d < min;
			const label = d.toLocaleDateString("en-GB", {
				weekday: "long",
				day: "numeric",
				month: "long",
				year: "numeric"
			});
			cells.push(`<button type="button" class="picker__day" data-day="${iso}" tabindex="${sameDay(d, focusDay) ? 0 : -1}" aria-label="${label}"${sameDay(d, selected) ? " aria-pressed=\"true\"" : ""}${sameDay(d, today) ? " aria-current=\"date\"" : ""}${off ? " disabled" : ""}>${n}</button>`);
		}
		days.innerHTML = cells.join("");
	}
	function moveFocus(d) {
		const min = minDate();
		if (min && d < min) d = min;
		focusDay = d;
		if (d.getMonth() !== view.getMonth() || d.getFullYear() !== view.getFullYear()) {
			view = new Date(d.getFullYear(), d.getMonth(), 1);
			renderDate();
		} else pop.querySelectorAll(".picker__day[data-day]").forEach((b) => b.setAttribute("tabindex", b.dataset.day === toIso(d) ? "0" : "-1"));
		pop.querySelector(`[data-day="${toIso(d)}"]`)?.focus();
	}
	function shiftMonth(n) {
		view = new Date(view.getFullYear(), view.getMonth() + n, 1);
		const last = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
		focusDay = new Date(view.getFullYear(), view.getMonth(), Math.min(focusDay.getDate(), last));
		const min = minDate();
		if (min && focusDay < min) focusDay = min;
		renderDate();
	}
	function slots() {
		const from = toMinutes(root.dataset.pickerFrom) ?? 300;
		const to = toMinutes(root.dataset.pickerTo) ?? 1260;
		const step = Number(root.dataset.pickerStep) || 30;
		const list = [];
		for (let m = from; m <= to; m += step) list.push(fromMinutes(m));
		return list;
	}
	function buildTime() {
		pop.innerHTML = `<div class="picker__times">${slots().map((t) => `<button type="button" class="picker__time" data-time="${t}" tabindex="-1">${formatTime(t)}</button>`).join("")}</div>`;
	}
	function renderTime() {
		const buttons = [...pop.querySelectorAll("[data-time]")];
		const active = buttons.find((b) => b.dataset.time === hidden.value) || buttons[0];
		buttons.forEach((b) => {
			b.setAttribute("aria-pressed", String(b.dataset.time === hidden.value));
			b.setAttribute("tabindex", b === active ? "0" : "-1");
		});
		return active;
	}
	const timeColumns = () => getComputedStyle(pop.querySelector(".picker__times")).gridTemplateColumns.split(" ").length;
	const listsView = type === "time" && root.dataset.pickerView === "lists";
	const tm = {
		hour: null,
		minute: null
	};
	const HOURS = Array.from({ length: 24 }, (_, i) => i);
	const MINUTES = Array.from({ length: 60 }, (_, i) => i);
	const hourText = (h) => `${pad(h % 12 || 12)} ${h < 12 ? "am" : "pm"}`;
	function buildLists() {
		const chevron = root.querySelector("[data-picker-chevron]")?.innerHTML || "";
		const unit = (name, label, values, text) => `
			<div class="picker__unit picker__unit--${name}" data-unit="${name}">
				<button type="button" class="picker__unit-btn" data-unit-toggle aria-expanded="false" aria-label="${label}">
					<span data-unit-value>--</span>${chevron}
				</button>
				<div class="picker__unit-list" role="listbox" aria-label="${label}" hidden>${values.map((v) => `<button type="button" class="picker__unit-item" role="option" data-${name}="${v}" aria-selected="false">${text(v)}</button>`).join("")}</div>
			</div>`;
		pop.innerHTML = `
			<div class="picker__clock">
				${unit("hour", "Hour", HOURS, hourText)}
				<span class="picker__colon" aria-hidden="true">:</span>
				${unit("minute", "Minutes", MINUTES, pad)}
			</div>`;
	}
	function readLists() {
		const m = toMinutes(hidden.value);
		tm.hour = m === null ? null : Math.floor(m / 60);
		tm.minute = m === null ? null : m % 60;
	}
	function renderLists() {
		const mark = (name, value, text) => {
			const box = pop.querySelector(`[data-unit="${name}"]`);
			box.querySelector("[data-unit-value]").textContent = value === null ? "--" : text(value);
			box.querySelectorAll(".picker__unit-item").forEach((b) => b.setAttribute("aria-selected", String(Number(b.dataset[name]) === value)));
		};
		mark("hour", tm.hour, hourText);
		mark("minute", tm.minute, pad);
	}
	function toggleList(name, open) {
		pop.querySelectorAll("[data-unit]").forEach((box) => {
			const on = box.dataset.unit === name && open;
			box.classList.toggle("is-open", on);
			box.querySelector("[data-unit-toggle]").setAttribute("aria-expanded", String(on));
			box.querySelector(".picker__unit-list").hidden = !on;
		});
		if (!open) return;
		const list = pop.querySelector(`[data-unit="${name}"] .picker__unit-list`);
		const item = list.querySelector("[aria-selected=\"true\"]") || (name === "hour" ? list.querySelector("[data-hour=\"9\"]") : list.firstElementChild);
		item?.focus({ preventScroll: true });
		if (item) list.scrollTop = item.offsetTop - list.clientHeight / 2 + item.offsetHeight / 2;
	}
	function commitLists() {
		if (tm.hour === null || tm.minute === null) return false;
		setValue(fromMinutes(tm.hour * 60 + tm.minute));
		return true;
	}
	const clearBtn = root.querySelector("[data-picker-clear]");
	const icon = root.querySelector(".picker__icon");
	function refresh() {
		display.value = type === "date" ? formatDate(hidden.value) : formatTime(hidden.value);
		if (clearBtn) {
			clearBtn.hidden = !hidden.value;
			if (icon) icon.hidden = !!hidden.value;
		}
	}
	function setValue(value) {
		hidden.value = value;
		refresh();
		hidden.dispatchEvent(new Event("input", { bubbles: true }));
		hidden.dispatchEvent(new Event("change", { bubbles: true }));
	}
	function place() {
		root.classList.remove("picker--up");
		const field = display.getBoundingClientRect();
		const h = listsView ? Math.max(pop.offsetHeight, 300) : pop.offsetHeight;
		const below = window.innerHeight - field.bottom;
		if (below < h + GAP && field.top > below) root.classList.add("picker--up");
	}
	function open() {
		if (current === picker) return;
		current?.close({ focus: false });
		current = picker;
		if (type === "date") {
			const min = minDate();
			const selected = fromIso(hidden.value);
			focusDay = selected && !(min && selected < min) ? selected : min || startOfToday();
			view = new Date(focusDay.getFullYear(), focusDay.getMonth(), 1);
			if (!pop.firstChild) buildDate();
			renderDate();
		} else if (listsView) {
			if (!pop.firstChild) buildLists();
			readLists();
			renderLists();
		} else if (!pop.firstChild) buildTime();
		pop.hidden = false;
		root.classList.add("is-open");
		display.setAttribute("aria-expanded", "true");
		place();
		if (listsView) {
			toggleList(null, false);
			pop.querySelector("[data-unit-toggle]")?.focus();
		}
		if (type === "date") pop.querySelector(".picker__day[tabindex=\"0\"]")?.focus();
		else if (!listsView) {
			const active = renderTime();
			active?.focus();
			active?.scrollIntoView({ block: "nearest" });
		}
	}
	function close({ focus = true } = {}) {
		if (current !== picker) return;
		current = null;
		pop.hidden = true;
		root.classList.remove("is-open", "picker--up");
		display.setAttribute("aria-expanded", "false");
		if (focus) display.focus();
	}
	display.addEventListener("click", () => current === picker ? close() : open());
	display.addEventListener("keydown", (e) => {
		if ([
			"Enter",
			" ",
			"ArrowDown"
		].includes(e.key)) {
			e.preventDefault();
			open();
		} else if ((e.key === "Backspace" || e.key === "Delete") && root.hasAttribute("data-picker-clearable")) setValue("");
	});
	icon?.addEventListener("click", () => display.click());
	clearBtn?.addEventListener("click", () => {
		close({ focus: false });
		setValue("");
		display.focus();
	});
	pop.addEventListener("click", (e) => {
		const btn = e.target.closest("button");
		if (!btn || btn.disabled) return;
		if (btn.matches("[data-picker-prev]")) shiftMonth(-1);
		else if (btn.matches("[data-picker-next]")) shiftMonth(1);
		else if (btn.dataset.day) {
			setValue(btn.dataset.day);
			close();
		} else if (btn.dataset.time) {
			setValue(btn.dataset.time);
			close();
		} else if (btn.matches("[data-unit-toggle]")) {
			const name = btn.closest("[data-unit]").dataset.unit;
			toggleList(name, btn.getAttribute("aria-expanded") !== "true");
		} else if (btn.dataset.hour !== void 0) {
			tm.hour = Number(btn.dataset.hour);
			renderLists();
			commitLists();
			toggleList("minute", true);
		} else if (btn.dataset.minute !== void 0) {
			tm.minute = Number(btn.dataset.minute);
			renderLists();
			if (commitLists()) close();
			else toggleList("hour", true);
		}
	});
	pop.addEventListener("keydown", (e) => {
		if (e.key === "Escape") {
			e.preventDefault();
			close();
			return;
		}
		if (type === "date") {
			if (!e.target.dataset.day) return;
			const steps = {
				ArrowLeft: -1,
				ArrowRight: 1,
				ArrowUp: -7,
				ArrowDown: 7
			};
			if (steps[e.key]) {
				e.preventDefault();
				moveFocus(addDays(focusDay, steps[e.key]));
			} else if (e.key === "PageUp" || e.key === "PageDown") {
				e.preventDefault();
				shiftMonth(e.key === "PageUp" ? -1 : 1);
				pop.querySelector(".picker__day[tabindex=\"0\"]")?.focus();
			} else if (e.key === "Home" || e.key === "End") {
				e.preventDefault();
				moveFocus(e.key === "Home" ? new Date(view.getFullYear(), view.getMonth(), 1) : new Date(view.getFullYear(), view.getMonth() + 1, 0));
			}
			return;
		}
		if (e.target.matches(".picker__unit-item") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
			e.preventDefault();
			(e.key === "ArrowDown" ? e.target.nextElementSibling : e.target.previousElementSibling)?.focus();
			return;
		}
		if (!e.target.dataset.time) return;
		const buttons = [...pop.querySelectorAll("[data-time]")];
		const cols = timeColumns();
		const steps = {
			ArrowLeft: -1,
			ArrowRight: 1,
			ArrowUp: -cols,
			ArrowDown: cols
		};
		if (!steps[e.key]) return;
		e.preventDefault();
		const i = Math.min(Math.max(buttons.indexOf(e.target) + steps[e.key], 0), buttons.length - 1);
		buttons.forEach((b, n) => b.setAttribute("tabindex", n === i ? "0" : "-1"));
		buttons[i].focus();
	});
	root.addEventListener("focusout", (e) => {
		if (current === picker && e.relatedTarget && !root.contains(e.relatedTarget)) close({ focus: false });
	});
	refresh();
	return picker;
}
function initPickers(scope = document) {
	listenOnce();
	const pickers = {};
	scope.querySelectorAll("[data-picker]").forEach((root) => {
		if (!root.picker) root.picker = createPicker(root);
		const name = root.querySelector("[data-picker-value]")?.name;
		if (root.picker && name) pickers[name] = root.picker;
	});
	return pickers;
}
//#endregion
//#region src/components/custom/request/request.js
var NEXT_LABELS = {
	1: "Continue",
	2: "Review request",
	3: "Send booking request"
};
var MAX_QTY = 20;
var MAKEUP_CATS = ["bridal", "makeup"];
var WEDDING_DAY = "bridal-wedding-day";
var TRIAL = "bridal-trial";
var money = (n) => `£${n.toLocaleString("en-GB")}`;
function initRequest(root) {
	if (root.dataset.bkInit === "true") return;
	root.dataset.bkInit = "true";
	const form = root.querySelector("[data-bk-form]");
	const panels = [...root.querySelectorAll("[data-bk-panel]")];
	const stepBtns = [...root.querySelectorAll(".request__step")];
	const summary = root.querySelector("[data-bk-summary]");
	const list = root.querySelector("[data-bk-list]");
	const done = root.querySelector("[data-bk-done]");
	const closeIcon = root.querySelector("[data-bk-remove-icon]");
	const $ = (sel) => root.querySelector(sel);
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
	const state = readBooking();
	for (const id of Object.keys(state.services)) if (!items.has(id)) delete state.services[id];
	const fromUrl = new URLSearchParams(window.location.search).get("add");
	if (fromUrl && items.has(fromUrl) && !state.services[fromUrl]) state.services[fromUrl] = 1;
	const selected = () => [...items.values()].filter((it) => state.services[it.id]);
	const qtyOf = (it) => state.services[it.id] || 1;
	const unitPrice = (it) => it.groupPrice && it.groupFrom && qtyOf(it) >= it.groupFrom ? it.groupPrice : it.price;
	const lineTotal = (it) => qtyOf(it) * unitPrice(it);
	const total = () => selected().reduce((sum, it) => sum + lineTotal(it), 0);
	const hasQuote = () => selected().some((it) => it.quote === "always" || it.quote === "group" && qtyOf(it) >= 2);
	const lineName = (it) => it.multi ? `${it.name} × ${qtyOf(it)}` : it.name;
	const lineCalc = (it) => it.multi && qtyOf(it) > 1 ? `${qtyOf(it)} × ${money(unitPrice(it))}` : "";
	if (!selected().length) state.step = 1;
	state.step = Math.min(Math.max(state.step, 1), 3);
	state.reached = Math.max(state.reached, state.step);
	const fields = () => [...form.querySelectorAll("[data-bk-field]")];
	const fieldValue = (name) => {
		const el = form.elements[name];
		if (!el) return "";
		return (el.value || "").trim();
	};
	fields().forEach((el) => {
		const saved = state.details[el.name];
		if (saved === void 0) return;
		if (el.type === "radio") el.checked = el.value === saved;
		else el.value = saved;
	});
	initPickers(form);
	const today = /* @__PURE__ */ new Date();
	const todayIso = (/* @__PURE__ */ new Date(today.getTime() - today.getTimezoneOffset() * 6e4)).toISOString().slice(0, 10);
	const visible = (el) => el?.matches("[data-picker-value]") ? el.closest("[data-picker]").querySelector("[data-picker-display]") : el;
	function saveDetails() {
		const details = {};
		fields().forEach((el) => {
			if (el.type === "radio") {
				if (el.checked) details[el.name] = el.value;
			} else if (el.value) details[el.name] = el.value;
		});
		state.details = details;
		saveBooking(state);
	}
	const describe = (el, id, on) => {
		const ids = new Set((el.getAttribute("aria-describedby") || "").split(" ").filter(Boolean));
		if (on) ids.add(id);
		else ids.delete(id);
		if (ids.size) el.setAttribute("aria-describedby", [...ids].join(" "));
		else el.removeAttribute("aria-describedby");
	};
	function setError(key, on) {
		const targets = (key === "contact" ? ["phone", "email"] : [key]).flatMap((name) => [...form.querySelectorAll(`[name="${name}"]`)]).map(visible);
		const source = targets.find((el) => el.dataset.bkError);
		let msg = null;
		if (source) {
			const id = `${source.id || `bk-${key}`}-err`;
			msg = root.querySelector(`#${id}`);
			if (!msg && on) {
				msg = document.createElement("p");
				msg.className = "field__error";
				msg.id = id;
				(source.closest(".field, .bk-consent") || source.parentElement).append(msg);
			}
			if (msg) {
				msg.textContent = source.dataset.bkError;
				msg.hidden = !on;
			}
		}
		targets.forEach((el) => {
			if (on) el.setAttribute("aria-invalid", "true");
			else el.removeAttribute("aria-invalid");
			if (msg) describe(el, msg.id, on);
		});
	}
	const stepError = $("[data-bk-step-error]");
	function showStepError(text) {
		stepError.textContent = text || "";
		stepError.hidden = !text;
	}
	function validateDetails() {
		const errors = [];
		const check = (key, ok) => {
			setError(key, !ok);
			if (!ok) errors.push(key);
		};
		check("name", !!fieldValue("name"));
		const email = form.elements.email;
		const phone = fieldValue("phone");
		const emailOk = !email.value.trim() || email.checkValidity();
		check("contact", (phone || email.value.trim()) && emailOk);
		const visit = fieldValue("visit");
		check("visit", !!visit);
		check("postcode", visit !== "mobile" || !!fieldValue("postcode"));
		const date = fieldValue("date");
		check("date", !!date && date >= todayIso);
		if (errors.length) {
			const first = errors[0] === "contact" ? "phone" : errors[0];
			visible(form.querySelector(`[name="${first}"]`))?.focus();
		}
		return !errors.length;
	}
	function renderItems() {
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
	function renderSummary() {
		const chosen = selected();
		list.replaceChildren(...chosen.map((it) => {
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
			const remove = document.createElement("button");
			remove.type = "button";
			remove.className = "bk-summary__remove";
			remove.dataset.bkRemove = it.id;
			remove.setAttribute("aria-label", `Remove ${it.name}`);
			if (closeIcon?.firstElementChild) remove.append(closeIcon.firstElementChild.cloneNode(true));
			li.append(name, price, remove);
			return li;
		}));
		$("[data-bk-empty]").hidden = chosen.length > 0;
		$("[data-bk-total]").textContent = money(total());
		const review = state.step === 3;
		summary.classList.toggle("is-review", review);
		root.querySelectorAll("[data-bk-review-only]").forEach((el) => {
			el.hidden = !review;
		});
		$("[data-bk-count-label]").textContent = chosen.length ? `${chosen.length} ${chosen.length === 1 ? "service" : "services"} selected` : "No services yet";
		const nextBtn = $("[data-bk-next]");
		nextBtn.classList.toggle("btn--primary", review);
		nextBtn.classList.toggle("btn--dark", !review);
		root.querySelectorAll("[data-bk-next-label]").forEach((el) => {
			el.textContent = NEXT_LABELS[state.step];
		});
	}
	function renderConditional() {
		const visit = fieldValue("visit");
		root.querySelectorAll("[data-bk-show]").forEach((el) => {
			el.hidden = el.dataset.bkShow !== visit;
		});
		const ids = new Set(selected().map((it) => it.id));
		const cats = new Set(selected().map((it) => it.cat));
		const makeup = MAKEUP_CATS.some((c) => cats.has(c));
		$("[data-bk-time-label]").textContent = makeup ? "Ready by" : "Preferred time";
		$("[data-bk-trial]").hidden = !(ids.has(TRIAL) && ids.has(WEDDING_DAY));
	}
	function renderSteps() {
		panels.forEach((p) => {
			p.hidden = Number(p.dataset.bkPanel) !== state.step;
		});
		stepBtns.forEach((btn) => {
			const n = Number(btn.dataset.bkGoto);
			if (n === state.step) btn.setAttribute("aria-current", "step");
			else btn.removeAttribute("aria-current");
			btn.disabled = n > state.reached;
		});
	}
	function renderReview() {
		const visit = fieldValue("visit");
		const makeup = selected().some((it) => MAKEUP_CATS.includes(it.cat));
		const rows = [
			["Name", fieldValue("name")],
			["Phone", fieldValue("phone")],
			["Email", fieldValue("email")],
			["Visit", visit === "mobile" ? [
				"Yana comes to you",
				fieldValue("postcode"),
				fieldValue("address")
			].filter(Boolean).join(" · ") : visit === "studio" ? "At Yana’s, by appointment" : ""],
			["Date", formatDate(fieldValue("date"))],
			[makeup ? "Ready by" : "Preferred time", formatTime(fieldValue("time"))],
			["Trial date", $("[data-bk-trial]").hidden ? "" : formatDate(fieldValue("trial_date"))],
			["Comment", fieldValue("comment")]
		].filter(([, value]) => value);
		$("[data-bk-review-details]").replaceChildren(...rows.flatMap(([label, value]) => {
			const dt = document.createElement("dt");
			dt.textContent = label;
			const dd = document.createElement("dd");
			dd.textContent = value;
			return [dt, dd];
		}));
	}
	function render() {
		renderItems();
		renderSummary();
		renderConditional();
		renderSteps();
		if (state.step === 3) renderReview();
	}
	function goTo(step, { scroll = true } = {}) {
		if (step > state.reached) return;
		state.step = step;
		showStepError("");
		summary.classList.remove("is-open");
		$("[data-bk-summary-toggle]").setAttribute("aria-expanded", "false");
		render();
		saveBooking(state);
		if (scroll) {
			const top = root.getBoundingClientRect().top + window.scrollY;
			window.scrollTo({
				top: Math.max(top, 0),
				behavior: "smooth"
			});
			root.querySelector(`#bk-step-${step}`)?.focus({ preventScroll: true });
		}
	}
	function next() {
		if (state.step === 1) {
			if (!selected().length) return showStepError("Choose at least one service.");
			state.reached = Math.max(state.reached, 2);
			return goTo(2);
		}
		if (state.step === 2) {
			if (!validateDetails()) return showStepError("Check the highlighted fields.");
			saveDetails();
			state.reached = 3;
			return goTo(3);
		}
		send();
	}
	function buildPayload() {
		return {
			services: selected().map((it) => ({
				id: it.id,
				name: it.name,
				qty: qtyOf(it),
				price: it.price,
				groupPrice: it.groupPrice,
				groupFrom: it.groupFrom,
				unitPrice: unitPrice(it),
				total: lineTotal(it)
			})),
			estimate: total(),
			personalQuote: hasQuote(),
			details: { ...state.details },
			consent: !!consent?.checked
		};
	}
	const consent = form.querySelector("[data-bk-consent]");
	function checkConsent() {
		const ok = !!consent?.checked;
		setError("consent", !ok);
		consent?.closest(".bk-consent").classList.toggle("is-invalid", !ok);
		if (!ok) consent?.focus();
		return ok;
	}
	function send() {
		if (!checkConsent()) return showStepError("");
		buildPayload();
		clearBooking();
		root.classList.add("is-done");
		done.hidden = false;
		window.scrollTo({
			top: Math.max(root.getBoundingClientRect().top + window.scrollY, 0),
			behavior: "smooth"
		});
		done.focus({ preventScroll: true });
	}
	root.addEventListener("click", (e) => {
		const t = e.target.closest("button, a");
		if (!t || !root.contains(t)) return;
		const item = t.closest("[data-bk-item]");
		if (t.matches("[data-bk-toggle]") && item) {
			const id = item.dataset.id;
			if (state.services[id]) delete state.services[id];
			else state.services[id] = 1;
			showStepError("");
		} else if (t.matches("[data-bk-inc]") && item) {
			const id = item.dataset.id;
			state.services[id] = Math.min((state.services[id] || 1) + 1, MAX_QTY);
		} else if (t.matches("[data-bk-dec]") && item) {
			const id = item.dataset.id;
			state.services[id] = Math.max((state.services[id] || 1) - 1, 1);
		} else if (t.matches("[data-bk-remove]")) {
			delete state.services[t.dataset.bkRemove];
			if (!selected().length && state.step > 1) {
				state.reached = 1;
				goTo(1);
			}
		} else if (t.matches("[data-bk-goto]")) {
			goTo(Number(t.dataset.bkGoto));
			return;
		} else if (t.matches("[data-bk-next]")) {
			next();
			return;
		} else if (t.matches("[data-bk-summary-toggle]")) {
			const open = !summary.classList.contains("is-open");
			summary.classList.toggle("is-open", open);
			t.setAttribute("aria-expanded", String(open));
			return;
		} else return;
		saveBooking(state);
		render();
	});
	form.addEventListener("input", (e) => {
		const el = e.target;
		if (el.matches("[data-bk-consent]")) {
			setError("consent", false);
			el.closest(".bk-consent").classList.remove("is-invalid");
			return;
		}
		if (!el.matches("[data-bk-field]")) return;
		setError(el.name === "phone" || el.name === "email" ? "contact" : el.name, false);
		if (el.name === "visit") setError("postcode", false);
		showStepError("");
		saveDetails();
		if (el.name === "visit") renderConditional();
	});
	form.addEventListener("submit", (e) => e.preventDefault());
	render();
}
document.querySelectorAll("[data-att-request]").forEach(initRequest);
//#endregion
