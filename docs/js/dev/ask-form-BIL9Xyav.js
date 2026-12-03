import { i as initPickers, t as sendForm } from "./send-D_GHnmgv.min.js";
//#region \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
//#endregion
//#region src/components/custom/ask-form/ask-form.js
var ask_form_exports = /* @__PURE__ */ __exportAll({ initAskForm: () => initAskForm });
var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var isPhone = (v) => /^[+\d][\d\s().-]*$/.test(v) && v.replace(/\D/g, "").length >= 7;
function initAskForm(scope, { service = "" } = {}) {
	const form = scope.matches?.("[data-ask-form]") ? scope : scope.querySelector("[data-ask-form]");
	if (!form || form.dataset.askInit === "true") return form;
	form.dataset.askInit = "true";
	initPickers(form);
	const select = form.elements.service;
	if (service && select && !select.value && [...select.options].some((o) => o.value === service)) select.value = service;
	const sendError = form.querySelector("[data-ask-send-error]");
	const submit = form.querySelector("[data-ask-submit]");
	const success = form.querySelector("[data-ask-success]");
	const value = (name) => (form.elements[name]?.value || "").trim();
	function setError(el, on) {
		const id = `${el.id}-err`;
		let msg = form.querySelector(`#${id}`);
		if (!msg && on) {
			msg = document.createElement("p");
			msg.className = "field__error";
			msg.id = id;
			el.closest(".field, .bk-consent").append(msg);
		}
		if (msg) {
			msg.textContent = el.dataset.askError;
			msg.hidden = !on;
		}
		el.closest(".bk-consent")?.classList.toggle("is-invalid", on);
		if (on) {
			el.setAttribute("aria-invalid", "true");
			el.setAttribute("aria-describedby", id);
			el.setCustomValidity(el.dataset.askError);
		} else {
			el.removeAttribute("aria-invalid");
			el.removeAttribute("aria-describedby");
			el.setCustomValidity("");
		}
	}
	function validate() {
		const contact = value("contact");
		const checks = [
			[form.elements.name, !!value("name")],
			[form.elements.contact, !!contact && (EMAIL.test(contact) || isPhone(contact))],
			[form.elements.message, !!value("message")],
			[form.elements.consent, form.elements.consent.checked]
		];
		checks.forEach(([el, ok]) => setError(el, !ok));
		const first = checks.find(([, ok]) => !ok)?.[0];
		if (first) {
			first.focus();
			first.reportValidity();
		}
		return !first;
	}
	function payload() {
		return {
			name: value("name"),
			contact: value("contact"),
			service: value("service"),
			date: value("date"),
			location: value("location"),
			message: value("message"),
			page: window.location.pathname.split("/").pop() || "index.html",
			consent: form.elements.consent.checked
		};
	}
	form.addEventListener("input", (e) => {
		if (e.target.matches("[data-ask-error]")) setError(e.target, false);
		sendError.hidden = true;
	});
	form.addEventListener("submit", async (e) => {
		e.preventDefault();
		if (submit.disabled || !validate()) return;
		submit.disabled = true;
		submit.setAttribute("aria-busy", "true");
		sendError.hidden = true;
		try {
			if (!(await sendForm("question", payload()))?.ok) throw new Error("not sent");
			form.classList.add("is-sent");
			success.focus();
		} catch {
			sendError.hidden = false;
		} finally {
			submit.disabled = false;
			submit.removeAttribute("aria-busy");
		}
	});
	form.querySelector("[data-ask-again]")?.addEventListener("click", () => {
		form.reset();
		form.querySelector("[data-picker-clear]")?.setAttribute("hidden", "");
		form.querySelector(".picker__icon")?.removeAttribute("hidden");
		form.classList.remove("is-sent");
		form.elements.name.focus();
	});
	return form;
}
document.querySelectorAll("[data-att-ask-form]").forEach((section) => initAskForm(section));
//#endregion
export { ask_form_exports as t };
