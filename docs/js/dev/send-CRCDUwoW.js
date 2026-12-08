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
	if (display.tagName === "INPUT") display.setAttribute("role", "combobox");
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
	const DEFAULT_HOUR = 1;
	const DEFAULT_MINUTE = 0;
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
		tm.hour = m === null ? DEFAULT_HOUR : Math.floor(m / 60);
		tm.minute = m === null ? DEFAULT_MINUTE : m % 60;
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
		const item = list.querySelector("[aria-selected=\"true\"]") || list.firstElementChild;
		item?.focus({ preventScroll: true });
		if (item) list.scrollTop = Math.max(item.offsetTop - list.firstElementChild.offsetTop - item.offsetHeight, 0);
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
//#region src/components/forms/send/send.js
var DEMO_DELAY = 700;
var api = document.querySelector("meta[name=\"mua-forms\"]")?.content || "";
var FORMS = "[data-ask-form], [data-bk-form]";
var TRAP = "website";
var REFRESH = 1800 * 1e3;
var STALE = 1500 * 1e3;
var MIN_AGE = 2100;
var token = "";
var issued = 0;
var pending = null;
function refresh() {
	if (!pending) pending = fetch(`${api}token`, {
		method: "POST",
		credentials: "same-origin"
	}).then((r) => r.ok ? r.json() : null).then((j) => {
		if (j?.t) {
			token = j.t;
			issued = Date.now();
		}
	}).catch(() => {}).finally(() => {
		pending = null;
	});
	return pending;
}
var stale = () => !token || Date.now() - issued > STALE;
function addTrap(form) {
	if (form.querySelector(`[name="${TRAP}"]`)) return;
	const box = document.createElement("div");
	box.setAttribute("aria-hidden", "true");
	box.style.cssText = "position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important";
	const input = document.createElement("input");
	input.type = "text";
	input.name = TRAP;
	input.tabIndex = -1;
	input.autocomplete = "off";
	box.append(input);
	form.append(box);
}
if (api) {
	document.querySelectorAll(FORMS).forEach(addTrap);
	refresh();
	setInterval(refresh, REFRESH);
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden && stale()) refresh();
	});
	document.addEventListener("focusin", (e) => {
		if (e.target.closest?.(FORMS) && stale()) refresh();
	});
}
async function sendForm(type, payload, form) {
	const result = await post(type, payload, form);
	if (result.ok) document.dispatchEvent(new CustomEvent("mua:sent", { detail: { form: type } }));
	return result;
}
async function post(type, payload, form) {
	if (!api) {
		await new Promise((resolve) => setTimeout(resolve, DEMO_DELAY));
		return {
			ok: true,
			type,
			payload
		};
	}
	if (stale()) await refresh();
	if (!token) return {
		ok: false,
		code: "token"
	};
	const wait = issued + MIN_AGE - Date.now();
	if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
	const body = {
		...payload,
		token,
		[TRAP]: form?.querySelector(`[name="${TRAP}"]`)?.value || ""
	};
	token = "";
	try {
		const res = await fetch(`${api}${type}`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "same-origin",
			body: JSON.stringify(body)
		});
		const data = await res.json().catch(() => null);
		return {
			ok: res.ok && data?.ok === true,
			code: data?.code
		};
	} catch {
		return {
			ok: false,
			code: "network"
		};
	} finally {
		refresh();
	}
}
//#endregion
export { initPickers as i, formatDate as n, formatTime as r, sendForm as t };
