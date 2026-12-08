import "./main-CkoTed89.min.js";
import "./common-DrbIjwz5.min.js";
import { a as clearBooking, c as saveBooking, n as readCatalog, r as toggleSummary, s as readBooking, t as createCart } from "./catalog-core-TkNZg5qn.min.js";
import { i as initPickers, n as formatDate, r as formatTime, t as sendForm } from "./send-CRCDUwoW.min.js";
//#region src/components/custom/request/request.js
var NEXT_LABELS = {
	1: "Continue",
	2: "Review request",
	3: "Send booking request"
};
var NEXT_SHORT = {
	1: "Continue",
	2: "Review",
	3: "Send request"
};
var MAKEUP_CATS = ["bridal", "makeup"];
var WEDDING_DAY = "bridal-wedding-day";
var TRIAL = "bridal-trial";
function initRequest(root) {
	if (root.dataset.bkInit === "true") return;
	root.dataset.bkInit = "true";
	const form = root.querySelector("[data-bk-form]");
	const panels = [...root.querySelectorAll("[data-bk-panel]")];
	const stepBtns = [...root.querySelectorAll(".request__step")];
	const summary = root.querySelector("[data-bk-summary]");
	const done = root.querySelector("[data-bk-done]");
	const $ = (sel) => root.querySelector(sel);
	const state = readBooking();
	const cart = createCart(readCatalog(root), state);
	const { items, selected, qtyOf, unitPrice, lineTotal, total, hasQuote } = cart;
	const fromUrl = new URLSearchParams(window.location.search).get("add");
	if (fromUrl && items.has(fromUrl) && !state.services[fromUrl]) state.services[fromUrl] = 1;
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
			el.setCustomValidity(on && source ? source.dataset.bkError : "");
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
			const el = visible(form.querySelector(`[name="${first}"]`));
			el?.focus();
			if (el && !el.readOnly) el.reportValidity();
		}
		return !errors.length;
	}
	function renderSummary() {
		cart.renderSummary(summary);
		const review = state.step === 3;
		summary.classList.toggle("is-review", review);
		root.querySelectorAll("[data-bk-review-only]").forEach((el) => {
			el.hidden = !review;
		});
		const nextBtn = $("[data-bk-next]");
		nextBtn.classList.toggle("btn--primary", review);
		nextBtn.classList.toggle("btn--dark", !review);
		root.querySelectorAll("[data-bk-next-label]").forEach((el) => {
			const short = document.createElement("span");
			short.className = "bk-summary__next-short";
			short.textContent = NEXT_SHORT[state.step];
			const full = document.createElement("span");
			full.className = "bk-summary__next-full";
			full.textContent = NEXT_LABELS[state.step];
			el.replaceChildren(short, full);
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
				"I come to you",
				fieldValue("postcode"),
				fieldValue("address")
			].filter(Boolean).join(" · ") : visit === "studio" ? "At mine, by appointment" : ""],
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
		cart.renderRows();
		renderSummary();
		renderConditional();
		renderSteps();
		if (state.step === 3) renderReview();
	}
	function goTo(step, { scroll = true } = {}) {
		if (step > state.reached) return;
		state.step = step;
		showStepError("");
		toggleSummary(summary, $("[data-bk-summary-toggle]"), false);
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
		if (!ok) {
			consent?.focus();
			consent?.reportValidity();
		}
		return ok;
	}
	async function send() {
		if (!checkConsent()) return showStepError("");
		const btn = $("[data-bk-next]");
		if (btn.disabled) return;
		btn.disabled = true;
		btn.setAttribute("aria-busy", "true");
		try {
			if (!(await sendForm("booking", buildPayload(), form))?.ok) throw new Error("not sent");
		} catch {
			return showStepError("Your request wasn’t sent. Please try again or message me on WhatsApp.");
		} finally {
			btn.disabled = false;
			btn.removeAttribute("aria-busy");
		}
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
		if (cart.rowClick(t)) showStepError("");
		else if (t.matches("[data-bk-remove]")) {
			cart.remove(t.dataset.bkRemove);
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
			toggleSummary(summary, t);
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
