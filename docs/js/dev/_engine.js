//#region src/components/custom/arc-gallery/_engine.js
var SEGMENTS_X = 32;
var SEGMENTS_Y = 24;
var INTRO_SECONDS = 1.4;
var WORLD_HEIGHT = 16.57;
var STEPS = {
	ArrowRight: 1,
	ArrowDown: 1,
	ArrowLeft: -1,
	ArrowUp: -1
};
var VERTEX = `#version 300 es
in vec2 aPosition;
uniform vec2 uResolution;
uniform vec2 uCenter;
uniform vec2 uSize;
uniform float uAngle;
uniform float uPad;
uniform float uWave;
uniform float uWaveTime;
uniform float uFocal;
out vec2 vLocal;
void main() {
  vec2 local = aPosition * (uSize + 2.0 * uPad);
  vec2 unit = local / max(uSize, vec2(1.0));
  float z = uWave * (sin(unit.x * 4.0 + uWaveTime) + cos(unit.y * 2.0 + uWaveTime)) * 0.5;
  float depth = uFocal / max(uFocal - z, 1.0);
  float c = cos(uAngle);
  float s = sin(uAngle);
  vec2 turned = vec2(c * local.x - s * local.y, s * local.x + c * local.y);
  vLocal = local;
  gl_Position = vec4((uCenter + turned * depth) / (uResolution * 0.5), 0.0, 1.0);
}`;
var FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uSize;
uniform float uRadius;
uniform float uImageAspect;
uniform float uReady;
uniform vec3 uPlaceholder;
uniform float uGray;
uniform float uDim;
uniform float uAlpha;
uniform float uRing;
uniform vec3 uRingColor;
uniform float uRingWidth;
uniform float uRingGap;
uniform float uFade;
uniform float uShadow;
uniform float uBlur;
uniform vec2 uShadowOffset;
in vec2 vLocal;
out vec4 outColor;

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

float edgeFade() {
  if (uFade <= 0.0) return 1.0;
  float u = gl_FragCoord.x / uResolution.x;
  return smoother(u / uFade) * smoother((1.0 - u) / uFade);
}

