//#region node_modules/animejs/dist/modules/core/consts.js
/**
* Anime.js - core - ESM
* @version v4.5.0
* @license MIT
* @copyright 2026 - Julian Garnier
*/
var isBrowser = typeof window !== "undefined";
/** @typedef {Window & {AnimeJS: Array}|null} AnimeJSWindow

/** @type {AnimeJSWindow} */
var win = isBrowser ? window : null;
/** @type {Document|null} */
var doc = isBrowser ? document : null;
/** @enum {Number} */
var valueTypes = {
	NUMBER: 0,
	UNIT: 1,
	COLOR: 2,
	COMPLEX: 3
};
/** @enum {Number} */
var compositionTypes = {
	replace: 0,
	none: 1,
	blend: 2
};
/** @return {void} */
var noop = () => {};
/**
* Anime.js - core - ESM
* @version v4.5.0
* @license MIT
* @copyright 2026 - Julian Garnier
*/
compositionTypes.replace;
var scope = {
	/** @type {Scope} */
	current: null,
	/** @type {Document|DOMTarget} */
	root: doc
};
var globalVersions = {
	version: "4.5.0",
	engine: null
};
if (isBrowser) {
	if (!win.AnimeJS) win.AnimeJS = [];
	win.AnimeJS.push(globalVersions);
}
/**
* Anime.js - core - ESM
* @version v4.5.0
* @license MIT
* @copyright 2026 - Julian Garnier
*/
Date.now;
var isArr = Array.isArray;
/**@param {any} a @return {a is Record<String, any>} */
var isObj = (a) => a && a.constructor === Object;
/**@param {any} a @return {a is Number} */
var isNum = (a) => typeof a === "number" && !isNaN(a);
/**@param {any} a @return {a is String} */
var isStr = (a) => typeof a === "string";
/**@param {any} a @return {a is Function} */
var isFnc = (a) => typeof a === "function";
/**@param {any} a @return {a is undefined} */
var isUnd = (a) => typeof a === "undefined";
//#endregion
//#region node_modules/animejs/dist/modules/core/targets.js
/**
* Anime.js - core - ESM
* @version v4.5.0
* @license MIT
* @copyright 2026 - Julian Garnier
*/
/**
* @import {
*   DOMTarget,
*   DOMTargetsParam,
*   JSTargetsArray,
*   TargetsParam,
*   JSTargetsParam,
*   TargetsArray,
*   DOMTargetsArray,
* } from '../types/index.js'
*/
/**
* @param  {DOMTargetsParam|TargetsParam} v
* @return {NodeList|HTMLCollection}
*/
function getNodeList(v) {
	const n = isStr(v) ? scope.root.querySelectorAll(v) : v;
	if (n instanceof NodeList || n instanceof HTMLCollection) return n;
}
//#endregion
//#region node_modules/animejs/dist/modules/adapters/registry.js
/**
* Anime.js - adapters - ESM
* @version v4.5.0
* @license MIT
* @copyright 2026 - Julian Garnier
*/
//#endregion
//#region node_modules/animejs/dist/modules/core/values.js
/**
* Anime.js - core - ESM
* @version v4.5.0
* @license MIT
* @copyright 2026 - Julian Garnier
*/
/**
* @import {
*   Target,
*   DOMTarget,
*   Tween,
*   TweenPropValue,
*   TweenDecomposedValue,
*   TargetsArray,
* } from '../types/index.js'
*/
/**
* @template T, D
* @param {T|undefined} targetValue
* @param {D} defaultValue
* @return {T|D}
*/
var setValue = (targetValue, defaultValue) => {
	return isUnd(targetValue) ? defaultValue : targetValue;
};
/** @return {TweenDecomposedValue} */
var createDecomposedValueTargetObject = () => {
	return {
		/** @type {valueTypes} */
		t: valueTypes.NUMBER,
		n: 0,
		u: null,
		o: null,
		d: null,
		s: null
	};
};
createDecomposedValueTargetObject();
//#endregion
//#region node_modules/animejs/dist/modules/utils/time.js
/**
* Anime.js - utils - ESM
* @version v4.5.0
* @license MIT
* @copyright 2026 - Julian Garnier
*/
/**
* @template {Tickable | ((...args: any[]) => void) | void} T
* @param  {(...args: any[]) => T} constructor
* @return {(...args: any[]) => T extends void ? () => void : T}
*/
var keepTime = (constructor) => {
	/** @type {Tickable} */
	let tracked;
	return ((...args) => {
		let currentIteration, currentIterationProgress, reversed, alternate, startTime;
		if (tracked) {
			currentIteration = tracked.currentIteration;
			currentIterationProgress = tracked.iterationProgress;
			reversed = tracked.reversed;
			alternate = tracked._alternate;
			startTime = tracked._startTime;
			tracked.revert();
		}
		const cleanup = constructor(...args);
		if (cleanup && !isFnc(cleanup) && cleanup.revert) tracked = cleanup;
		if (!isUnd(currentIterationProgress)) {
			/** @type {Tickable} */ tracked.currentIteration = currentIteration;
			/** @type {Tickable} */ tracked.iterationProgress = (alternate ? !(currentIteration % 2) ? reversed : !reversed : reversed) ? 1 - currentIterationProgress : currentIterationProgress;
			/** @type {Tickable} */ tracked._startTime = startTime;
		}
		return cleanup || noop;
	});
};
//#endregion
//#region node_modules/animejs/dist/modules/text/split.js
/**
* Anime.js - text - ESM
* @version v4.5.0
* @license MIT
* @copyright 2026 - Julian Garnier
*/
/**
* @import {
*   Tickable,
*   DOMTarget,
*   SplitTemplateParams,
*   SplitFunctionValue,
*   TextSplitterParams,
* } from '../types/index.js'
*/
var segmenter = typeof Intl !== "undefined" && Intl.Segmenter;
var valueRgx = /\{value\}/g;
var indexRgx = /\{i\}/g;
var whiteSpaceGroupRgx = /(\s+)/;
var whiteSpaceRgx = /^\s+$/;
var lineType = "line";
var wordType = "word";
var charType = "char";
var dataLine = `data-line`;
/**
* @typedef {Object} Segment
* @property {String} segment
* @property {Boolean} [isWordLike]
*/
/**
* @typedef {Object} Segmenter
* @property {function(String): Iterable<Segment>} segment
*/
/** @type {Segmenter} */
var wordSegmenter = null;
/** @type {Segmenter} */
var graphemeSegmenter = null;
var $splitTemplate = null;
/**
* @param  {Segment} seg
* @return {Boolean}
*/
var isSegmentWordLike = (seg) => {
	return seg.isWordLike || seg.segment === " " || isNum(+seg.segment);
};
/**
* @param {HTMLElement} $el
*/
var setAriaHidden = ($el) => $el.setAttribute("aria-hidden", "true");
/**
* @param {DOMTarget} $el
* @param {String} type
* @return {Array<HTMLElement>}
*/
var getAllTopLevelElements = ($el, type) => [...$el.querySelectorAll(`[data-${type}]:not([data-${type}] [data-${type}])`)];
var debugColors = {
	line: "#00D672",
	word: "#FF4B4B",
	char: "#5A87FF"
};
/**
* @param {HTMLElement} $el
*/
var filterEmptyElements = ($el) => {
	if (!$el.childElementCount && !$el.textContent.trim()) {
		const $parent = $el.parentElement;
		$el.remove();
		if ($parent) filterEmptyElements($parent);
	}
};
/**
* @param {HTMLElement} $el
* @param {Number} lineIndex
* @param {Set<HTMLElement|Node>} bin
* @returns {Set<HTMLElement|Node>}
*/
var filterLineElements = ($el, lineIndex, bin) => {
	const dataLineAttr = $el.getAttribute(dataLine);
	if (dataLineAttr !== null && +dataLineAttr !== lineIndex || $el.tagName === "BR") {
		bin.add($el);
		const prev = $el.previousSibling;
		const next = $el.nextSibling;
		if (prev && prev.nodeType === 3 && whiteSpaceRgx.test(prev.textContent)) bin.add(prev);
		if (next && next.nodeType === 3 && whiteSpaceRgx.test(next.textContent)) bin.add(next);
	}
	let i = $el.childElementCount;
	while (i--) filterLineElements($el.children[i], lineIndex, bin);
	return bin;
};
/**
* @param  {'line'|'word'|'char'} type
* @param  {SplitTemplateParams} params
* @return {String}
*/
var generateTemplate = (type, params = {}) => {
	let template = ``;
	if (!params) params = {};
	const classString = isStr(params.class) ? ` class="${params.class}"` : "";
	const cloneType = setValue(params.clone, false);
	const wrapType = setValue(params.wrap, false);
	const overflow = wrapType ? wrapType === true ? "clip" : wrapType : cloneType ? "clip" : false;
	if (wrapType) template += `<span${overflow ? ` style="overflow:${overflow};"` : ""}>`;
	template += `<span${classString}${cloneType ? ` style="position:relative;"` : ""} data-${type}="{i}">`;
	if (cloneType) {
		const left = cloneType === "left" ? "-100%" : cloneType === "right" ? "100%" : "0";
		const top = cloneType === "top" ? "-100%" : cloneType === "bottom" ? "100%" : "0";
		template += `<span>{value}</span>`;
		template += `<span inert style="position:absolute;top:${top};left:${left};white-space:nowrap;">{value}</span>`;
	} else template += `{value}`;
	template += `</span>`;
	if (wrapType) template += `</span>`;
	return template;
};
/**
* @param  {String|SplitFunctionValue} htmlTemplate
* @param  {Array<HTMLElement>} store
* @param  {Node|HTMLElement} node
* @param  {DocumentFragment} $parentFragment
* @param  {'line'|'word'|'char'} type
* @param  {Boolean} debug
* @param  {Number} lineIndex
* @param  {Number} [wordIndex]
* @param  {Number} [charIndex]
* @return {HTMLElement}
*/
var processHTMLTemplate = (htmlTemplate, store, node, $parentFragment, type, debug, lineIndex, wordIndex, charIndex) => {
	const isLine = type === lineType;
	const isChar = type === charType;
	const className = `_${type}_`;
	const template = isFnc(htmlTemplate) ? htmlTemplate(node) : htmlTemplate;
	const displayStyle = isLine ? "block" : "inline-block";
	$splitTemplate.innerHTML = template.replace(valueRgx, `<i class="${className}"></i>`).replace(indexRgx, `${isChar ? charIndex : isLine ? lineIndex : wordIndex}`);
	const $content = $splitTemplate.content;
	const $highestParent = $content.firstElementChild;
	const $split = $content.querySelector(`[data-${type}]`) || $highestParent;
	const $replacables = $content.querySelectorAll(`i.${className}`);
	const replacablesLength = $replacables.length;
	if (replacablesLength) {
		$highestParent.style.display = displayStyle;
		$split.style.display = displayStyle;
		$split.setAttribute(dataLine, `${lineIndex}`);
		if (!isLine) {
			$split.setAttribute("data-word", `${wordIndex}`);
			if (isChar) $split.setAttribute("data-char", `${charIndex}`);
		}
		let i = replacablesLength;
		while (i--) {
			const $replace = $replacables[i];
			const $closestParent = $replace.parentElement;
			$closestParent.style.display = displayStyle;
			if (isLine) $closestParent.innerHTML = node.innerHTML;
			else $closestParent.replaceChild(node.cloneNode(true), $replace);
		}
		store.push($split);
		$parentFragment.appendChild($content);
	} else console.warn(`The expression "{value}" is missing from the provided template.`);
	if (debug) $highestParent.style.outline = `1px dotted ${debugColors[type]}`;
	return $highestParent;
};
/**
* A class that splits text into words and wraps them in span elements while preserving the original HTML structure.
* @class
*/
var TextSplitter = class {
	/**
	* @param  {Element|NodeList|String|Array<Element>} target
	* @param  {TextSplitterParams} [parameters]
	*/
	constructor(target, parameters = {}) {
		if (!wordSegmenter) wordSegmenter = segmenter ? new segmenter([], { granularity: wordType }) : { segment: (text) => {
			const segments = [];
			const words = text.split(whiteSpaceGroupRgx);
			for (let i = 0, l = words.length; i < l; i++) {
				const segment = words[i];
				segments.push({
					segment,
					isWordLike: !whiteSpaceRgx.test(segment)
				});
			}
			return segments;
		} };
		if (!graphemeSegmenter) graphemeSegmenter = segmenter ? new segmenter([], { granularity: "grapheme" }) : { segment: (text) => [...text].map((char) => ({ segment: char })) };
		if (!$splitTemplate && isBrowser) $splitTemplate = doc.createElement("template");
		if (scope.current) scope.current.register(this);
		const { words, chars, lines, accessible, includeSpaces, debug } = parameters;
		const $target = (target = isArr(target) ? target[0] : target) && target.nodeType ? target : (getNodeList(target) || [])[0];
		const lineParams = lines === true ? {} : lines;
		const wordParams = words === true || isUnd(words) ? {} : words;
		const charParams = chars === true ? {} : chars;
		this.debug = setValue(debug, false);
		this.includeSpaces = setValue(includeSpaces, false);
		this.accessible = setValue(accessible, true);
		this.linesOnly = lineParams && !wordParams && !charParams;
		/** @type {String|false|SplitFunctionValue} */
		this.lineTemplate = isObj(lineParams) ? generateTemplate(lineType, lineParams) : lineParams;
		/** @type {String|false|SplitFunctionValue} */
		this.wordTemplate = isObj(wordParams) || this.linesOnly ? generateTemplate(wordType, wordParams) : wordParams;
		/** @type {String|false|SplitFunctionValue} */
		this.charTemplate = isObj(charParams) ? generateTemplate(charType, charParams) : charParams;
		this.$target = $target;
		this.html = $target && $target.innerHTML;
		this.lines = [];
		this.words = [];
		this.chars = [];
		this.effects = [];
		this.effectsCleanups = [];
		this.cache = null;
		this.ready = false;
		this.width = 0;
		this.resizeTimeout = null;
		const handleSplit = () => this.html && (lineParams || wordParams || charParams) && this.split();
		this.resizeObserver = new ResizeObserver(() => {
			clearTimeout(this.resizeTimeout);
			this.resizeTimeout = setTimeout(() => {
				const currentWidth = $target.offsetWidth;
				if (currentWidth === this.width) return;
				this.width = currentWidth;
				handleSplit();
			}, 150);
		});
		if (this.lineTemplate && !this.ready) doc.fonts.ready.then(handleSplit);
		else handleSplit();
		$target ? this.resizeObserver.observe($target) : console.warn("No Text Splitter target found.");
	}
	/**
	* @param  {(...args: any[]) => Tickable | (() => void) | void} effect
	* @return this
	*/
	addEffect(effect) {
		if (!isFnc(effect)) {
			console.warn("Effect must return a function.");
			return this;
		}
		const refreshableEffect = keepTime(effect);
		this.effects.push(refreshableEffect);
		if (this.ready) this.effectsCleanups[this.effects.length - 1] = refreshableEffect(this);
		return this;
	}
	revert() {
		clearTimeout(this.resizeTimeout);
		this.lines.length = this.words.length = this.chars.length = 0;
		this.resizeObserver.disconnect();
		this.effectsCleanups.forEach((cleanup) => isFnc(cleanup) ? cleanup(this) : cleanup.revert && cleanup.revert());
		this.$target.innerHTML = this.html;
		return this;
	}
	/**
	* Recursively processes a node and its children
	* @param {Node} node
	*/
	splitNode(node) {
		const wordTemplate = this.wordTemplate;
		const charTemplate = this.charTemplate;
		const includeSpaces = this.includeSpaces;
		const debug = this.debug;
		const nodeType = node.nodeType;
		if (nodeType === 3) {
			const nodeText = node.nodeValue;
			if (nodeText.trim()) {
				const tempWords = [];
				const words = this.words;
				const chars = this.chars;
				const wordSegments = wordSegmenter.segment(nodeText);
				const $wordsFragment = doc.createDocumentFragment();
				let prevSeg = null;
				for (const wordSegment of wordSegments) {
					const segment = wordSegment.segment;
					const isWordLike = isSegmentWordLike(wordSegment);
					if (!prevSeg || isWordLike && prevSeg && isSegmentWordLike(prevSeg)) tempWords.push(segment);
					else {
						const lastWordIndex = tempWords.length - 1;
						const lastWord = tempWords[lastWordIndex];
						if (!whiteSpaceGroupRgx.test(lastWord) && !whiteSpaceGroupRgx.test(segment)) tempWords[lastWordIndex] += segment;
						else tempWords.push(segment);
					}
					prevSeg = wordSegment;
				}
				for (let i = 0, l = tempWords.length; i < l; i++) {
					const word = tempWords[i];
					if (!word.trim()) {
						if (i && includeSpaces) continue;
						$wordsFragment.appendChild(doc.createTextNode(word));
					} else {
						const nextWord = tempWords[i + 1];
						const hasWordFollowingSpace = includeSpaces && nextWord && !nextWord.trim();
						const wordToProcess = word;
						const charSegments = charTemplate ? graphemeSegmenter.segment(wordToProcess) : null;
						const $charsFragment = charTemplate ? doc.createDocumentFragment() : doc.createTextNode(hasWordFollowingSpace ? word + "\xA0" : word);
						if (charTemplate) {
							const charSegmentsArray = [...charSegments];
							for (let j = 0, jl = charSegmentsArray.length; j < jl; j++) {
								const charSegment = charSegmentsArray[j];
								const charText = j === jl - 1 && hasWordFollowingSpace ? charSegment.segment + "\xA0" : charSegment.segment;
								processHTMLTemplate(charTemplate, chars, doc.createTextNode(charText), $charsFragment, charType, debug, -1, words.length, chars.length);
							}
						}
						if (wordTemplate) processHTMLTemplate(wordTemplate, words, $charsFragment, $wordsFragment, wordType, debug, -1, words.length, chars.length);
						else if (charTemplate) $wordsFragment.appendChild($charsFragment);
						else $wordsFragment.appendChild(doc.createTextNode(word));
						if (hasWordFollowingSpace) i++;
					}
				}
				node.parentNode.replaceChild($wordsFragment, node);
			}
		} else if (nodeType === 1) {
			const childNodes = [...node.childNodes];
			for (let i = 0, l = childNodes.length; i < l; i++) this.splitNode(childNodes[i]);
		}
	}
	/**
	* @param {Boolean} clearCache
	* @return {this}
	*/
	split(clearCache = false) {
		const $el = this.$target;
		const isCached = !!this.cache && !clearCache;
		const lineTemplate = this.lineTemplate;
		const wordTemplate = this.wordTemplate;
		const charTemplate = this.charTemplate;
		const fontsReady = doc.fonts.status !== "loading";
		const canSplitLines = lineTemplate && fontsReady;
		this.ready = !lineTemplate || fontsReady;
		if (canSplitLines || clearCache) this.effectsCleanups.forEach((cleanup) => isFnc(cleanup) && cleanup(this));
		if (!isCached) {
			if (clearCache) {
				$el.innerHTML = this.html;
				this.words.length = this.chars.length = 0;
			}
			this.splitNode($el);
			this.cache = $el.innerHTML;
		}
		if (canSplitLines) {
			if (isCached) $el.innerHTML = this.cache;
			this.lines.length = 0;
			if (wordTemplate) this.words = getAllTopLevelElements($el, wordType);
		}
		if (charTemplate && (canSplitLines || wordTemplate)) this.chars = getAllTopLevelElements($el, charType);
		const elementsArray = this.words.length ? this.words : this.chars;
		let y, linesCount = 0;
		for (let i = 0, l = elementsArray.length; i < l; i++) {
			const $el = elementsArray[i];
			const { top, height } = $el.getBoundingClientRect();
			if (!isUnd(y) && top - y > height * .5) linesCount++;
			$el.setAttribute(dataLine, `${linesCount}`);
			const nested = $el.querySelectorAll(`[${dataLine}]`);
			let c = nested.length;
			while (c--) nested[c].setAttribute(dataLine, `${linesCount}`);
			y = top;
		}
		if (canSplitLines) {
			const linesFragment = doc.createDocumentFragment();
			const parents = /* @__PURE__ */ new Set();
			const clones = [];
			for (let lineIndex = 0; lineIndex < linesCount + 1; lineIndex++) {
				const $clone = $el.cloneNode(true);
				filterLineElements($clone, lineIndex, /* @__PURE__ */ new Set()).forEach(($el) => {
					const $parent = $el.parentNode;
					if ($parent) {
						if ($el.nodeType === 1) parents.add($parent);
						$parent.removeChild($el);
					}
				});
				clones.push($clone);
			}
			parents.forEach(filterEmptyElements);
			for (let cloneIndex = 0, clonesLength = clones.length; cloneIndex < clonesLength; cloneIndex++) processHTMLTemplate(lineTemplate, this.lines, clones[cloneIndex], linesFragment, lineType, this.debug, cloneIndex);
			$el.innerHTML = "";
			$el.appendChild(linesFragment);
			if (wordTemplate) this.words = getAllTopLevelElements($el, wordType);
			if (charTemplate) this.chars = getAllTopLevelElements($el, charType);
		}
		if (this.linesOnly) {
			const words = this.words;
			let w = words.length;
			while (w--) {
				const $word = words[w];
				$word.replaceWith($word.textContent);
			}
			words.length = 0;
		}
		if (this.accessible && (canSplitLines || !isCached)) {
			const $accessible = doc.createElement("span");
			$accessible.style.cssText = `position:absolute;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);width:1px;height:1px;white-space:nowrap;`;
			$accessible.innerHTML = this.html;
			$el.insertBefore($accessible, $el.firstChild);
			this.lines.forEach(setAriaHidden);
			this.words.forEach(setAriaHidden);
			this.chars.forEach(setAriaHidden);
		}
		this.width = $el.offsetWidth;
		if (canSplitLines || clearCache) this.effects.forEach((effect, i) => this.effectsCleanups[i] = effect(this));
		return this;
	}
	refresh() {
		this.split(true);
	}
};
/**
* @param  {Element|NodeList|String|Array<Element>} target
* @param  {TextSplitterParams} [parameters]
* @return {TextSplitter}
*/
var splitText = (target, parameters) => new TextSplitter(target, parameters);
//#endregion
//#region src/components/effects/splittext/_config.js
var _config_default = {
	mode: "words",
	mask: true,
	duration: .85,
	stagger: .05,
	delay: 0,
	distance: "-140%",
	ease: "cubic-bezier(.22, .89, .34, .96)",
	breakpoints: [{
		maxWidth: 680.98,
		stagger: .02
	}]
};
//#endregion
//#region src/components/effects/splittext/splittext.js
var MODES = {
	lines: {
		part: "line",
		params: (wrap) => ({ lines: { wrap } })
	},
	words: {
		part: "word",
		params: (wrap) => ({ words: { wrap } })
	},
	chars: {
		part: "char",
		params: (wrap) => ({
			words: true,
			chars: { wrap }
		})
	},
	both: {
		part: "word",
		params: (wrap) => ({
			lines: { wrap },
			words: true
		})
	}
};
var VARS = [
	"duration",
	"stagger",
	"delay",
	"distance",
	"ease"
];
function settings() {
	const { breakpoints = [], ...base } = _config_default;
	const match = breakpoints.find((bp) => window.innerWidth <= bp.maxWidth);
	if (!match) return base;
	const { maxWidth, ...override } = match;
	return {
		...base,
		...override
	};
}
function applyVars(el, s) {
	for (const key of VARS) {
		let value = el.dataset[`split${key[0].toUpperCase()}${key.slice(1)}`] ?? s[key];
		if (typeof value === "number" || /^-?[\d.]+$/.test(value)) value = key === "distance" ? `${value}px` : `${value}s`;
		el.style.setProperty(`--split-${key}`, value);
	}
}
function initSplitText(el) {
	if (el.dataset.splitInit === "true") return;
	el.dataset.splitInit = "true";
	const s = settings();
	const { part, params } = MODES[MODES[el.dataset.attSplittext] ? el.dataset.attSplittext : s.mode];
	el.dataset.splitPart = part;
	applyVars(el, s);
	splitText(el, params(s.mask ? "clip" : false)).addEffect((split) => {
		split[`${part}s`].forEach((node, index) => node.style.setProperty("--index", index));
		el.classList.add("is-split");
	});
}
document.querySelectorAll("[data-att-splittext]").forEach(initSplitText);
//#endregion
//#region src/js/common/lazy-module.js
var observers = /* @__PURE__ */ new Map();
var started = /* @__PURE__ */ new WeakMap();
function getObserver(rootMargin) {
	if (!observers.has(rootMargin)) {
		const pending = /* @__PURE__ */ new WeakMap();
		const io = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				io.unobserve(entry.target);
				const loads = pending.get(entry.target) || [];
				pending.delete(entry.target);
				loads.forEach((load) => load(entry.target));
			}
		}, { rootMargin });
		observers.set(rootMargin, {
			io,
			pending
		});
	}
	return observers.get(rootMargin);
}
function toElements(targets) {
	if (typeof targets === "string") return [...document.querySelectorAll(targets)];
	if (targets instanceof Element) return [targets];
	return [...targets || []];
}
function lazyModule(targets, load, { rootMargin = "500px 0px" } = {}) {
	for (const el of toElements(targets)) {
		const done = started.get(el) || /* @__PURE__ */ new Set();
		if (done.has(load)) continue;
		done.add(load);
		started.set(el, done);
		if (!("IntersectionObserver" in window)) {
			load(el);
			continue;
		}
		const { io, pending } = getObserver(el.dataset.lazyMargin || rootMargin);
		pending.set(el, [...pending.get(el) || [], load]);
		io.observe(el);
	}
}
//#endregion
//#region src/components/effects/image-trail/_config.js
var TRAIL = {
	images: [
		"" + new URL("../assets/img/trail/work-bridal.webp", import.meta.url).href,
		"" + new URL("../assets/img/trail/work-evening.webp", import.meta.url).href,
		"" + new URL("../assets/img/trail/work-photoshoot.webp", import.meta.url).href,
		"" + new URL("../assets/img/trail/work-softglam.webp", import.meta.url).href,
		"" + new URL("../assets/img/trail/yana-editorial.webp", import.meta.url).href,
		"" + new URL("../assets/img/trail/yana-look-2.webp", import.meta.url).href,
		"" + new URL("../assets/img/trail/kit-flatlay.webp", import.meta.url).href,
		"" + new URL("../assets/img/trail/london.webp", import.meta.url).href
	],
	size: 190,
	aspect: 1.1,
	threshold: 80,
	show: .4,
	lifetime: .4,
	exitScale: .2,
	lerp: .1,
	ignore: "a, button, .btn"
};
var TRAIL_TOUCH = {
	enabled: false,
	enter: .3,
	exit: .7,
	burst: 3,
	burstSpread: 60,
	burstStagger: .07,
	size: "clamp(120px, 34vw, 190px)",
	threshold: 110,
	ignore: "a, button, .btn, input, textarea, select, label, summary, [data-att-menu]"
};
//#endregion
//#region \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep, importerUrl) {
	return new URL(dep, importerUrl).href;
};
var seen = {};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		const links = document.getElementsByTagName("link");
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		promise = allSettled(deps.map((dep) => {
			dep = assetsURL(dep, importerUrl);
			if (dep in seen) return;
			seen[dep] = true;
			const isCss = dep.endsWith(".css");
			const cssSelector = isCss ? "[rel=\"stylesheet\"]" : "";
			if (!!importerUrl) for (let i = links.length - 1; i >= 0; i--) {
				const link = links[i];
				if (link.href === dep && (!isCss || link.rel === "stylesheet")) return;
			}
			else if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) return;
			const link = document.createElement("link");
			link.rel = isCss ? "stylesheet" : scriptRel;
			if (!isCss) link.as = "script";
			link.crossOrigin = "";
			link.href = dep;
			if (cspNonce) link.setAttribute("nonce", cspNonce);
			document.head.appendChild(link);
			if (isCss) return new Promise((res, rej) => {
				link.addEventListener("load", res);
				link.addEventListener("error", () => rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`)));
			});
		}));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
//#endregion
//#region src/components/custom/cta/cta.js
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var hasMouse = window.matchMedia("(any-hover: hover) and (pointer: fine)").matches;
if (!reduced && (hasMouse || TRAIL_TOUCH.enabled)) lazyModule("[data-att-cta]", (section) => __vitePreload(async () => {
	const { mountImageTrail } = await import("./_image-trail.min.js");
	return { mountImageTrail };
}, [], import.meta.url).then(({ mountImageTrail }) => mountImageTrail(section, hasMouse ? TRAIL : {
	...TRAIL,
	touch: TRAIL_TOUCH
})), { rootMargin: "500px 0px" });
//#endregion
export { lazyModule as n, __vitePreload as t };