void main() {
  vec2 extent = uSize * 0.5;
  if (uShadow > 0.0) {
    float d = roundBox(vLocal - uShadowOffset, extent, uRadius);
    float a = uShadow * (1.0 - smoothstep(-uBlur, uBlur, d)) * uAlpha * edgeFade();
    outColor = vec4(0.0, 0.0, 0.0, a);
    return;
  }
  float d = roundBox(vLocal, extent, uRadius);
  float pixel = max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
  float cover = clamp(0.5 - d / pixel, 0.0, 1.0);
  vec2 uv = vLocal / uSize + 0.5;
  float aspect = uSize.x / uSize.y;
  vec2 crop = aspect > uImageAspect ? vec2(1.0, uImageAspect / aspect) : vec2(aspect / uImageAspect, 1.0);
  vec3 image = texture(uTexture, (uv - 0.5) * crop + 0.5).rgb;
  vec3 color = mix(uPlaceholder, image, uReady);
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color, vec3(luma), uGray) * (1.0 - uDim);
  float body = cover * mix(0.08, 1.0, uReady);
  float band = abs(d - uRingGap - uRingWidth * 0.5) - uRingWidth * 0.5;
  float ring = clamp(0.5 - band / pixel, 0.0, 1.0) * uRing;
  vec4 card = vec4(color * body, body);
  vec4 outline = vec4(uRingColor * ring, ring);
  outColor = (card + outline * (1.0 - card.a)) * uAlpha * edgeFade();
}`;
var clamp = (value, min, max) => Math.min(max, Math.max(min, value));
var mix = (a, b, t) => a + (b - a) * t;
var ease = (value) => value * value * (3 - 2 * value);
var wrap = (value, length) => (value % length + length) % length;
var compile = (gl, type, source) => {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
	gl.deleteShader(shader);
	return null;
};
var link = (gl) => {
	const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
	const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
	const program = gl.createProgram();
	if (!vertex || !fragment || !program) return null;
	gl.attachShader(program, vertex);
	gl.attachShader(program, fragment);
	gl.bindAttribLocation(program, 0, "aPosition");
	gl.linkProgram(program);
	gl.deleteShader(vertex);
	gl.deleteShader(fragment);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		gl.deleteProgram(program);
		return null;
	}
	const uniforms = {};
	const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
	for (let i = 0; i < count; i++) {
		const info = gl.getActiveUniform(program, i);
		if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
	}
	return {
		program,
		uniforms
	};
};
function readItems(root) {
	return [...root.querySelectorAll("[data-arc-list] img")].map((img) => {
		const url = ([...img.closest("picture")?.querySelectorAll("source[srcset]") || []].find((item) => !item.media || window.matchMedia(item.media).matches)?.getAttribute("srcset") || "").trim().split(/\s+/)[0] || img.getAttribute("src");
		if (!url) return null;
		return {
			image: new URL(url, document.baseURI).href,
			text: img.dataset.title || "",
			alt: img.alt || ""
		};
	}).filter(Boolean);
}
function normalize(config, items) {
	return {
		items,
		bend: Number(config.bend) || 0,
		borderRadius: clamp(config.borderRadius, 0, .5),
		scrollSpeed: Math.max(0, config.scrollSpeed),
		scrollEase: clamp(config.scrollEase, .001, 1),
		itemSize: clamp(config.itemSize, .2, 2),
		itemAspect: clamp(config.itemAspect, .2, 5),
		gap: Math.max(0, config.gap),
		wave: Math.max(0, config.wave),
		fadeEdges: clamp(config.fadeEdges, 0, .5),
		shadow: clamp(config.shadow, 0, 1),
		grayscale: Boolean(config.grayscale),
		showTitles: config.showTitles !== false,
		snap: config.snap !== false,
		autoScroll: Number(config.autoScroll) || 0,
		wheelVertical: Boolean(config.wheelVertical),
		touchAngle: clamp(Number(config.touchAngle ?? 45), 0, 89),
		openOnClick: config.openOnClick !== false,
		intro: config.intro !== false,
		dpr: Number(config.dpr) || 0
	};
}
var el = (tag, className, attrs = {}) => {
	const node = document.createElement(tag);
	if (className) node.className = className;
	Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
	return node;
};
function mountArcGallery(root, config) {
	const container = root.querySelector("[data-arc-stage]");
	const items = readItems(root);
	if (!container || !items.length) return false;
	const canvas = el("canvas", "arc-gallery__canvas", { "aria-hidden": "true" });
	const gl = canvas.getContext("webgl2", {
		alpha: true,
		premultipliedAlpha: true,
		antialias: false,
		depth: false,
		stencil: false
	});
	if (!gl) return false;
	const program = link(gl);
	if (!program) return false;
	const u = program.uniforms;
	const resolveSettings = () => {
		const width = window.innerWidth;
		const override = (config.breakpoints || []).find((bp) => width <= bp.maxWidth) || {};
		return normalize({
			...config,
			...override
		}, items);
	};
	const s = resolveSettings();
	const count = items.length;
	const label = (item) => item.text || item.alt || "Image";
	const labelLayer = el("div", "arc-gallery__labels", { "aria-hidden": "true" });
	const closeButton = el("button", "arc-gallery__close", {
		type: "button",
		"data-arc-close": "",
		tabindex: "-1",
		"aria-label": "Close image"
	});
	closeButton.innerHTML = "<svg width=\"18\" height=\"18\" viewBox=\"0 0 18 18\" fill=\"none\" aria-hidden=\"true\"><path d=\"M4 4l10 10M14 4L4 14\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>";
	const buttonList = el("ul", "arc-gallery__sr", { "data-arc-buttons": "" });
	const buttons = items.map((item, index) => {
		const li = el("li");
		const button = el("button", "", {
			type: "button",
			tabindex: index === 0 ? "0" : "-1",
			"aria-label": `${label(item)}, ${index + 1} of ${count}`
		});
		button.textContent = label(item);
		li.append(button);
		buttonList.append(li);
		return button;
	});
	const live = el("div", "arc-gallery__sr", { "aria-live": "polite" });
	container.setAttribute("role", "region");
	container.setAttribute("aria-roledescription", "carousel");
	container.append(canvas, labelLayer, closeButton, buttonList, live);
	const setActiveUI = (index) => {
		buttons.forEach((button, i) => {
			button.tabIndex = i === index ? 0 : -1;
			if (i === index) button.setAttribute("aria-current", "true");
			else button.removeAttribute("aria-current");
		});
	};
	const setOpenUI = (open) => {
		closeButton.toggleAttribute("data-visible", open);
		closeButton.tabIndex = open ? 0 : -1;
		live.textContent = open ? `${label(items[wrap(state.active, count)])} opened` : "";
	};
	const vertices = [];
	for (let y = 0; y <= SEGMENTS_Y; y++) for (let x = 0; x <= SEGMENTS_X; x++) vertices.push(x / SEGMENTS_X - .5, y / SEGMENTS_Y - .5);
	const indices = [];
	for (let y = 0; y < SEGMENTS_Y; y++) for (let x = 0; x < SEGMENTS_X; x++) {
		const a = y * 33 + x;
		const b = a + 1;
		const c = a + SEGMENTS_X + 1;
		const d = c + 1;
		indices.push(a, b, d, a, d, c);
	}
	const vao = gl.createVertexArray();
	gl.bindVertexArray(vao);
	const vertexBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
	const indexBuffer = gl.createBuffer();
	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
	const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
	const blank = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, blank);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([
		0,
		0,
		0,
		0
	]));
	const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
	const textColor = getComputedStyle(container).color;
	let textRGB = [
		0,
		0,
		0
	];
	if (probe) {
		probe.fillStyle = textColor;
		probe.fillRect(0, 0, 1, 1);
		const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
		textRGB = [
			r / 255,
			g / 255,
			b / 255
		];
	}
	const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
	const textures = /* @__PURE__ */ new Map();
	const view = {
		width: 1,
		height: 1,
		ratio: 1
	};
	const state = {
		scroll: 0,
		target: 0,
		velocity: 0,
		open: 0,
		openTarget: 0,
		intro: s.intro && !reduce ? 0 : 1,
		waveTime: 0,
		ring: 0,
		keyboard: false,
		hovered: null,
		hover: /* @__PURE__ */ new Map(),
		focus: /* @__PURE__ */ new Map(),
		drag: null,
		lastInput: 0,
		active: 0,
		spacing: 1
	};
	let cards = [];
	let pool = [];
	let raf = 0;
	let last = 0;
	let visible = true;
	let snapTimer = 0;
	let typing = false;
	let resizePending = false;
	let touch = null;
	const steeper = (dx, dy) => Math.atan2(Math.abs(dy), Math.abs(dx)) * 180 / Math.PI > s.touchAngle;
	const textureFor = (url) => {
		const existing = textures.get(url);
		if (existing) return existing;
		const entry = {
			texture: null,
			aspect: 1,
			ready: 0,
			loaded: false
		};
		textures.set(url, entry);
		const image = new Image();
		image.crossOrigin = "anonymous";
		image.decoding = "async";
		image.onload = () => {
			const texture = gl.createTexture();
			gl.bindTexture(gl.TEXTURE_2D, texture);
			gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
			gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
			gl.generateMipmap(gl.TEXTURE_2D);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			if (anisotropy) {
				const max = gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
				gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, max));
			}
			entry.texture = texture;
			entry.aspect = image.naturalWidth / Math.max(1, image.naturalHeight);
			entry.loaded = true;
			wake();
		};
		image.src = url;
		return entry;
	};
	const measure = () => {
		const height = .6 * view.height * s.itemSize;
		const width = height * s.itemAspect;
		const scale = Math.min(1, view.width * .82 / width);
		return {
			w: width * scale,
			h: height * scale,
			spacing: width * scale * (1 + s.gap)
		};
	};
	const arcOf = (x) => {
		if (!s.bend) return {
			y: 0,
			angle: 0
		};
		const depth = Math.abs(s.bend) * view.height / WORLD_HEIGHT;
		const half = Math.max(view.width, view.height * 1.9) / 2;
		const radius = (half * half + depth * depth) / (2 * depth);
		const reach = Math.min(Math.abs(x), half, radius * .999);
		const arc = radius - Math.sqrt(radius * radius - reach * reach);
		const angle = Math.sign(x) * Math.asin(reach / radius);
		return s.bend > 0 ? {
			y: -arc,
			angle: -angle
		} : {
			y: arc,
			angle
		};
	};
	const captionSize = () => clamp(view.height * .045, 15, 22);
	const ensurePool = (spacing) => {
		const size = Math.ceil(view.width / Math.max(spacing, 1)) + 8;
		if (pool.length === size) return;
		labelLayer.replaceChildren();
		pool = Array.from({ length: size }, () => {
			const span = el("span", "arc-gallery__label");
			span.style.opacity = "0";
			labelLayer.append(span);
			return {
				el: span,
				slot: null,
				text: ""
			};
		});
	};
	const layout = () => {
		const { w, h, spacing } = measure();
		state.spacing = spacing;
		const introEase = 1 - Math.pow(1 - state.intro, 3);
		const scroll = state.scroll + (1 - introEase) * spacing * 1.6;
		const margin = Math.max(20, Math.min(view.width, view.height) * .06);
		const baseLabel = h * .072;
		const openFrame = (item) => {
			const aspect = textureFor(item.image).aspect || w / h;
			const titleSpace = item.text && s.showTitles ? captionSize() * 2.4 : 0;
			const width = Math.min(view.width - margin * 2, (view.height - margin * 2 - titleSpace) * aspect);
			return {
				width,
				height: width / aspect,
				y: titleSpace / 2,
				titleSpace
			};
		};
		const activeFrame = openFrame(items[wrap(state.active, count)]);
		const spread = Math.max(0, activeFrame.width / 2 - w / 2);
		const activeX = state.active * spacing - scroll;
		const first = Math.floor((scroll - view.width / 2 - spacing * 2) / spacing);
		const lastSlot = Math.ceil((scroll + view.width / 2 + spacing * 2) / spacing);
		const next = [];
		let lead = null;
		for (let slot = first; slot <= lastSlot; slot++) {
			const index = wrap(slot, count);
			const item = items[index];
			const entry = textureFor(item.image);
			const focus = ease(state.focus.get(slot) || 0);
			let x = slot * spacing - scroll;
			x += Math.sign(x - activeX) * state.open * (1 - focus) * spread;
			const arc = arcOf(x);
			const frame = focus > 0 ? openFrame(item) : activeFrame;
			const order = Math.abs(slot * spacing - state.scroll) / spacing;
			const shown = ease(clamp(state.intro * 2.2 - order * .22, 0, 1));
			const hover = state.hover.get(slot) || 0;
			const lift = 1 + hover * .04 * (1 - focus);
			const card = {
				slot,
				index,
				item,
				entry,
				x: mix(x, 0, focus),
				y: mix(arc.y, frame.y, focus) - (1 - shown) * h * .18,
				angle: arc.angle * (1 - focus),
				w: mix(w, frame.width, focus) * lift,
				h: mix(h, frame.height, focus) * lift,
				radius: s.borderRadius * Math.min(w, h),
				alpha: shown * mix(1, .12, state.open * (1 - focus)),
				dim: state.open * (1 - focus) * .4,
				gray: s.grayscale ? 1 - Math.max(hover, focus, slot === state.active ? state.ring : 0) : 0,
				focus,
				labelAlpha: mix(1 - state.open, 1, focus),
				labelSize: mix(baseLabel, captionSize(), focus),
				frame
			};
			if (!lead || focus > lead.focus) lead = card;
			next.push(card);
		}
		next.sort((a, b) => a.focus - b.focus || Math.abs(b.x) - Math.abs(a.x));
		cards = next;
		const frame = lead && lead.focus > 0 ? lead.frame : activeFrame;
		return {
			w,
			h,
			spacing,
			openH: frame.height,
			openY: frame.y,
			titleSpace: frame.titleSpace
		};
	};
	const draw = (metrics) => {
		const ratio = view.ratio;
		const speed = Math.min(Math.abs(state.velocity) / Math.max(metrics.spacing * 4, 1), 1);
		const wavePx = reduce ? 0 : s.wave * speed * view.height * .08 * ratio;
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		gl.useProgram(program.program);
		gl.bindVertexArray(vao);
		gl.uniform2f(u.uResolution, canvas.width, canvas.height);
		gl.uniform1f(u.uFocal, view.height * 1.207 * ratio);
		gl.uniform1f(u.uWaveTime, state.waveTime);
		gl.uniform1f(u.uFade, s.fadeEdges);
		gl.uniform3fv(u.uPlaceholder, textRGB);
		gl.uniform3fv(u.uRingColor, textRGB);
		gl.uniform1f(u.uRingWidth, 2 * ratio);
		gl.uniform1f(u.uRingGap, 5 * ratio);
		gl.activeTexture(gl.TEXTURE0);
		gl.uniform1i(u.uTexture, 0);
		const total = SEGMENTS_X * SEGMENTS_Y * 6;
		const blur = Math.max(10, metrics.h * .09) * ratio;
		const place = (card) => {
			gl.uniform2f(u.uCenter, card.x * ratio, card.y * ratio);
			gl.uniform2f(u.uSize, card.w * ratio, card.h * ratio);
			gl.uniform1f(u.uAngle, card.angle);
			gl.uniform1f(u.uRadius, Math.min(card.radius, card.w / 2, card.h / 2) * ratio);
			gl.uniform1f(u.uWave, wavePx * (1 - card.focus));
			gl.uniform1f(u.uAlpha, card.alpha);
		};
		if (s.shadow > 0) {
			gl.uniform1f(u.uShadow, s.shadow);
			gl.uniform1f(u.uBlur, blur);
			gl.uniform2f(u.uShadowOffset, 0, -blur * .45);
			gl.uniform1f(u.uPad, blur * 1.6);
			gl.bindTexture(gl.TEXTURE_2D, blank);
			cards.forEach((card) => {
				place(card);
				gl.drawElements(gl.TRIANGLES, total, gl.UNSIGNED_SHORT, 0);
			});
		}
		gl.uniform1f(u.uShadow, 0);
		gl.uniform1f(u.uPad, 10 * ratio);
		cards.forEach((card) => {
			place(card);
			const entry = card.entry;
			gl.bindTexture(gl.TEXTURE_2D, entry.texture || blank);
			gl.uniform1f(u.uImageAspect, entry.aspect);
			gl.uniform1f(u.uReady, entry.ready);
			gl.uniform1f(u.uGray, card.gray);
			gl.uniform1f(u.uDim, card.dim);
			gl.uniform1f(u.uRing, card.slot === state.active ? state.ring * (1 - card.focus) : 0);
			gl.drawElements(gl.TRIANGLES, total, gl.UNSIGNED_SHORT, 0);
		});
	};
	const placeLabels = (metrics) => {
		ensurePool(metrics.spacing);
		const used = /* @__PURE__ */ new Set();
		const fade = (value) => {
			if (s.fadeEdges <= 0) return 1;
			const t = clamp(value / s.fadeEdges, 0, 1);
			return t * t * t * (t * (t * 6 - 15) + 10);
		};
		if (s.showTitles) cards.forEach((card) => {
			if (!card.item.text) return;
			const entry = pool[wrap(card.slot, pool.length)];
			used.add(entry);
			if (entry.slot !== card.slot || entry.text !== card.item.text) {
				entry.slot = card.slot;
				entry.text = card.item.text;
				entry.el.textContent = card.item.text;
			}
			const size = card.labelSize;
			const offset = card.h / 2 + size * 1.1;
			const x = card.x + Math.sin(card.angle) * offset;
			const y = card.y - Math.cos(card.angle) * offset;
			const cssX = view.width / 2 + x;
			const cssY = view.height / 2 - y;
			const edge = fade(cssX / view.width) * fade(1 - cssX / view.width);
			entry.el.style.fontSize = `${size}px`;
			entry.el.style.transform = `translate(${cssX}px, ${cssY}px) translate(-50%, -50%) rotate(${-card.angle}rad)`;
			entry.el.style.opacity = String(card.alpha * card.labelAlpha * mix(edge, 1, card.focus));
		});
		pool.forEach((entry) => {
			if (used.has(entry)) return;
			if (entry.el.style.opacity !== "0") entry.el.style.opacity = "0";
		});
	};
	const nearest = () => Math.round(state.target / Math.max(state.spacing, 1));
	const setSlot = (slot, announce = true) => {
		state.target = slot * state.spacing;
		if (slot !== state.active) {
			state.active = slot;
			if (announce) setActiveUI(wrap(slot, count));
		}
		wake();
	};
	const openSlot = (slot) => {
		setSlot(slot);
		state.openTarget = 1;
		setOpenUI(true);
		wake();
	};
	const close = () => {
		state.openTarget = 0;
		setOpenUI(false);
		wake();
	};
	const applyResize = () => {
		Object.assign(s, resolveSettings());
		view.width = Math.max(1, container.clientWidth);
		view.height = Math.max(1, container.clientHeight);
		view.ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2);
		canvas.width = Math.max(1, Math.round(canvas.clientWidth * view.ratio));
		canvas.height = Math.max(1, Math.round(canvas.clientHeight * view.ratio));
		const before = state.spacing;
		const { spacing } = measure();
		if (before > 1 && spacing !== before) {
			state.scroll = state.scroll / before * spacing;
			state.target = state.target / before * spacing;
		}
		state.spacing = spacing;
	};
	const frame = (now) => {
		raf = 0;
		if (resizePending) {
			resizePending = false;
			applyResize();
		}
		if (!visible || document.hidden) return;
		const dt = last ? clamp((now - last) / 1e3, 5e-4, .05) : 1 / 60;
		last = now;
		const idle = now - state.lastInput > 1800;
		const auto = s.autoScroll && !reduce && !state.drag && state.open < .01 && state.hovered === null && !state.keyboard && idle;
		if (auto) state.target += s.autoScroll * state.spacing * .25 * dt;
		const follow = reduce ? 1 : 1 - Math.pow(1 - s.scrollEase, dt * 60);
		const before = state.scroll;
		state.scroll += (state.target - state.scroll) * follow;
		if (Math.abs(state.target - state.scroll) < .05) state.scroll = state.target;
		const velocity = (state.scroll - before) / dt;
		state.velocity += (velocity - state.velocity) * (1 - Math.exp(-dt / .08));
		if (Math.abs(state.velocity) < .5) state.velocity = 0;
		state.waveTime += dt * 2.4;
		const openFollow = reduce ? 1 : 1 - Math.exp(-dt / .14);
		state.open += (state.openTarget - state.open) * openFollow;
		if (Math.abs(state.openTarget - state.open) < .001) state.open = state.openTarget;
		state.ring += ((state.keyboard ? 1 : 0) - state.ring) * (1 - Math.exp(-dt / .1));
		if (Math.abs((state.keyboard ? 1 : 0) - state.ring) < .002) state.ring = state.keyboard ? 1 : 0;
		if (state.intro < 1) state.intro = Math.min(1, state.intro + dt / INTRO_SECONDS);
		let settling = false;
		state.hover.forEach((value, slot) => {
			const goal = slot === state.hovered ? 1 : 0;
			const next = value + (goal - value) * (1 - Math.exp(-dt / .12));
			if (Math.abs(goal - next) < .002) if (goal === 0) state.hover.delete(slot);
			else state.hover.set(slot, 1);
			else {
				state.hover.set(slot, next);
				settling = true;
			}
		});
		if (state.openTarget > 0 && !state.focus.has(state.active)) state.focus.set(state.active, 0);
		state.focus.forEach((value, slot) => {
			const goal = state.openTarget > 0 && slot === state.active ? 1 : 0;
			const next = reduce ? goal : value + (goal - value) * (1 - Math.exp(-dt / .16));
			if (Math.abs(goal - next) < .001) if (goal === 0) state.focus.delete(slot);
			else state.focus.set(slot, 1);
			else {
				state.focus.set(slot, next);
				settling = true;
			}
		});
		textures.forEach((entry) => {
			if (!entry.loaded || entry.ready >= 1) return;
			entry.ready = reduce ? 1 : Math.min(1, entry.ready + dt / .45);
			settling = true;
		});
		const slot = auto ? Math.round(state.scroll / Math.max(state.spacing, 1)) : nearest();
		if (slot !== state.active && !state.drag) {
			state.active = slot;
			setActiveUI(wrap(slot, count));
		}
		const metrics = layout();
		draw(metrics);
		placeLabels(metrics);
		if (s.autoScroll && !reduce || state.scroll !== state.target || state.velocity !== 0 || state.open !== state.openTarget || state.intro < 1 || state.ring !== 0 && state.ring !== 1 || settling) raf = requestAnimationFrame(frame);
		else last = 0;
	};
	function wake() {
		if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
	}
	const resize = () => {
		resizePending = true;
		wake();
	};
	const point = (event) => {
		const rect = container.getBoundingClientRect();
		return {
			x: event.clientX - rect.left - rect.width / 2,
			y: rect.height / 2 - (event.clientY - rect.top)
		};
	};
	const hit = ({ x, y }) => {
		for (let i = cards.length - 1; i >= 0; i--) {
			const card = cards[i];
			if (card.alpha < .05) continue;
			const dx = x - card.x;
			const dy = y - card.y;
			const c = Math.cos(-card.angle);
			const sn = Math.sin(-card.angle);
			const lx = c * dx - sn * dy;
			const ly = sn * dx + c * dy;
			if (Math.abs(lx) <= card.w / 2 && Math.abs(ly) <= card.h / 2) return card;
		}
		return null;
	};
	const setPointer = (card) => {
		const slot = card ? card.slot : null;
		if (slot !== state.hovered) {
			state.hovered = slot;
			if (slot !== null && !state.hover.has(slot)) state.hover.set(slot, 0);
			wake();
		}
		container.toggleAttribute("data-pointer", Boolean(card));
	};
	const snapNow = () => {
		if (!s.snap && state.open < .5) return;
		setSlot(nearest());
	};
	const onPointerDown = (event) => {
		if (event.button !== 0 || event.target.closest("[data-arc-close]")) return;
		state.drag = {
			id: event.pointerId,
			x0: event.clientX,
			y0: event.clientY,
			start: state.target,
			moved: false,
			samples: [],
			p: point(event)
		};
		state.lastInput = performance.now();
		wake();
	};
	const onPointerMove = (event) => {
		const drag = state.drag;
		if (drag && drag.id === event.pointerId) {
			const dx = event.clientX - drag.x0;
			const dy = event.clientY - drag.y0;
			if (!drag.moved && Math.hypot(dx, dy) > 6) {
				const pageWins = touch?.lock ? touch.lock === "page" : steeper(dx, dy);
				if (event.pointerType !== "mouse" && pageWins) {
					state.drag = null;
					return;
				}
				drag.moved = true;
				container.setPointerCapture?.(event.pointerId);
				container.setAttribute("data-dragging", "");
				setPointer(null);
			}
			if (drag.moved) {
				state.target = drag.start - dx * (s.scrollSpeed / 2);
				drag.samples.push({
					x: event.clientX,
					t: performance.now()
				});
				if (drag.samples.length > 6) drag.samples.shift();
				state.lastInput = performance.now();
				wake();
			}
			return;
		}
		if (event.pointerType === "mouse") setPointer(hit(point(event)));
	};
	const onPointerUp = (event) => {
		const drag = state.drag;
		if (!drag || drag.id !== event.pointerId) return;
		state.drag = null;
		container.removeAttribute("data-dragging");
		if (container.hasPointerCapture?.(event.pointerId)) container.releasePointerCapture(event.pointerId);
		if (drag.moved) {
			const samples = drag.samples;
			if (samples.length > 1) {
				const a = samples[0];
				const b = samples[samples.length - 1];
				const span = Math.max(b.t - a.t, 16);
				const speed = (b.x - a.x) / span * 1e3;
				state.target -= speed * .18 * (s.scrollSpeed / 2);
			}
			snapNow();
			return;
		}
		const card = hit(drag.p);
		if (!card) {
			if (state.open > .5) close();
			return;
		}
		if (!s.openOnClick) {
			setSlot(card.slot);
			return;
		}
		if (state.open > .5 && card.slot === state.active) close();
		else openSlot(card.slot);
	};
	const onPointerCancel = (event) => {
		if (state.drag && state.drag.id === event.pointerId) {
			state.drag = null;
			container.removeAttribute("data-dragging");
			snapNow();
		}
	};
	const onWheel = (event) => {
		const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? view.height : 1;
		const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
		if (!horizontal && !s.wheelVertical) return;
		const delta = horizontal ? event.deltaX : event.deltaY;
		if (!delta) return;
		event.preventDefault();
		state.target += delta * unit * (s.scrollSpeed / 2);
		state.lastInput = performance.now();
		clearTimeout(snapTimer);
		snapTimer = setTimeout(snapNow, 140);
		wake();
	};
	const onKeyDown = (event) => {
		const step = STEPS[event.key];
		state.lastInput = performance.now();
		if (step) {
			event.preventDefault();
			if (container.contains(document.activeElement) && document.activeElement !== container) state.keyboard = true;
			setSlot(nearest() + step);
			if (container.contains(document.activeElement)) buttons[wrap(state.active, count)]?.focus({ preventScroll: true });
			return;
		}
		if (event.key === "Home" || event.key === "End") {
			event.preventDefault();
			const base = nearest() - wrap(nearest(), count);
			setSlot(event.key === "Home" ? base : base + count - 1);
			return;
		}
		if (event.key === "Escape" && state.openTarget > 0) {
			event.preventDefault();
			close();
		}
	};
	const onFocusIn = (event) => {
		if (!event.target.closest("[data-arc-buttons]")) return;
		state.keyboard = typing || event.target.matches(":focus-visible");
		wake();
	};
	const onFocusOut = (event) => {
		if (container.contains(event.relatedTarget)) return;
		state.keyboard = false;
		wake();
	};
	const slotFor = (index) => {
		const slot = nearest();
		const base = slot - wrap(slot, count) + index;
		return [
			base - count,
			base,
			base + count
		].reduce((best, value) => Math.abs(value - slot) < Math.abs(best - slot) ? value : best);
	};
	buttons.forEach((button, index) => {
		button.addEventListener("focus", () => setSlot(slotFor(index), false));
		button.addEventListener("click", () => openSlot(slotFor(index)));
	});
	closeButton.addEventListener("click", close);
	new ResizeObserver(resize).observe(container);
	new IntersectionObserver((entries) => {
		visible = entries.some((entry) => entry.isIntersecting);
		if (visible) {
			last = 0;
			wake();
		}
	}).observe(container);
	container.addEventListener("touchstart", (event) => {
		const t = event.touches[0];
		touch = event.touches.length === 1 ? {
			x: t.clientX,
			y: t.clientY,
			lock: null
		} : null;
	}, { passive: true });
	container.addEventListener("touchmove", (event) => {
		if (!touch || event.touches.length !== 1) return;
		if (touch.lock === null) {
			const t = event.touches[0];
			const dx = t.clientX - touch.x;
			const dy = t.clientY - touch.y;
			if (!dx && !dy) return;
			touch.lock = steeper(dx, dy) ? "page" : "gallery";
		}
		if (touch.lock === "gallery" && event.cancelable) event.preventDefault();
	}, { passive: false });
	container.addEventListener("touchend", () => touch = null);
	container.addEventListener("touchcancel", () => touch = null);
	container.addEventListener("pointerdown", onPointerDown);
	container.addEventListener("pointermove", onPointerMove);
	container.addEventListener("pointerup", onPointerUp);
	container.addEventListener("pointercancel", onPointerCancel);
	container.addEventListener("pointerleave", () => setPointer(null));
	container.addEventListener("wheel", onWheel, { passive: false });
	container.addEventListener("keydown", onKeyDown);
	container.addEventListener("focusin", onFocusIn);
	container.addEventListener("focusout", onFocusOut);
	document.addEventListener("visibilitychange", () => {
		last = 0;
		wake();
	});
	document.addEventListener("keydown", (event) => {
		if (event.key === "Tab" || event.key.startsWith("Arrow")) typing = true;
	}, true);
	document.addEventListener("pointerdown", () => {
		typing = false;
	}, true);
	items.forEach((item) => textureFor(item.image));
	setActiveUI(0);
	root.classList.add("is-ready");
	resize();
	return true;
}
//#endregion
export { mountArcGallery };
