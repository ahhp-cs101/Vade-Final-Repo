const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/__vite-browser-external-DLrI8pV5.js","assets/rolldown-runtime-C78Zp_UF.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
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
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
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
// \0@oxc-project+runtime@0.161.0/helpers/esm/typeof.js
function _typeof(o) {
	"@babel/helpers - typeof";
	return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof(o);
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/toPrimitive.js
function toPrimitive(t, e) {
	if ("object" != _typeof(t) || !t) return t;
	var r;
	if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) {
		var i = r.call(t, e || "default");
		if ("object" != _typeof(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === e ? String : Number)(t);
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/toPropertyKey.js
function toPropertyKey(t) {
	var i = toPrimitive(t, "string");
	return "symbol" == _typeof(i) ? i : i + "";
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/defineProperty.js
function _defineProperty(e, r, t) {
	return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}
// node_modules/mupdf/dist/mupdf-wasm.js
var _ = async function(_ = {}) {
	var a, e, t = _, s = new Promise((_, t) => {
		a = _, e = t;
	}), n = "object" == typeof window, i = "undefined" != typeof WorkerGlobalScope, m = "object" == typeof process && "object" == typeof process.versions && "string" == typeof process.versions.node && "renderer" != process.type;
	if (m) {
		const { createRequire: _ } = await __vitePreload(async () => {
			const { createRequire: _ } = await import("./__vite-browser-external-DLrI8pV5.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1));
			return { createRequire: _ };
		}, __vite__mapDeps([0,1]));
		var o = _(import.meta.url);
	}
	var r, p, d = "./this.program", w = (_, a) => {
		throw a;
	}, f = import.meta.url, l = "";
	if (m) {
		var c = o("fs"), g = o("path");
		f.startsWith("file:") && (l = g.dirname(o("url").fileURLToPath(f)) + "/"), p = (_) => (_ = U(_) ? new URL(_) : _, c.readFileSync(_)), r = async (_, a = !0) => (_ = U(_) ? new URL(_) : _, c.readFileSync(_, a ? void 0 : "utf8")), process.argv.length > 1 && (d = process.argv[1].replace(/\\/g, "/")), process.argv.slice(2), w = (_, a) => {
			throw process.exitCode = _, a;
		};
	} else if (n || i) {
		try {
			l = new URL(".", f).href;
		} catch {}
		i && (p = (_) => {
			var a = new XMLHttpRequest();
			return a.open("GET", _, !1), a.responseType = "arraybuffer", a.send(null), new Uint8Array(a.response);
		}), r = async (_) => {
			if (U(_)) return new Promise((a, e) => {
				var t = new XMLHttpRequest();
				t.open("GET", _, !0), t.responseType = "arraybuffer", t.onload = () => {
					200 == t.status || 0 == t.status && t.response ? a(t.response) : e(t.status);
				}, t.onerror = e, t.send(null);
			});
			var a = await fetch(_, { credentials: "same-origin" });
			if (a.ok) return a.arrayBuffer();
			throw new Error(a.status + " : " + a.url);
		};
	}
	var u, b, h, v, y, x, k, T = console.log.bind(console), j = console.error.bind(console), $ = !1, A = !1, U = (_) => _.startsWith("file://");
	function R() {
		var _ = b.buffer;
		new Int8Array(_), new Int16Array(_), t.HEAPU8 = h = new Uint8Array(_), new Uint16Array(_), t.HEAP32 = v = new Int32Array(_), t.HEAPU32 = y = new Uint32Array(_), t.HEAPF32 = new Float32Array(_), k = new Float64Array(_), x = new BigInt64Array(_), new BigUint64Array(_);
	}
	var E, C = 0, S = null;
	function M(_) {
		t.onAbort?.(_), j(_ = "Aborted(" + _ + ")"), $ = !0, _ += ". Build with -sASSERTIONS for more info.", A && p_();
		var a = new WebAssembly.RuntimeError(_);
		throw e(a), a;
	}
	function D() {
		return t.locateFile ? (_ = "mupdf-wasm.wasm", t.locateFile ? t.locateFile(_, l) : l + _) : new URL("/assets/mupdf-wasm-Cl33UkGy.wasm", "" + import.meta.url).href;
		var _;
	}
	async function F(_) {
		if (!u) try {
			var a = await r(_);
			return new Uint8Array(a);
		} catch {}
		return function(_) {
			if (_ == E && u) return new Uint8Array(u);
			if (p) return p(_);
			throw "both async and sync fetching of the wasm failed";
		}(_);
	}
	async function I(_, a, e) {
		if (!_ && "function" == typeof WebAssembly.instantiateStreaming && !U(a) && !m) try {
			var t = fetch(a, { credentials: "same-origin" });
			return await WebAssembly.instantiateStreaming(t, e);
		} catch (_) {
			j(`wasm streaming compile failed: ${_}`), j("falling back to ArrayBuffer instantiation");
		}
		return async function(_, a) {
			try {
				var e = await F(_);
				return await WebAssembly.instantiate(e, a);
			} catch (_) {
				j(`failed to asynchronously prepare wasm: ${_}`), M(_);
			}
		}(a, e);
	}
	class P {
		constructor(_) {
			_defineProperty(this, "name", "ExitStatus");
			this.message = `Program terminated with exit(${_})`, this.status = _;
		}
	}
	var B = (_) => {
		for (; _.length > 0;) _.shift()(t);
	}, q = [], L = (_) => q.push(_), z = [], H = (_) => z.push(_), W = !0, N = new TextDecoder(), G = (_, a) => {
		if (!_) return "";
		for (var e = _ + a, t = _; !(t >= e) && h[t];) ++t;
		return N.decode(h.subarray(_, t));
	}, O = {
		varargs: void 0,
		getStr: (_) => G(_)
	}, Y = (_) => _ < -0x20000000000000 || _ > 0x20000000000000 ? NaN : Number(_), X = (_, a, e) => ((_, a, e, t) => {
		if (!(t > 0)) return 0;
		for (var s = e, n = e + t - 1, i = 0; i < _.length; ++i) {
			var m = _.charCodeAt(i);
			if (m >= 55296 && m <= 57343 && (m = 65536 + ((1023 & m) << 10) | 1023 & _.charCodeAt(++i)), m <= 127) {
				if (e >= n) break;
				a[e++] = m;
			} else if (m <= 2047) {
				if (e + 1 >= n) break;
				a[e++] = 192 | m >> 6, a[e++] = 128 | 63 & m;
			} else if (m <= 65535) {
				if (e + 2 >= n) break;
				a[e++] = 224 | m >> 12, a[e++] = 128 | m >> 6 & 63, a[e++] = 128 | 63 & m;
			} else {
				if (e + 3 >= n) break;
				a[e++] = 240 | m >> 18, a[e++] = 128 | m >> 12 & 63, a[e++] = 128 | m >> 6 & 63, a[e++] = 128 | 63 & m;
			}
		}
		return a[e] = 0, e - s;
	})(_, h, a, e), J = () => Date.now(), K = [], Q = (_, a, e) => {
		var t = ((_, a) => {
			var e;
			for (K.length = 0; e = h[_++];) {
				var t = 105 != e;
				a += (t &= 112 != e) && a % 8 ? 4 : 0, K.push(112 == e ? y[a >> 2] : 106 == e ? x[a >> 3] : 105 == e ? v[a >> 2] : k[a >> 3]), a += t ? 8 : 4;
			}
			return K;
		})(a, e);
		return m_[_](...t);
	}, V = (_, a) => Math.ceil(_ / a) * a, Z = (_) => {
		var a = (_ - b.buffer.byteLength + 65535) / 65536 | 0;
		try {
			return b.grow(a), R(), 1;
		} catch (_) {}
	}, __ = {}, a_ = () => {
		if (!a_.strings) {
			var _ = {
				USER: "web_user",
				LOGNAME: "web_user",
				PATH: "/",
				PWD: "/",
				HOME: "/home/web_user",
				LANG: ("object" == typeof navigator && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8",
				_: d || "./this.program"
			};
			for (var a in __) void 0 === __[a] ? delete _[a] : _[a] = __[a];
			var e = [];
			for (var a in _) e.push(`${a}=${_[a]}`);
			a_.strings = e;
		}
		return a_.strings;
	}, e_ = (_) => {
		for (var a = 0, e = 0; e < _.length; ++e) {
			var t = _.charCodeAt(e);
			t <= 127 ? a++ : t <= 2047 ? a += 2 : t >= 55296 && t <= 57343 ? (a += 4, ++e) : a += 3;
		}
		return a;
	}, t_ = (_) => {
		W || (t.onExit?.(_), $ = !0), w(_, new P(_));
	}, s_ = (_, a) => {
		t_(_);
	}, n_ = [
		null,
		[],
		[]
	], i_ = (_, a) => {
		var e = n_[_];
		0 === a || 10 === a ? ((1 === _ ? T : j)(((_, a = 0, e = NaN) => {
			for (var t = a + e, s = a; _[s] && !(s >= t);) ++s;
			return N.decode(_.buffer ? _.subarray(a, s) : new Uint8Array(_.slice(a, s)));
		})(e)), e.length = 0) : e.push(a);
	};
	t.noExitRuntime && (W = t.noExitRuntime), t.print && (T = t.print), t.printErr && (j = t.printErr), t.wasmBinary && (u = t.wasmBinary), t.arguments && t.arguments, t.thisProgram && (d = t.thisProgram), t.UTF8ToString = G, t.stringToUTF8 = X, t.lengthBytesUTF8 = e_;
	var m_ = {
		6164304: () => {
			throw "TRYLATER";
		},
		6164326: () => {
			throw "ABORT";
		},
		6164345: (_) => {
			throw new Error(G(_));
		},
		6164384: () => {
			throw new Error("Cannot create MuPDF context!");
		},
		6164437: (_, a, e, t, s, n, i) => {
			globalThis.$libmupdf_text_walk.begin_span(_, a, e, t, s, n, i);
		},
		6164511: (_, a, e, t, s, n, i, m) => {
			globalThis.$libmupdf_text_walk.show_glyph(_, a, e, t, s, n, i, m);
		},
		6164589: (_) => {
			globalThis.$libmupdf_text_walk.end_span(_);
		},
		6164637: (_, a, e, t) => globalThis.$libmupdf_load_font_file(_, a, e, t),
		6164700: (_, a, e, t) => globalThis.$libmupdf_stm_read(_, a, e, t),
		6164758: (_) => {
			globalThis.$libmupdf_stm_close(_);
		},
		6164798: (_, a, e, t) => globalThis.$libmupdf_stm_seek(_, a, e, t),
		6164856: (_, a, e) => {
			globalThis.$libmupdf_path_walk.moveto(_, a, e);
		},
		6164910: (_, a, e) => {
			globalThis.$libmupdf_path_walk.lineto(_, a, e);
		},
		6164964: (_, a, e, t, s, n, i) => {
			globalThis.$libmupdf_path_walk.curveto(_, a, e, t, s, n, i);
		},
		6165035: (_) => {
			globalThis.$libmupdf_path_walk.closepath(_);
		},
		6165084: (_) => {
			globalThis.$libmupdf_log_error(_);
		},
		6165123: (_) => {
			globalThis.$libmupdf_log_warning(_);
		},
		6165164: (_) => {
			globalThis.$libmupdf_device.close_device(_);
		},
		6165213: (_) => {
			globalThis.$libmupdf_device.drop_device(_);
		},
		6165261: (_, a, e, t, s, n, i, m) => {
			globalThis.$libmupdf_device.fill_path(_, a, e, t, s, n, i, m);
		},
		6165335: (_, a, e, t, s, n, i, m) => {
			globalThis.$libmupdf_device.stroke_path(_, a, e, t, s, n, i, m);
		},
		6165411: (_, a, e, t) => {
			globalThis.$libmupdf_device.clip_path(_, a, e, t);
		},
		6165469: (_, a, e, t) => {
			globalThis.$libmupdf_device.clip_stroke_path(_, a, e, t);
		},
		6165534: (_, a, e, t, s, n, i) => {
			globalThis.$libmupdf_device.fill_text(_, a, e, t, s, n, i);
		},
		6165604: (_, a, e, t, s, n, i, m) => {
			globalThis.$libmupdf_device.stroke_text(_, a, e, t, s, n, i, m);
		},
		6165680: (_, a, e) => {
			globalThis.$libmupdf_device.clip_text(_, a, e);
		},
		6165734: (_, a, e, t) => {
			globalThis.$libmupdf_device.clip_stroke_text(_, a, e, t);
		},
		6165799: (_, a, e) => {
			globalThis.$libmupdf_device.ignore_text(_, a, e);
		},
		6165855: (_, a, e, t) => {
			globalThis.$libmupdf_device.fill_shade(_, a, e, t);
		},
		6165914: (_, a, e, t) => {
			globalThis.$libmupdf_device.fill_image(_, a, e, t);
		},
		6165973: (_, a, e, t, s, n, i) => {
			globalThis.$libmupdf_device.fill_image_mask(_, a, e, t, s, n, i);
		},
		6166049: (_, a, e) => {
			globalThis.$libmupdf_device.clip_image_mask(_, a, e);
		},
		6166109: (_) => {
			globalThis.$libmupdf_device.pop_clip(_);
		},
		6166154: (_, a, e, t, s, n) => {
			globalThis.$libmupdf_device.begin_mask(_, a, e, t, s, n);
		},
		6166221: (_, a) => {
			globalThis.$libmupdf_device.end_mask(_, a);
		},
		6166270: (_, a, e, t, s, n, i) => {
			globalThis.$libmupdf_device.begin_group(_, a, e, t, s, n, i);
		},
		6166342: (_) => {
			globalThis.$libmupdf_device.end_group(_);
		},
		6166388: (_, a, e, t, s, n, i) => globalThis.$libmupdf_device.begin_tile(_, a, e, t, s, n, i),
		6166466: (_) => {
			globalThis.$libmupdf_device.end_tile(_);
		},
		6166511: (_, a) => {
			globalThis.$libmupdf_device.begin_layer(_, a);
		},
		6166563: (_) => {
			globalThis.$libmupdf_device.end_layer(_);
		}
	}, o_ = {
		h: function(_, a, e) {
			return O.varargs = e, 0;
		},
		v: function(_, a) {
			a = Y(a);
		},
		u: function(_, a, e) {
			return O.varargs = e, 0;
		},
		g: function(_, a, e, t) {
			O.varargs = t;
		},
		t: (_) => {},
		f: (_, a, e) => {},
		n: () => M(""),
		m: function(_, a) {
			_ = Y(_);
			var e = /* @__PURE__ */ new Date(1e3 * _);
			v[a >> 2] = e.getUTCSeconds(), v[a + 4 >> 2] = e.getUTCMinutes(), v[a + 8 >> 2] = e.getUTCHours(), v[a + 12 >> 2] = e.getUTCDate(), v[a + 16 >> 2] = e.getUTCMonth(), v[a + 20 >> 2] = e.getUTCFullYear() - 1900, v[a + 24 >> 2] = e.getUTCDay();
			var t = Date.UTC(e.getUTCFullYear(), 0, 1, 0, 0, 0, 0), s = (e.getTime() - t) / 864e5 | 0;
			v[a + 28 >> 2] = s;
		},
		l: function(_) {
			var a = (() => {
				var a = Date.UTC(v[_ + 20 >> 2] + 1900, v[_ + 16 >> 2], v[_ + 12 >> 2], v[_ + 8 >> 2], v[_ + 4 >> 2], v[_ >> 2], 0), e = new Date(a);
				v[_ + 24 >> 2] = e.getUTCDay();
				var t = Date.UTC(e.getUTCFullYear(), 0, 1, 0, 0, 0, 0), s = (e.getTime() - t) / 864e5 | 0;
				return v[_ + 28 >> 2] = s, e.getTime() / 1e3;
			})();
			return BigInt(a);
		},
		k: (_, a, e, t) => {
			var s = (/* @__PURE__ */ new Date()).getFullYear(), n = new Date(s, 0, 1), i = new Date(s, 6, 1), m = n.getTimezoneOffset(), o = i.getTimezoneOffset(), r = Math.max(m, o);
			y[_ >> 2] = 60 * r, v[a >> 2] = Number(m != o);
			var p = (_) => {
				var a = _ >= 0 ? "-" : "+", e = Math.abs(_);
				return `UTC${a}${String(Math.floor(e / 60)).padStart(2, "0")}${String(e % 60).padStart(2, "0")}`;
			}, d = p(m), w = p(o);
			o < m ? (X(d, e, 17), X(w, t, 17)) : (X(d, t, 17), X(w, e, 17));
		},
		s: function(_, a, e) {
			if (a = Y(a), !((t = _) >= 0 && t <= 3)) return 28;
			var t, s = 0 === _ ? J() : performance.now();
			var n = Math.round(1e3 * s * 1e3);
			return x[e >> 3] = BigInt(n), 0;
		},
		a: (_, a, e) => Q(_, a, e),
		j: (_, a, e) => Q(_, a, e),
		c: J,
		i: (_) => {
			var a = h.length, e = 0x80000000;
			if ((_ >>>= 0) > e) return !1;
			for (var t = 1; t <= 4; t *= 2) {
				var s = a * (1 + .2 / t);
				s = Math.min(s, _ + 0x6000000);
				if (Z(Math.min(e, V(Math.max(_, s), 65536)))) return !0;
			}
			return !1;
		},
		r: (_, a) => {
			var e = 0, t = 0;
			for (var s of a_()) {
				var n = a + e;
				y[_ + t >> 2] = n, e += X(s, n, 1 / 0) + 1, t += 4;
			}
			return 0;
		},
		q: (_, a) => {
			var e = a_();
			y[_ >> 2] = e.length;
			var t = 0;
			for (var s of e) t += e_(s) + 1;
			return y[a >> 2] = t, 0;
		},
		b: s_,
		e: (_) => 52,
		p: (_, a, e, t) => 52,
		o: function(_, a, e, t) {
			return a = Y(a), 70;
		},
		d: (_, a, e, t) => {
			for (var s = 0, n = 0; n < e; n++) {
				var i = y[a >> 2], m = y[a + 4 >> 2];
				a += 8;
				for (var o = 0; o < m; o++) i_(_, h[i + o]);
				s += m;
			}
			return y[t >> 2] = s, 0;
		}
	}, r_ = await async function() {
		function _(_, a) {
			return r_ = _.exports, b = r_.w, R(), function() {
				if (C--, t.monitorRunDependencies?.(C), 0 == C && S) {
					var _ = S;
					S = null, _();
				}
			}(), r_;
		}
		C++, t.monitorRunDependencies?.(C);
		var a = { a: o_ };
		if (t.instantiateWasm) return new Promise((e, s) => {
			t.instantiateWasm(a, (a, t) => {
				e(_(a));
			});
		});
		E ??= D();
		try {
			return function(a) {
				return _(a.instance);
			}(await I(u, E, a));
		} catch (_) {
			return e(_), Promise.reject(_);
		}
	}(), p_ = (r_.x, t._wasm_init_context = r_.y, t._wasm_malloc = r_.z, t._wasm_free = r_.A, t._wasm_enable_icc = r_.B, t._wasm_disable_icc = r_.C, t._wasm_set_user_css = r_.D, t._wasm_empty_store = r_.E, t._wasm_shrink_store = r_.F, t._wasm_Memento_checkAllMemory = r_.G, t._wasm_Memento_listBlocks = r_.H, t._wasm_keep_buffer = r_.I, t._wasm_drop_buffer = r_.J, t._wasm_keep_stream = r_.K, t._wasm_drop_stream = r_.L, t._wasm_keep_colorspace = r_.M, t._wasm_drop_colorspace = r_.N, t._wasm_keep_pixmap = r_.O, t._wasm_drop_pixmap = r_.P, t._wasm_keep_font = r_.Q, t._wasm_drop_font = r_.R, t._wasm_keep_stroke_state = r_.S, t._wasm_drop_stroke_state = r_.T, t._wasm_keep_image = r_.U, t._wasm_drop_image = r_.V, t._wasm_keep_shade = r_.W, t._wasm_drop_shade = r_.X, t._wasm_keep_path = r_.Y, t._wasm_drop_path = r_.Z, t._wasm_keep_text = r_._, t._wasm_drop_text = r_.$, t._wasm_keep_device = r_.aa, t._wasm_drop_device = r_.ba, t._wasm_keep_display_list = r_.ca, t._wasm_drop_display_list = r_.da, t._wasm_drop_stext_page = r_.ea, t._wasm_drop_document_writer = r_.fa, t._wasm_drop_outline_iterator = r_.ga, t._wasm_keep_document = r_.ha, t._wasm_drop_document = r_.ia, t._wasm_keep_page = r_.ja, t._wasm_drop_page = r_.ka, t._wasm_keep_link = r_.la, t._wasm_drop_link = r_.ma, t._wasm_keep_outline = r_.na, t._wasm_drop_outline = r_.oa, t._wasm_pdf_keep_annot = r_.pa, t._wasm_pdf_drop_annot = r_.qa, t._wasm_pdf_keep_obj = r_.ra, t._wasm_pdf_drop_obj = r_.sa, t._wasm_pdf_keep_graft_map = r_.ta, t._wasm_pdf_drop_graft_map = r_.ua, t._wasm_buffer_get_data = r_.va, t._wasm_buffer_get_len = r_.wa, t._wasm_colorspace_get_type = r_.xa, t._wasm_colorspace_get_n = r_.ya, t._wasm_colorspace_get_name = r_.za, t._wasm_pixmap_get_w = r_.Aa, t._wasm_pixmap_get_h = r_.Ba, t._wasm_pixmap_get_x = r_.Ca, t._wasm_pixmap_get_y = r_.Da, t._wasm_pixmap_get_n = r_.Ea, t._wasm_pixmap_get_stride = r_.Fa, t._wasm_pixmap_get_alpha = r_.Ga, t._wasm_pixmap_get_xres = r_.Ha, t._wasm_pixmap_get_yres = r_.Ia, t._wasm_pixmap_get_colorspace = r_.Ja, t._wasm_pixmap_get_samples = r_.Ka, t._wasm_pixmap_set_xres = r_.La, t._wasm_pixmap_set_yres = r_.Ma, t._wasm_font_get_name = r_.Na, t._wasm_stroke_state_get_start_cap = r_.Oa, t._wasm_stroke_state_set_start_cap = r_.Pa, t._wasm_stroke_state_get_dash_cap = r_.Qa, t._wasm_stroke_state_set_dash_cap = r_.Ra, t._wasm_stroke_state_get_end_cap = r_.Sa, t._wasm_stroke_state_set_end_cap = r_.Ta, t._wasm_stroke_state_get_linejoin = r_.Ua, t._wasm_stroke_state_set_linejoin = r_.Va, t._wasm_stroke_state_get_linewidth = r_.Wa, t._wasm_stroke_state_set_linewidth = r_.Xa, t._wasm_stroke_state_get_miterlimit = r_.Ya, t._wasm_stroke_state_set_miterlimit = r_.Za, t._wasm_stroke_state_get_dash_phase = r_._a, t._wasm_stroke_state_set_dash_phase = r_.$a, t._wasm_stroke_state_get_dash_len = r_.ab, t._wasm_image_get_w = r_.bb, t._wasm_image_get_h = r_.cb, t._wasm_image_get_n = r_.db, t._wasm_image_get_bpc = r_.eb, t._wasm_image_get_xres = r_.fb, t._wasm_image_get_yres = r_.gb, t._wasm_image_get_imagemask = r_.hb, t._wasm_image_get_colorspace = r_.ib, t._wasm_image_get_mask = r_.jb, t._wasm_outline_get_title = r_.kb, t._wasm_outline_get_uri = r_.lb, t._wasm_outline_get_next = r_.mb, t._wasm_outline_get_down = r_.nb, t._wasm_outline_get_is_open = r_.ob, t._wasm_outline_item_get_title = r_.pb, t._wasm_outline_item_get_uri = r_.qb, t._wasm_outline_item_get_is_open = r_.rb, t._wasm_link_get_rect = r_.sb, t._wasm_link_get_uri = r_.tb, t._wasm_link_get_next = r_.ub, t._wasm_stext_page_get_mediabox = r_.vb, t._wasm_stext_page_get_first_block = r_.wb, t._wasm_stext_block_get_next = r_.xb, t._wasm_stext_block_get_type = r_.yb, t._wasm_stext_block_get_bbox = r_.zb, t._wasm_stext_block_get_first_line = r_.Ab, t._wasm_stext_block_get_transform = r_.Bb, t._wasm_stext_block_get_image = r_.Cb, t._wasm_stext_block_get_v_flags = r_.Db, t._wasm_stext_block_get_v_argb = r_.Eb, t._wasm_stext_line_get_next = r_.Fb, t._wasm_stext_line_get_wmode = r_.Gb, t._wasm_stext_line_get_dir = r_.Hb, t._wasm_stext_line_get_bbox = r_.Ib, t._wasm_stext_line_get_first_char = r_.Jb, t._wasm_stext_char_get_next = r_.Kb, t._wasm_stext_char_get_c = r_.Lb, t._wasm_stext_char_get_origin = r_.Mb, t._wasm_stext_char_get_quad = r_.Nb, t._wasm_stext_char_get_size = r_.Ob, t._wasm_stext_char_get_font = r_.Pb, t._wasm_stext_char_get_argb = r_.Qb, t._wasm_stext_char_get_bidi = r_.Rb, t._wasm_link_dest_get_chapter = r_.Sb, t._wasm_link_dest_get_page = r_.Tb, t._wasm_link_dest_get_type = r_.Ub, t._wasm_link_dest_get_x = r_.Vb, t._wasm_link_dest_get_y = r_.Wb, t._wasm_link_dest_get_w = r_.Xb, t._wasm_link_dest_get_h = r_.Yb, t._wasm_link_dest_get_zoom = r_.Zb, t._wasm_pdf_layer_config_ui_get_text = r_._b, t._wasm_pdf_layer_config_ui_get_depth = r_.$b, t._wasm_pdf_layer_config_ui_get_type = r_.ac, t._wasm_pdf_layer_config_ui_get_selected = r_.bc, t._wasm_pdf_layer_config_ui_get_locked = r_.cc, t._wasm_pdf_filespec_params_get_filename = r_.dc, t._wasm_pdf_filespec_params_get_mimetype = r_.ec, t._wasm_pdf_filespec_params_get_size = r_.fc, t._wasm_pdf_filespec_params_get_created = r_.gc, t._wasm_pdf_filespec_params_get_modified = r_.hc, t._wasm_pdf_page_get_obj = r_.ic, t._wasm_new_buffer = r_.jc, t._wasm_new_buffer_from_data = r_.kc, t._wasm_append_string = r_.lc, t._wasm_append_byte = r_.mc, t._wasm_append_buffer = r_.nc, t._wasm_slice_buffer = r_.oc, t._wasm_string_from_buffer = r_.pc, t._wasm_device_gray = r_.qc, t._wasm_device_rgb = r_.rc, t._wasm_device_bgr = r_.sc, t._wasm_device_cmyk = r_.tc, t._wasm_device_lab = r_.uc, t._wasm_new_icc_colorspace = r_.vc, t._wasm_new_stroke_state = r_.wc, t._wasm_stroke_state_get_dash_item = r_.xc, t._wasm_stroke_state_set_dash_item = r_.yc, t._wasm_new_base14_font = r_.zc, t._wasm_new_cjk_font = r_.Ac, t._wasm_new_font_from_buffer = r_.Bc, t._wasm_encode_character = r_.Cc, t._wasm_advance_glyph = r_.Dc, t._wasm_font_is_monospaced = r_.Ec, t._wasm_font_is_serif = r_.Fc, t._wasm_font_is_bold = r_.Gc, t._wasm_font_is_italic = r_.Hc, t._wasm_new_image_from_pixmap = r_.Ic, t._wasm_new_image_from_buffer = r_.Jc, t._wasm_get_pixmap_from_image = r_.Kc, t._wasm_new_pixmap_from_page = r_.Lc, t._wasm_new_pixmap_from_page_contents = r_.Mc, t._wasm_pdf_new_pixmap_from_page_with_usage = r_.Nc, t._wasm_pdf_new_pixmap_from_page_contents_with_usage = r_.Oc, t._wasm_new_pixmap_with_bbox = r_.Pc, t._wasm_clear_pixmap = r_.Qc, t._wasm_clear_pixmap_with_value = r_.Rc, t._wasm_invert_pixmap = r_.Sc, t._wasm_invert_pixmap_luminance = r_.Tc, t._wasm_gamma_pixmap = r_.Uc, t._wasm_tint_pixmap = r_.Vc, t._wasm_new_buffer_from_pixmap_as_png = r_.Wc, t._wasm_new_buffer_from_pixmap_as_pam = r_.Xc, t._wasm_new_buffer_from_pixmap_as_psd = r_.Yc, t._wasm_new_buffer_from_pixmap_as_jpeg = r_.Zc, t._wasm_convert_pixmap = r_._c, t._wasm_warp_pixmap = r_.$c, t._wasm_bound_shade = r_.ad, t._wasm_new_display_list = r_.bd, t._wasm_bound_display_list = r_.cd, t._wasm_run_display_list = r_.dd, t._wasm_new_pixmap_from_display_list = r_.ed, t._wasm_new_stext_page_from_display_list = r_.fd, t._wasm_search_display_list = r_.gd, t._wasm_new_path = r_.hd, t._wasm_moveto = r_.id, t._wasm_lineto = r_.jd, t._wasm_curveto = r_.kd, t._wasm_curvetov = r_.ld, t._wasm_curvetoy = r_.md, t._wasm_closepath = r_.nd, t._wasm_rectto = r_.od, t._wasm_transform_path = r_.pd, t._wasm_bound_path = r_.qd, t._wasm_new_text = r_.rd, t._wasm_bound_text = r_.sd, t._wasm_show_glyph = r_.td, t._wasm_show_string = r_.ud, t._wasm_new_draw_device = r_.vd, t._wasm_new_display_list_device = r_.wd, t._wasm_close_device = r_.xd, t._wasm_fill_path = r_.yd, t._wasm_stroke_path = r_.zd, t._wasm_clip_path = r_.Ad, t._wasm_clip_stroke_path = r_.Bd, t._wasm_fill_text = r_.Cd, t._wasm_stroke_text = r_.Dd, t._wasm_clip_text = r_.Ed, t._wasm_clip_stroke_text = r_.Fd, t._wasm_ignore_text = r_.Gd, t._wasm_fill_shade = r_.Hd, t._wasm_fill_image = r_.Id, t._wasm_fill_image_mask = r_.Jd, t._wasm_clip_image_mask = r_.Kd, t._wasm_pop_clip = r_.Ld, t._wasm_begin_mask = r_.Md, t._wasm_end_mask = r_.Nd, t._wasm_begin_group = r_.Od, t._wasm_end_group = r_.Pd, t._wasm_begin_tile = r_.Qd, t._wasm_end_tile = r_.Rd, t._wasm_begin_layer = r_.Sd, t._wasm_end_layer = r_.Td, t._wasm_new_document_writer_with_buffer = r_.Ud, t._wasm_begin_page = r_.Vd, t._wasm_end_page = r_.Wd, t._wasm_close_document_writer = r_.Xd, t._wasm_print_stext_page_as_json = r_.Yd, t._wasm_search_stext_page = r_.Zd, t._wasm_snap_selection = r_._d, t._wasm_copy_selection = r_.$d, t._wasm_highlight_selection = r_.ae, t._wasm_print_stext_page_as_html = r_.be, t._wasm_print_stext_page_as_text = r_.ce, t._wasm_open_document_with_buffer = r_.de, t._wasm_open_document_with_stream = r_.ee, t._wasm_format_link_uri = r_.fe, t._wasm_needs_password = r_.ge, t._wasm_authenticate_password = r_.he, t._wasm_has_permission = r_.ie, t._wasm_count_pages = r_.je, t._wasm_load_page = r_.ke, t._wasm_lookup_metadata = r_.le, t._wasm_set_metadata = r_.me, t._wasm_resolve_link = r_.ne, t._wasm_resolve_link_dest = r_.oe, t._wasm_load_outline = r_.pe, t._wasm_outline_get_page = r_.qe, t._wasm_style_document = r_.re, t._wasm_layout_document = r_.se, t._wasm_is_document_reflowable = r_.te, t._wasm_link_set_rect = r_.ue, t._wasm_link_set_uri = r_.ve, t._wasm_bound_page = r_.we, t._wasm_load_links = r_.xe, t._wasm_create_link = r_.ye, t._wasm_delete_link = r_.ze, t._wasm_run_page = r_.Ae, t._wasm_run_page_contents = r_.Be, t._wasm_run_page_annots = r_.Ce, t._wasm_run_page_widgets = r_.De, t._wasm_new_stext_page_from_page = r_.Ee, t._wasm_new_display_list_from_page = r_.Fe, t._wasm_new_display_list_from_page_contents = r_.Ge, t._wasm_page_label = r_.He, t._wasm_search_page = r_.Ie, t._wasm_new_outline_iterator = r_.Je, t._wasm_outline_iterator_next = r_.Ke, t._wasm_outline_iterator_prev = r_.Le, t._wasm_outline_iterator_up = r_.Me, t._wasm_outline_iterator_down = r_.Ne, t._wasm_outline_iterator_delete = r_.Oe, t._wasm_outline_iterator_item = r_.Pe, t._wasm_outline_iterator_insert = r_.Qe, t._wasm_outline_iterator_update = r_.Re, t._wasm_pdf_document_from_fz_document = r_.Se, t._wasm_pdf_page_from_fz_page = r_.Te, t._wasm_pdf_create_document = r_.Ue, t._wasm_pdf_version = r_.Ve, t._wasm_pdf_was_repaired = r_.We, t._wasm_pdf_has_unsaved_changes = r_.Xe, t._wasm_pdf_can_be_saved_incrementally = r_.Ye, t._wasm_pdf_count_versions = r_.Ze, t._wasm_pdf_count_unsaved_versions = r_._e, t._wasm_pdf_validate_change_history = r_.$e, t._wasm_pdf_enable_journal = r_.af, t._wasm_pdf_undoredo_state_position = r_.bf, t._wasm_pdf_undoredo_state_count = r_.cf, t._wasm_pdf_undoredo_step = r_.df, t._wasm_pdf_begin_operation = r_.ef, t._wasm_pdf_begin_implicit_operation = r_.ff, t._wasm_pdf_end_operation = r_.gf, t._wasm_pdf_abandon_operation = r_.hf, t._wasm_pdf_undo = r_.jf, t._wasm_pdf_redo = r_.kf, t._wasm_pdf_can_undo = r_.lf, t._wasm_pdf_can_redo = r_.mf, t._wasm_pdf_document_language = r_.nf, t._wasm_pdf_set_document_language = r_.of, t._wasm_pdf_trailer = r_.pf, t._wasm_pdf_xref_len = r_.qf, t._wasm_pdf_lookup_page_obj = r_.rf, t._wasm_pdf_add_object = r_.sf, t._wasm_pdf_create_object = r_.tf, t._wasm_pdf_delete_object = r_.uf, t._wasm_pdf_add_stream = r_.vf, t._wasm_pdf_add_simple_font = r_.wf, t._wasm_pdf_add_cjk_font = r_.xf, t._wasm_pdf_add_cid_font = r_.yf, t._wasm_pdf_add_image = r_.zf, t._wasm_pdf_load_image = r_.Af, t._wasm_pdf_set_page_tree_cache = r_.Bf, t._wasm_pdf_add_page = r_.Cf, t._wasm_pdf_insert_page = r_.Df, t._wasm_pdf_delete_page = r_.Ef, t._wasm_pdf_set_page_labels = r_.Ff, t._wasm_pdf_delete_page_labels = r_.Gf, t._wasm_pdf_is_embedded_file = r_.Hf, t._wasm_pdf_get_filespec_params = r_.If, t._wasm_pdf_add_embedded_file = r_.Jf, t._wasm_pdf_load_embedded_file_contents = r_.Kf, t._wasm_pdf_write_document_buffer = r_.Lf, t._wasm_pdf_js_supported = r_.Mf, t._wasm_pdf_enable_js = r_.Nf, t._wasm_pdf_disable_js = r_.Of, t._wasm_pdf_rearrange_pages = r_.Pf, t._wasm_pdf_subset_fonts = r_.Qf, t._wasm_pdf_bake_document = r_.Rf, t._wasm_pdf_count_layer_configs = r_.Sf, t._wasm_pdf_layer_config_creator = r_.Tf, t._wasm_pdf_layer_config_name = r_.Uf, t._wasm_pdf_select_layer_config = r_.Vf, t._wasm_pdf_count_layer_config_uis = r_.Wf, t._wasm_pdf_layer_config_ui_info = r_.Xf, t._wasm_pdf_count_layers = r_.Yf, t._wasm_pdf_layer_name = r_.Zf, t._wasm_pdf_layer_is_enabled = r_._f, t._wasm_pdf_enable_layer = r_.$f, t._wasm_pdf_page_transform = r_.ag, t._wasm_pdf_set_page_box = r_.bg, t._wasm_pdf_first_annot = r_.cg, t._wasm_pdf_next_annot = r_.dg, t._wasm_pdf_first_widget = r_.eg, t._wasm_pdf_next_widget = r_.fg, t._wasm_pdf_create_annot = r_.gg, t._wasm_pdf_delete_annot = r_.hg, t._wasm_pdf_update_page = r_.ig, t._wasm_pdf_redact_page = r_.jg, t._wasm_pdf_new_graft_map = r_.kg, t._wasm_pdf_graft_mapped_object = r_.lg, t._wasm_pdf_graft_object = r_.mg, t._wasm_pdf_graft_mapped_page = r_.ng, t._wasm_pdf_graft_page = r_.og, t._wasm_pdf_bound_annot = r_.pg, t._wasm_pdf_run_annot = r_.qg, t._wasm_pdf_new_pixmap_from_annot = r_.rg, t._wasm_pdf_new_display_list_from_annot = r_.sg, t._wasm_pdf_update_annot = r_.tg, t._wasm_pdf_annot_obj = r_.ug, t._wasm_pdf_annot_type = r_.vg, t._wasm_pdf_annot_flags = r_.wg, t._wasm_pdf_set_annot_flags = r_.xg, t._wasm_pdf_annot_contents = r_.yg, t._wasm_pdf_set_annot_contents = r_.zg, t._wasm_pdf_annot_name = r_.Ag, t._wasm_pdf_set_annot_name = r_.Bg, t._wasm_pdf_annot_author = r_.Cg, t._wasm_pdf_set_annot_author = r_.Dg, t._wasm_pdf_annot_subject = r_.Eg, t._wasm_pdf_set_annot_subject = r_.Fg, t._wasm_pdf_annot_creation_date = r_.Gg, t._wasm_pdf_set_annot_creation_date = r_.Hg, t._wasm_pdf_annot_modification_date = r_.Ig, t._wasm_pdf_set_annot_modification_date = r_.Jg, t._wasm_pdf_annot_border_width = r_.Kg, t._wasm_pdf_set_annot_border_width = r_.Lg, t._wasm_pdf_annot_border_style = r_.Mg, t._wasm_pdf_set_annot_border_style = r_.Ng, t._wasm_pdf_annot_border_effect = r_.Og, t._wasm_pdf_set_annot_border_effect = r_.Pg, t._wasm_pdf_annot_border_effect_intensity = r_.Qg, t._wasm_pdf_set_annot_border_effect_intensity = r_.Rg, t._wasm_pdf_annot_opacity = r_.Sg, t._wasm_pdf_set_annot_opacity = r_.Tg, t._wasm_pdf_annot_filespec = r_.Ug, t._wasm_pdf_set_annot_filespec = r_.Vg, t._wasm_pdf_annot_quadding = r_.Wg, t._wasm_pdf_set_annot_quadding = r_.Xg, t._wasm_pdf_annot_is_open = r_.Yg, t._wasm_pdf_set_annot_is_open = r_.Zg, t._wasm_pdf_annot_hidden_for_editing = r_._g, t._wasm_pdf_set_annot_hidden_for_editing = r_.$g, t._wasm_pdf_annot_icon_name = r_.ah, t._wasm_pdf_set_annot_icon_name = r_.bh, t._wasm_pdf_annot_intent = r_.ch, t._wasm_pdf_set_annot_intent = r_.dh, t._wasm_pdf_annot_callout_style = r_.eh, t._wasm_pdf_set_annot_callout_style = r_.fh, t._wasm_pdf_annot_line_leader = r_.gh, t._wasm_pdf_set_annot_line_leader = r_.hh, t._wasm_pdf_annot_line_leader_extension = r_.ih, t._wasm_pdf_set_annot_line_leader_extension = r_.jh, t._wasm_pdf_annot_line_leader_offset = r_.kh, t._wasm_pdf_set_annot_line_leader_offset = r_.lh, t._wasm_pdf_annot_line_caption = r_.mh, t._wasm_pdf_set_annot_line_caption = r_.nh, t._wasm_pdf_annot_rich_defaults = r_.oh, t._wasm_pdf_set_annot_rich_defaults = r_.ph, t._wasm_pdf_annot_callout_point = r_.qh, t._wasm_pdf_annot_line_caption_offset = r_.rh, t._wasm_pdf_annot_rect = r_.sh, t._wasm_pdf_annot_popup = r_.th, t._wasm_pdf_annot_quad_point_count = r_.uh, t._wasm_pdf_annot_quad_point = r_.vh, t._wasm_pdf_annot_vertex_count = r_.wh, t._wasm_pdf_annot_vertex = r_.xh, t._wasm_pdf_annot_ink_list_count = r_.yh, t._wasm_pdf_annot_ink_list_stroke_count = r_.zh, t._wasm_pdf_annot_ink_list_stroke_vertex = r_.Ah, t._wasm_pdf_annot_rich_contents = r_.Bh, t._wasm_pdf_annot_border_dash_count = r_.Ch, t._wasm_pdf_annot_border_dash_item = r_.Dh, t._wasm_pdf_annot_has_rect = r_.Eh, t._wasm_pdf_annot_has_ink_list = r_.Fh, t._wasm_pdf_annot_has_quad_points = r_.Gh, t._wasm_pdf_annot_has_vertices = r_.Hh, t._wasm_pdf_annot_has_line = r_.Ih, t._wasm_pdf_annot_has_interior_color = r_.Jh, t._wasm_pdf_annot_has_line_ending_styles = r_.Kh, t._wasm_pdf_annot_has_border = r_.Lh, t._wasm_pdf_annot_has_border_effect = r_.Mh, t._wasm_pdf_annot_has_icon_name = r_.Nh, t._wasm_pdf_annot_has_open = r_.Oh, t._wasm_pdf_annot_has_author = r_.Ph, t._wasm_pdf_annot_has_subject = r_.Qh, t._wasm_pdf_annot_has_filespec = r_.Rh, t._wasm_pdf_annot_has_callout = r_.Sh, t._wasm_pdf_annot_has_rich_contents = r_.Th, t._wasm_pdf_annot_language = r_.Uh, t._wasm_pdf_set_annot_language = r_.Vh, t._wasm_pdf_set_annot_popup = r_.Wh, t._wasm_pdf_set_annot_rect = r_.Xh, t._wasm_pdf_clear_annot_quad_points = r_.Yh, t._wasm_pdf_clear_annot_vertices = r_.Zh, t._wasm_pdf_clear_annot_ink_list = r_._h, t._wasm_pdf_clear_annot_border_dash = r_.$h, t._wasm_pdf_add_annot_quad_point = r_.ai, t._wasm_pdf_add_annot_vertex = r_.bi, t._wasm_pdf_add_annot_ink_list_stroke = r_.ci, t._wasm_pdf_add_annot_ink_list_stroke_vertex = r_.di, t._wasm_pdf_add_annot_border_dash_item = r_.ei, t._wasm_pdf_annot_line_ending_styles_start = r_.fi, t._wasm_pdf_annot_line_1 = r_.gi, t._wasm_pdf_annot_line_2 = r_.hi, t._wasm_pdf_set_annot_line = r_.ii, t._wasm_pdf_set_annot_callout_point = r_.ji, t._wasm_pdf_annot_callout_line = r_.ki, t._wasm_pdf_set_annot_callout_line = r_.li, t._wasm_pdf_set_annot_line_caption_offset = r_.mi, t._wasm_pdf_annot_line_ending_styles_end = r_.ni, t._wasm_pdf_set_annot_line_ending_styles = r_.oi, t._wasm_pdf_annot_color = r_.pi, t._wasm_pdf_annot_interior_color = r_.qi, t._wasm_pdf_set_annot_color = r_.ri, t._wasm_pdf_set_annot_interior_color = r_.si, t._wasm_pdf_set_annot_default_appearance = r_.ti, t._wasm_pdf_annot_default_appearance_font = r_.ui, t._wasm_pdf_annot_default_appearance_size = r_.vi, t._wasm_pdf_annot_default_appearance_color = r_.wi, t._wasm_pdf_set_annot_rich_contents = r_.xi, t._wasm_pdf_set_annot_stamp_image = r_.yi, t._wasm_pdf_set_annot_appearance_from_display_list = r_.zi, t._wasm_pdf_set_annot_appearance = r_.Ai, t._wasm_pdf_apply_redaction = r_.Bi, t._wasm_pdf_reset_form = r_.Ci, t._wasm_pdf_annot_field_type = r_.Di, t._wasm_pdf_annot_field_flags = r_.Ei, t._wasm_pdf_annot_field_label = r_.Fi, t._wasm_pdf_annot_field_value = r_.Gi, t._wasm_pdf_load_field_name = r_.Hi, t._wasm_pdf_annot_text_widget_max_len = r_.Ii, t._wasm_pdf_set_annot_text_field_value = r_.Ji, t._wasm_pdf_set_annot_choice_field_value = r_.Ki, t._wasm_pdf_annot_choice_field_option_count = r_.Li, t._wasm_pdf_annot_choice_field_option = r_.Mi, t._wasm_pdf_toggle_widget = r_.Ni, t._wasm_pdf_is_indirect = r_.Oi, t._wasm_pdf_is_bool = r_.Pi, t._wasm_pdf_is_int = r_.Qi, t._wasm_pdf_is_real = r_.Ri, t._wasm_pdf_is_number = r_.Si, t._wasm_pdf_is_name = r_.Ti, t._wasm_pdf_is_string = r_.Ui, t._wasm_pdf_is_array = r_.Vi, t._wasm_pdf_is_dict = r_.Wi, t._wasm_pdf_is_stream = r_.Xi, t._wasm_pdf_to_num = r_.Yi, t._wasm_pdf_to_bool = r_.Zi, t._wasm_pdf_to_real = r_._i, t._wasm_pdf_to_name = r_.$i, t._wasm_pdf_to_text_string = r_.aj, t._wasm_pdf_new_indirect = r_.bj, t._wasm_pdf_new_array = r_.cj, t._wasm_pdf_new_dict = r_.dj, t._wasm_pdf_new_bool = r_.ej, t._wasm_pdf_new_int = r_.fj, t._wasm_pdf_new_real = r_.gj, t._wasm_pdf_new_name = r_.hj, t._wasm_pdf_new_text_string = r_.ij, t._wasm_pdf_new_string = r_.jj, t._wasm_pdf_resolve_indirect = r_.kj, t._wasm_pdf_array_len = r_.lj, t._wasm_pdf_array_get = r_.mj, t._wasm_pdf_dict_get = r_.nj, t._wasm_pdf_dict_len = r_.oj, t._wasm_pdf_dict_get_key = r_.pj, t._wasm_pdf_dict_get_val = r_.qj, t._wasm_pdf_dict_get_inheritable = r_.rj, t._wasm_pdf_dict_gets = r_.sj, t._wasm_pdf_dict_gets_inheritable = r_.tj, t._wasm_pdf_dict_put = r_.uj, t._wasm_pdf_dict_puts = r_.vj, t._wasm_pdf_dict_del = r_.wj, t._wasm_pdf_dict_dels = r_.xj, t._wasm_pdf_array_put = r_.yj, t._wasm_pdf_array_push = r_.zj, t._wasm_pdf_array_delete = r_.Aj, t._wasm_pdf_sprint_obj = r_.Bj, t._wasm_pdf_load_stream = r_.Cj, t._wasm_pdf_load_raw_stream = r_.Dj, t._wasm_pdf_update_object = r_.Ej, t._wasm_pdf_update_stream = r_.Fj, t._wasm_pdf_to_string = r_.Gj, t._wasm_new_stream = r_.Hj, t._wasm_walk_path = r_.Ij, t._wasm_walk_text = r_.Jj, t._wasm_enable_log_callback = r_.Kj, t._wasm_new_js_device = r_.Lj, r_.Mj);
	return function() {
		if (t.preInit) for ("function" == typeof t.preInit && (t.preInit = [t.preInit]); t.preInit.length > 0;) t.preInit.shift()();
	}(), function _() {
		function e() {
			t.calledRun = !0, $ || (A = !0, r_.x(), a(t), t.onRuntimeInitialized?.(), function() {
				if (t.postRun) for ("function" == typeof t.postRun && (t.postRun = [t.postRun]); t.postRun.length;) L(t.postRun.shift());
				B(q);
			}());
		}
		C > 0 ? S = _ : (function() {
			if (t.preRun) for ("function" == typeof t.preRun && (t.preRun = [t.preRun]); t.preRun.length;) H(t.preRun.shift());
			B(z);
		}(), C > 0 ? S = _ : t.setStatus ? (t.setStatus("Running..."), setTimeout(() => {
			setTimeout(() => t.setStatus(""), 1), e();
		}, 1)) : e());
	}(), s;
};
// node_modules/mupdf/dist/mupdf.js
var node_fs = null;
if (typeof process !== "undefined" && process.versions && process.versions.node) node_fs = await __vitePreload(() => import("./__vite-browser-external-DLrI8pV5.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)), __vite__mapDeps([0,1]));
var libmupdf = await _(globalThis["$libmupdf_wasm_Module"]);
libmupdf._wasm_init_context();
function Malloc(size) {
	return libmupdf._wasm_malloc(size);
}
function Free(ptr) {
	libmupdf._wasm_free(ptr);
}
var memento = {
	listBlocks() {
		libmupdf._wasm_Memento_listBlocks();
	},
	checkAllMemory() {
		libmupdf._wasm_Memento_checkAllMemory();
	}
};
var Matrix = {
	identity: [
		1,
		0,
		0,
		1,
		0,
		0
	],
	scale(sx, sy) {
		return [
			sx,
			0,
			0,
			sy,
			0,
			0
		];
	},
	translate(tx, ty) {
		return [
			1,
			0,
			0,
			1,
			tx,
			ty
		];
	},
	rotate(d) {
		while (d < 0) d += 360;
		while (d >= 360) d -= 360;
		let s = Math.sin(d * Math.PI / 180);
		let c = Math.cos(d * Math.PI / 180);
		return [
			c,
			s,
			-s,
			c,
			0,
			0
		];
	},
	invert(m) {
		checkMatrix(m);
		let det = m[0] * m[3] - m[1] * m[2];
		if (det > -1e-23 && det < 1e-23) return m;
		let rdet = 1 / det;
		let inva = m[3] * rdet;
		let invb = -m[1] * rdet;
		let invc = -m[2] * rdet;
		let invd = m[0] * rdet;
		return [
			inva,
			invb,
			invc,
			invd,
			-m[4] * inva - m[5] * invc,
			-m[4] * invb - m[5] * invd
		];
	},
	concat(one, two) {
		checkMatrix(one);
		checkMatrix(two);
		return [
			one[0] * two[0] + one[1] * two[2],
			one[0] * two[1] + one[1] * two[3],
			one[2] * two[0] + one[3] * two[2],
			one[2] * two[1] + one[3] * two[3],
			one[4] * two[0] + one[5] * two[2] + two[4],
			one[4] * two[1] + one[5] * two[3] + two[5]
		];
	}
};
var Rect = {
	MIN_INF_RECT: 0x80000000,
	MAX_INF_RECT: 0x7fffff80,
	empty: [
		0x80000000,
		0x80000000,
		0x7fffff80,
		0x7fffff80
	],
	invalid: [
		0,
		0,
		-1,
		-1
	],
	infinite: [
		0x7fffff80,
		0x7fffff80,
		0x80000000,
		0x80000000
	],
	isEmpty: function(rect) {
		checkRect(rect);
		return rect[0] >= rect[2] || rect[1] >= rect[3];
	},
	isValid: function(rect) {
		checkRect(rect);
		return rect[0] <= rect[2] && rect[1] <= rect[3];
	},
	isInfinite: function(rect) {
		checkRect(rect);
		return rect[0] === Rect.MAX_INF_RECT && rect[1] === Rect.MAX_INF_RECT && rect[2] === Rect.MIN_INF_RECT && rect[3] === Rect.MIN_INF_RECT;
	},
	transform: function(rect, matrix) {
		checkRect(rect);
		checkMatrix(matrix);
		var t;
		if (Rect.isInfinite(rect)) return rect;
		if (!Rect.isValid(rect)) return rect;
		var ax0 = rect[0] * matrix[0];
		var ax1 = rect[2] * matrix[0];
		if (ax0 > ax1) t = ax0, ax0 = ax1, ax1 = t;
		var cy0 = rect[1] * matrix[2];
		var cy1 = rect[3] * matrix[2];
		if (cy0 > cy1) t = cy0, cy0 = cy1, cy1 = t;
		ax0 += cy0 + matrix[4];
		ax1 += cy1 + matrix[4];
		var bx0 = rect[0] * matrix[1];
		var bx1 = rect[2] * matrix[1];
		if (bx0 > bx1) t = bx0, bx0 = bx1, bx1 = t;
		var dy0 = rect[1] * matrix[3];
		var dy1 = rect[3] * matrix[3];
		if (dy0 > dy1) t = dy0, dy0 = dy1, dy1 = t;
		bx0 += dy0 + matrix[5];
		bx1 += dy1 + matrix[5];
		return [
			ax0,
			bx0,
			ax1,
			bx1
		];
	}
};
function enableICC() {
	libmupdf._wasm_enable_icc();
}
function disableICC() {
	libmupdf._wasm_disable_icc();
}
function setUserCSS(text) {
	libmupdf._wasm_set_user_css(STRING(text));
}
function emptyStore() {
	libmupdf._wasm_empty_store();
}
function shrinkStore(percent) {
	return libmupdf._wasm_shrink_store(percent);
}
function installLoadFontFunction(f) {
	$libmupdf_load_font_file_js = f;
}
var $libmupdf_log = null;
globalThis.$libmupdf_log_error = function(message) {
	$libmupdf_log?.error?.(fromString(message));
};
globalThis.$libmupdf_log_warning = function(message) {
	$libmupdf_log?.warning?.(fromString(message));
};
function setLog(log) {
	if (typeof log === "function") $libmupdf_log = {
		error: log,
		warning: log
	};
	else $libmupdf_log = log;
	libmupdf._wasm_enable_log_callback(log !== null);
}
var _wasm_int = Malloc(4);
var _wasm_point = Malloc(24) >> 2;
var _wasm_rect = Malloc(32) >> 2;
var _wasm_matrix = Malloc(24) >> 2;
var _wasm_color = Malloc(16) >> 2;
var _wasm_quad = Malloc(32) >> 2;
var _wasm_string = [0, 0];
function checkType(value, type) {
	if (typeof type === "string" && typeof value !== type) throw new TypeError("expected " + type);
	if (typeof type === "function" && !(value instanceof type)) throw new TypeError("expected " + type.name);
}
function checkPoint(value) {
	if (!Array.isArray(value) || value.length !== 2) throw new TypeError("expected point");
}
function checkRect(value) {
	if (!Array.isArray(value) || value.length !== 4) throw new TypeError("expected rectangle");
}
function checkMatrix(value) {
	if (!Array.isArray(value) || value.length !== 6) throw new TypeError("expected matrix");
}
function checkQuad(value) {
	if (!Array.isArray(value) || value.length !== 8) throw new TypeError("expected quad");
}
function checkColor(value) {
	if (!Array.isArray(value) || value.length !== 1 && value.length !== 3 && value.length !== 4) throw new TypeError("expected color array");
}
function checkAnnotColor(value) {
	if (!Array.isArray(value) || value.length !== 0 && value.length !== 1 && value.length !== 3 && value.length !== 4) throw new TypeError("expected color array");
}
function BUFFER(input) {
	if (input instanceof Buffer) return input.pointer;
	if (input instanceof ArrayBuffer || input instanceof Uint8Array) return new Buffer(input).pointer;
	if (typeof input === "string") return new Buffer(input).pointer;
	throw new TypeError("expected buffer");
}
function ENUM(value, list) {
	if (typeof value === "number") {
		if (value >= 0 && value < list.length) return value;
	}
	if (typeof value === "string") {
		let idx = list.indexOf(value);
		if (idx >= 0) return idx;
	}
	throw new TypeError(`invalid enum value ("${value}"; expected ${list.join(", ")})`);
}
function allocateUTF8(str) {
	var size = libmupdf.lengthBytesUTF8(str) + 1;
	var pointer = Malloc(size);
	libmupdf.stringToUTF8(str, pointer, size);
	return pointer;
}
function STRING_N(s, i) {
	if (_wasm_string[i]) {
		Free(_wasm_string[i]);
		_wasm_string[i] = 0;
	}
	return _wasm_string[i] = allocateUTF8(s);
}
function STRING(s) {
	return STRING_N(s, 0);
}
function STRING2(s) {
	return STRING_N(s, 1);
}
function STRING_OPT(s) {
	return typeof s === "string" ? STRING_N(s, 0) : 0;
}
function STRING2_OPT(s) {
	return typeof s === "string" ? STRING_N(s, 1) : 0;
}
function POINT(p) {
	libmupdf.HEAPF32[_wasm_point + 0] = p[0];
	libmupdf.HEAPF32[_wasm_point + 1] = p[1];
	return _wasm_point << 2;
}
function POINT2(p) {
	libmupdf.HEAPF32[_wasm_point + 2] = p[0];
	libmupdf.HEAPF32[_wasm_point + 3] = p[1];
	return _wasm_point + 2 << 2;
}
function POINT3(p) {
	libmupdf.HEAPF32[_wasm_point + 4] = p[0];
	libmupdf.HEAPF32[_wasm_point + 5] = p[1];
	return _wasm_point + 4 << 2;
}
function RECT(r) {
	libmupdf.HEAPF32[_wasm_rect + 0] = r[0];
	libmupdf.HEAPF32[_wasm_rect + 1] = r[1];
	libmupdf.HEAPF32[_wasm_rect + 2] = r[2];
	libmupdf.HEAPF32[_wasm_rect + 3] = r[3];
	return _wasm_rect << 2;
}
function RECT2(r) {
	libmupdf.HEAPF32[_wasm_rect + 4] = r[0];
	libmupdf.HEAPF32[_wasm_rect + 5] = r[1];
	libmupdf.HEAPF32[_wasm_rect + 6] = r[2];
	libmupdf.HEAPF32[_wasm_rect + 7] = r[3];
	return _wasm_rect + 4 << 2;
}
function MATRIX(m) {
	libmupdf.HEAPF32[_wasm_matrix + 0] = m[0];
	libmupdf.HEAPF32[_wasm_matrix + 1] = m[1];
	libmupdf.HEAPF32[_wasm_matrix + 2] = m[2];
	libmupdf.HEAPF32[_wasm_matrix + 3] = m[3];
	libmupdf.HEAPF32[_wasm_matrix + 4] = m[4];
	libmupdf.HEAPF32[_wasm_matrix + 5] = m[5];
	return _wasm_matrix << 2;
}
function QUAD(q) {
	libmupdf.HEAPF32[_wasm_quad + 0] = q[0];
	libmupdf.HEAPF32[_wasm_quad + 1] = q[1];
	libmupdf.HEAPF32[_wasm_quad + 2] = q[2];
	libmupdf.HEAPF32[_wasm_quad + 3] = q[3];
	libmupdf.HEAPF32[_wasm_quad + 4] = q[4];
	libmupdf.HEAPF32[_wasm_quad + 5] = q[5];
	libmupdf.HEAPF32[_wasm_quad + 6] = q[6];
	libmupdf.HEAPF32[_wasm_quad + 7] = q[7];
	return _wasm_quad << 2;
}
function COLOR(c) {
	if (typeof c !== "undefined") switch (c.length) {
		case 0: break;
		case 1:
			libmupdf.HEAPF32[_wasm_color + 0] = c[0];
			break;
		case 3:
			libmupdf.HEAPF32[_wasm_color + 0] = c[0];
			libmupdf.HEAPF32[_wasm_color + 1] = c[1];
			libmupdf.HEAPF32[_wasm_color + 2] = c[2];
			break;
		case 4:
			libmupdf.HEAPF32[_wasm_color + 0] = c[0];
			libmupdf.HEAPF32[_wasm_color + 1] = c[1];
			libmupdf.HEAPF32[_wasm_color + 2] = c[2];
			libmupdf.HEAPF32[_wasm_color + 3] = c[3];
	}
	return _wasm_color << 2;
}
function ensureOptions(value) {
	if (value === void 0 || value === null) return "";
	if (typeof value === "string") return value;
	return JSON.stringify(value);
}
function fromColor(n) {
	if (n === 1) return [libmupdf.HEAPF32[_wasm_color]];
	if (n === 3) return [
		libmupdf.HEAPF32[_wasm_color + 0],
		libmupdf.HEAPF32[_wasm_color + 1],
		libmupdf.HEAPF32[_wasm_color + 2]
	];
	if (n === 4) return [
		libmupdf.HEAPF32[_wasm_color + 0],
		libmupdf.HEAPF32[_wasm_color + 1],
		libmupdf.HEAPF32[_wasm_color + 2],
		libmupdf.HEAPF32[_wasm_color + 3]
	];
	throw new TypeError("invalid number of components for Color: " + n);
}
function fromAnnotColor(n) {
	if (n === 0) return [];
	return fromColor(n);
}
function fromColorArray(n, ptr) {
	let addr = ptr >> 2;
	let color = [];
	for (let i = 0; i < n; ++i) color.push(libmupdf.HEAPF32[addr + i]);
	return color;
}
function fromStringOrNull(ptr) {
	if (ptr === 0) return null;
	return libmupdf.UTF8ToString(ptr);
}
function fromString(ptr) {
	return libmupdf.UTF8ToString(ptr);
}
function fromStringFree(ptr) {
	let str = libmupdf.UTF8ToString(ptr);
	Free(ptr);
	return str;
}
function fromPoint(ptr) {
	let addr = ptr >> 2;
	return [libmupdf.HEAPF32[addr + 0], libmupdf.HEAPF32[addr + 1]];
}
function fromRect(ptr) {
	let addr = ptr >> 2;
	return [
		libmupdf.HEAPF32[addr + 0],
		libmupdf.HEAPF32[addr + 1],
		libmupdf.HEAPF32[addr + 2],
		libmupdf.HEAPF32[addr + 3]
	];
}
function fromMatrix(ptr) {
	let addr = ptr >> 2;
	return [
		libmupdf.HEAPF32[addr + 0],
		libmupdf.HEAPF32[addr + 1],
		libmupdf.HEAPF32[addr + 2],
		libmupdf.HEAPF32[addr + 3],
		libmupdf.HEAPF32[addr + 4],
		libmupdf.HEAPF32[addr + 5]
	];
}
function fromQuad(ptr) {
	let addr = ptr >> 2;
	return [
		libmupdf.HEAPF32[addr + 0],
		libmupdf.HEAPF32[addr + 1],
		libmupdf.HEAPF32[addr + 2],
		libmupdf.HEAPF32[addr + 3],
		libmupdf.HEAPF32[addr + 4],
		libmupdf.HEAPF32[addr + 5],
		libmupdf.HEAPF32[addr + 6],
		libmupdf.HEAPF32[addr + 7]
	];
}
function fromBuffer(ptr) {
	let data = libmupdf._wasm_buffer_get_data(ptr);
	let size = libmupdf._wasm_buffer_get_len(ptr);
	return libmupdf.HEAPU8.slice(data, data + size);
}
function fromLayerConfigUIInfo(ptr) {
	return {
		text: libmupdf._wasm_pdf_layer_config_ui_get_text(ptr),
		depth: libmupdf._wasm_pdf_layer_config_ui_get_depth(ptr),
		type: libmupdf._wasm_pdf_layer_config_ui_get_type(ptr),
		selected: libmupdf._wasm_pdf_layer_config_ui_get_selected(ptr),
		locked: libmupdf._wasm_pdf_layer_config_ui_get_locked(ptr)
	};
}
function colorFromNumber(argb) {
	var r = argb >> 16 & 255;
	var g = argb >> 8 & 255;
	var b = argb & 255;
	return [
		r / 255,
		g / 255,
		b / 255
	];
}
function runSearch(searchFun, haystack, needle, options) {
	const max_hits = 500;
	checkType(needle, "string");
	options = ensureOptions(options);
	let hits = 0;
	let marks = 0;
	try {
		hits = Malloc(32 * max_hits);
		marks = Malloc(4 * max_hits);
		let n = searchFun(haystack, STRING(needle), marks, hits, max_hits, STRING2(options));
		let outer = [];
		if (n > 0) {
			let inner = [];
			for (let i = 0; i < n; ++i) {
				let mark = libmupdf.HEAP32[(marks >> 2) + i];
				let quad = fromQuad(hits + i * 32);
				if (i > 0 && mark) {
					outer.push(inner);
					inner = [];
				}
				inner.push(quad);
			}
			outer.push(inner);
		}
		return outer;
	} finally {
		Free(marks);
		Free(hits);
	}
}
var Userdata = class {
	constructor(pointer) {
		if (typeof pointer !== "number") throw new Error("invalid pointer: " + typeof pointer);
		if (pointer !== 0) {
			let ctor = this.constructor;
			if (!ctor._finalizer) ctor._finalizer = new FinalizationRegistry(ctor._drop);
			ctor._finalizer.register(this, pointer, this);
		}
		this.pointer = pointer;
	}
	destroy() {
		if (this.pointer !== 0) {
			let ctor = this.constructor;
			ctor._finalizer.unregister(this);
			ctor._drop(this.pointer);
		}
		this.pointer = 0;
	}
	[Symbol.for("nodejs.util.inspect.custom")]() {
		return this.toString();
	}
	toString() {
		return `[${this.constructor.name} ${this.pointer}]`;
	}
	valueOf() {
		throw new Error("cannot convert Userdata to Javascript value");
	}
};
var Buffer = class Buffer extends Userdata {
	constructor(arg) {
		if (typeof arg === "undefined") super(libmupdf._wasm_new_buffer(1024));
		else if (typeof arg === "number") super(arg);
		else if (typeof arg === "string") {
			let data_len = libmupdf.lengthBytesUTF8(arg);
			let data_ptr = Malloc(data_len + 1);
			libmupdf.stringToUTF8(arg, data_ptr, data_len + 1);
			super(libmupdf._wasm_new_buffer_from_data(data_ptr, data_len));
		} else if (arg instanceof ArrayBuffer || arg instanceof Uint8Array) {
			let data_len = arg.byteLength;
			let data_ptr = Malloc(data_len);
			libmupdf.HEAPU8.set(new Uint8Array(arg), data_ptr);
			super(libmupdf._wasm_new_buffer_from_data(data_ptr, data_len));
		}
	}
	get length() {
		return this.getLength();
	}
	set length(_) {
		throw new TypeError("buffer length is read-only");
	}
	getLength() {
		return libmupdf._wasm_buffer_get_len(this.pointer);
	}
	readByte(at) {
		let data = libmupdf._wasm_buffer_get_data(this.pointer);
		return libmupdf.HEAPU8[data + at];
	}
	write(s) {
		libmupdf._wasm_append_string(this.pointer, STRING(s));
	}
	writeByte(b) {
		libmupdf._wasm_append_byte(this.pointer, b);
	}
	writeLine(s) {
		this.write(s);
		this.writeByte(10);
	}
	writeBuffer(other) {
		libmupdf._wasm_append_buffer(this.pointer, BUFFER(other));
	}
	asUint8Array() {
		let data = libmupdf._wasm_buffer_get_data(this.pointer);
		let size = libmupdf._wasm_buffer_get_len(this.pointer);
		return libmupdf.HEAPU8.subarray(data, data + size);
	}
	slice(start, end) {
		if (typeof end === "undefined") end = this.getLength();
		return new Buffer(libmupdf._wasm_slice_buffer(this.pointer, start, end));
	}
	asString() {
		return fromString(libmupdf._wasm_string_from_buffer(this.pointer));
	}
	save(filename) {
		if (node_fs) node_fs.writeFileSync(filename, this.asUint8Array());
		else throw new Error("missing 'fs' module");
	}
};
Buffer._drop = libmupdf._wasm_drop_buffer;
var ColorSpace = class ColorSpace extends Userdata {
	constructor(from, name) {
		if (typeof from === "number") super(from);
		else {
			if (typeof from === "string") {
				if (node_fs) from = node_fs.readFileSync(from);
				else throw new Error("missing 'fs' module");
			}
			super(libmupdf._wasm_new_icc_colorspace(STRING_OPT(name), BUFFER(from)));
		}
	}
	getName() {
		return fromString(libmupdf._wasm_colorspace_get_name(this.pointer));
	}
	getType() {
		return ColorSpace.COLORSPACE_TYPES[libmupdf._wasm_colorspace_get_type(this.pointer)] || "None";
	}
	getNumberOfComponents() {
		return libmupdf._wasm_colorspace_get_n(this.pointer);
	}
	isGray() {
		return this.getType() === "Gray";
	}
	isRGB() {
		return this.getType() === "RGB";
	}
	isCMYK() {
		return this.getType() === "CMYK";
	}
	isIndexed() {
		return this.getType() === "Indexed";
	}
	isLab() {
		return this.getType() === "Lab";
	}
	isDeviceN() {
		return this.getType() === "Separation";
	}
	isSubtractive() {
		return this.getType() === "CMYK" || this.getType() === "Separation";
	}
	toString() {
		return "[ColorSpace " + this.getName() + "]";
	}
};
ColorSpace._drop = libmupdf._wasm_drop_colorspace;
ColorSpace.COLORSPACE_TYPES = [
	"None",
	"Gray",
	"RGB",
	"BGR",
	"CMYK",
	"Lab",
	"Indexed",
	"Separation"
];
ColorSpace.DeviceGray = new ColorSpace(libmupdf._wasm_device_gray());
ColorSpace.DeviceRGB = new ColorSpace(libmupdf._wasm_device_rgb());
ColorSpace.DeviceBGR = new ColorSpace(libmupdf._wasm_device_bgr());
ColorSpace.DeviceCMYK = new ColorSpace(libmupdf._wasm_device_cmyk());
ColorSpace.Lab = new ColorSpace(libmupdf._wasm_device_lab());
var Font = class Font extends Userdata {
	constructor(name_or_pointer, data, subfont = 0) {
		let pointer = 0;
		if (typeof name_or_pointer === "number") pointer = libmupdf._wasm_keep_font(name_or_pointer);
		else {
			if (typeof data === "string") {
				if (node_fs) data = node_fs.readFileSync(data);
				else throw new Error("missing 'fs' module");
			}
			if (data) pointer = libmupdf._wasm_new_font_from_buffer(STRING(name_or_pointer), BUFFER(data), subfont);
			else if (name_or_pointer === "zh-Hant") pointer = libmupdf._wasm_new_cjk_font(Font.ADOBE_CNS);
			else if (name_or_pointer === "zh-Hans") pointer = libmupdf._wasm_new_cjk_font(Font.ADOBE_GB);
			else if (name_or_pointer === "ja") pointer = libmupdf._wasm_new_cjk_font(Font.ADOBE_JAPAN);
			else if (name_or_pointer === "ko") pointer = libmupdf._wasm_new_cjk_font(Font.ADOBE_KOREA);
			else pointer = libmupdf._wasm_new_base14_font(STRING(name_or_pointer));
		}
		super(pointer);
	}
	getName() {
		return fromString(libmupdf._wasm_font_get_name(this.pointer));
	}
	encodeCharacter(uni) {
		if (typeof uni === "string") uni = uni.charCodeAt(0);
		return libmupdf._wasm_encode_character(this.pointer, uni);
	}
	advanceGlyph(gid, wmode = 0) {
		return libmupdf._wasm_advance_glyph(this.pointer, gid, wmode);
	}
	isMono() {
		return !!libmupdf._wasm_font_is_monospaced(this.pointer);
	}
	isSerif() {
		return !!libmupdf._wasm_font_is_serif(this.pointer);
	}
	isBold() {
		return !!libmupdf._wasm_font_is_bold(this.pointer);
	}
	isItalic() {
		return !!libmupdf._wasm_font_is_italic(this.pointer);
	}
};
Font._drop = libmupdf._wasm_drop_font;
Font.SIMPLE_ENCODING = [
	"Latin",
	"Greek",
	"Cyrillic"
];
Font.SIMPLE_ENCODING_LATIN = "Latin";
Font.SIMPLE_ENCODING_GREEK = "Greek";
Font.SIMPLE_ENCODING_CYRILLIC = "Cyrillic";
Font.ADOBE_CNS = 0;
Font.ADOBE_GB = 1;
Font.ADOBE_JAPAN = 2;
Font.ADOBE_KOREA = 3;
Font.CJK_ORDERING_BY_LANG = {
	"Adobe-CNS1": 0,
	"Adobe-GB1": 1,
	"Adobe-Japan1": 2,
	"Adobe-Korea1": 3,
	"zh-Hant": 0,
	"zh-TW": 0,
	"zh-HK": 0,
	"zh-Hans": 1,
	"zh-CN": 1,
	"ja": 2,
	"ko": 3
};
var Image = class Image extends Userdata {
	constructor(data, mask) {
		let pointer = 0;
		if (typeof data === "number") pointer = libmupdf._wasm_keep_image(data);
		else if (data instanceof Pixmap) pointer = libmupdf._wasm_new_image_from_pixmap(data.pointer, mask ? mask.pointer : 0);
		else {
			if (typeof data === "string") {
				if (node_fs) data = node_fs.readFileSync(data);
				else throw new Error("missing 'fs' module");
			}
			pointer = libmupdf._wasm_new_image_from_buffer(BUFFER(data));
		}
		super(pointer);
	}
	getWidth() {
		return libmupdf._wasm_image_get_w(this.pointer);
	}
	getHeight() {
		return libmupdf._wasm_image_get_h(this.pointer);
	}
	getNumberOfComponents() {
		return libmupdf._wasm_image_get_n(this.pointer);
	}
	getBitsPerComponent() {
		return libmupdf._wasm_image_get_bpc(this.pointer);
	}
	getXResolution() {
		return libmupdf._wasm_image_get_xres(this.pointer);
	}
	getYResolution() {
		return libmupdf._wasm_image_get_yres(this.pointer);
	}
	getImageMask() {
		return !!libmupdf._wasm_image_get_imagemask(this.pointer);
	}
	getColorSpace() {
		let cs = libmupdf._wasm_image_get_colorspace(this.pointer);
		if (cs) return new ColorSpace(libmupdf._wasm_keep_colorspace(cs));
		return null;
	}
	getMask() {
		let mask = libmupdf._wasm_image_get_mask(this.pointer);
		if (mask) return new Image(libmupdf._wasm_keep_image(mask));
		return null;
	}
	toPixmap() {
		return new Pixmap(libmupdf._wasm_get_pixmap_from_image(this.pointer));
	}
};
Image._drop = libmupdf._wasm_drop_image;
var StrokeState = class StrokeState extends Userdata {
	constructor(data) {
		if (typeof data === "number") {
			super(data);
			return this;
		}
		super(libmupdf._wasm_new_stroke_state(data?.dashes?.length ?? 0));
		let lineCap = ENUM(data.lineCap, StrokeState.LINE_CAP);
		let lineJoin = ENUM(data.lineJoin, StrokeState.LINE_JOIN);
		libmupdf._wasm_stroke_state_set_start_cap(this.pointer, lineCap);
		libmupdf._wasm_stroke_state_set_dash_cap(this.pointer, lineCap);
		libmupdf._wasm_stroke_state_set_end_cap(this.pointer, lineCap);
		libmupdf._wasm_stroke_state_set_linejoin(this.pointer, lineJoin);
		libmupdf._wasm_stroke_state_set_linewidth(this.pointer, data.lineWidth);
		libmupdf._wasm_stroke_state_set_miterlimit(this.pointer, data.miterLimit);
		libmupdf._wasm_stroke_state_set_dash_phase(this.pointer, data.dashPhase ?? 0);
		if (data.dashes) for (let i = 0; i < data.dashes.length; ++i) libmupdf._wasm_stroke_state_set_dash_item(this.pointer, i, data.dashes[i] ?? 0);
	}
	getLineCap() {
		return libmupdf._wasm_stroke_state_get_start_cap(this.pointer);
	}
	getLineJoin() {
		return libmupdf._wasm_stroke_state_get_linejoin(this.pointer);
	}
	getLineWidth() {
		return libmupdf._wasm_stroke_state_get_linewidth(this.pointer);
	}
	getMiterLimit() {
		return libmupdf._wasm_stroke_state_get_miterlimit(this.pointer);
	}
	getDashPhase() {
		return libmupdf._wasm_stroke_state_get_dash_phase(this.pointer);
	}
	getDashes() {
		var n = libmupdf._wasm_stroke_state_get_dash_len(this.pointer);
		if (n > 0) {
			var out = [];
			for (let i = 0; i < n; ++i) out[i] = libmupdf._wasm_stroke_state_get_dash_item(this.pointer, i);
			return out;
		}
		return null;
	}
};
StrokeState._drop = libmupdf._wasm_drop_stroke_state;
StrokeState.LINE_CAP = [
	"Butt",
	"Round",
	"Square",
	"Triangle"
];
StrokeState.LINE_JOIN = [
	"Miter",
	"Round",
	"Bevel",
	"MiterXPS"
];
var Path = class extends Userdata {
	constructor(pointer) {
		if (typeof pointer === "number") super(pointer);
		else super(libmupdf._wasm_new_path());
	}
	getBounds(strokeState, transform) {
		if (strokeState !== null) checkType(strokeState, StrokeState);
		checkMatrix(transform);
		return fromRect(libmupdf._wasm_bound_path(this.pointer, strokeState?.pointer, MATRIX(transform)));
	}
	moveTo(x, y) {
		checkType(x, "number");
		checkType(y, "number");
		libmupdf._wasm_moveto(this.pointer, x, y);
	}
	lineTo(x, y) {
		checkType(x, "number");
		checkType(y, "number");
		libmupdf._wasm_lineto(this.pointer, x, y);
	}
	curveTo(x1, y1, x2, y2, x3, y3) {
		checkType(x1, "number");
		checkType(y1, "number");
		checkType(x2, "number");
		checkType(y2, "number");
		checkType(x3, "number");
		checkType(y3, "number");
		libmupdf._wasm_curveto(this.pointer, x1, y1, x2, y2, x3, y3);
	}
	curveToV(cx, cy, ex, ey) {
		checkType(cx, "number");
		checkType(cy, "number");
		checkType(ex, "number");
		checkType(ey, "number");
		libmupdf._wasm_curvetov(this.pointer, cx, cy, ex, ey);
	}
	curveToY(cx, cy, ex, ey) {
		checkType(cx, "number");
		checkType(cy, "number");
		checkType(ex, "number");
		checkType(ey, "number");
		libmupdf._wasm_curvetoy(this.pointer, cx, cy, ex, ey);
	}
	closePath() {
		libmupdf._wasm_closepath(this.pointer);
	}
	rect(x1, y1, x2, y2) {
		checkType(x1, "number");
		checkType(y1, "number");
		checkType(x2, "number");
		checkType(y2, "number");
		libmupdf._wasm_rectto(this.pointer, x1, y1, x2, y2);
	}
	transform(matrix) {
		checkMatrix(matrix);
		libmupdf._wasm_transform_path(this.pointer, MATRIX(matrix));
	}
	walk(walker) {
		let id = $libmupdf_path_id++;
		$libmupdf_path_table.set(id, walker);
		libmupdf._wasm_walk_path(this.pointer, id);
		$libmupdf_path_table.delete(id);
	}
};
Path._drop = libmupdf._wasm_drop_path;
var Text = class extends Userdata {
	constructor(pointer) {
		if (typeof pointer === "number") super(pointer);
		else super(libmupdf._wasm_new_text());
	}
	getBounds(strokeState, transform) {
		if (strokeState !== null) checkType(strokeState, StrokeState);
		checkMatrix(transform);
		return fromRect(libmupdf._wasm_bound_text(this.pointer, strokeState?.pointer, MATRIX(transform)));
	}
	showGlyph(font, trm, gid, uni, wmode = 0) {
		checkType(font, Font);
		checkMatrix(trm);
		checkType(gid, "number");
		checkType(uni, "number");
		libmupdf._wasm_show_glyph(this.pointer, font.pointer, MATRIX(trm), gid, uni, wmode);
	}
	showString(font, trm, str, wmode = 0) {
		checkType(font, Font);
		checkMatrix(trm);
		checkType(str, "string");
		return fromMatrix(libmupdf._wasm_show_string(this.pointer, font.pointer, MATRIX(trm), STRING(str), wmode));
	}
	walk(walker) {
		let id = $libmupdf_text_id++;
		$libmupdf_text_table.set(id, walker);
		libmupdf._wasm_walk_text(this.pointer, id);
		$libmupdf_text_table.delete(id);
	}
};
Text._drop = libmupdf._wasm_drop_text;
var DisplayList = class extends Userdata {
	constructor(arg1) {
		let pointer = 0;
		if (typeof arg1 === "number") pointer = arg1;
		else {
			checkRect(arg1);
			pointer = libmupdf._wasm_new_display_list(RECT(arg1));
		}
		super(pointer);
	}
	getBounds() {
		return fromRect(libmupdf._wasm_bound_display_list(this.pointer));
	}
	toPixmap(matrix, colorspace, alpha = false) {
		checkMatrix(matrix);
		checkType(colorspace, ColorSpace);
		return new Pixmap(libmupdf._wasm_new_pixmap_from_display_list(this.pointer, MATRIX(matrix), colorspace.pointer, alpha));
	}
	toStructuredText(options) {
		options = ensureOptions(options);
		return new StructuredText(libmupdf._wasm_new_stext_page_from_display_list(this.pointer, STRING(options)));
	}
	run(device, matrix) {
		checkType(device, Device);
		checkMatrix(matrix);
		libmupdf._wasm_run_display_list(this.pointer, device.pointer, MATRIX(matrix));
	}
	search(needle, options) {
		return runSearch(libmupdf._wasm_search_display_list, this.pointer, needle, options);
	}
};
DisplayList._drop = libmupdf._wasm_drop_display_list;
var Pixmap = class Pixmap extends Userdata {
	constructor(arg1, bbox, alpha = false) {
		if (typeof arg1 === "number") super(arg1);
		if (arg1 instanceof ColorSpace) {
			checkRect(bbox);
			super(libmupdf._wasm_new_pixmap_with_bbox(arg1.pointer, RECT(bbox), alpha));
		}
		if (arg1 === null) {
			checkRect(bbox);
			super(libmupdf._wasm_new_pixmap_with_bbox(0, RECT(bbox), alpha));
		}
	}
	getBounds() {
		let x = libmupdf._wasm_pixmap_get_x(this.pointer);
		let y = libmupdf._wasm_pixmap_get_y(this.pointer);
		let w = libmupdf._wasm_pixmap_get_w(this.pointer);
		let h = libmupdf._wasm_pixmap_get_h(this.pointer);
		return [
			x,
			y,
			x + w,
			y + h
		];
	}
	clear(value) {
		if (typeof value === "undefined") libmupdf._wasm_clear_pixmap(this.pointer);
		else libmupdf._wasm_clear_pixmap_with_value(this.pointer, value);
	}
	getWidth() {
		return libmupdf._wasm_pixmap_get_w(this.pointer);
	}
	getHeight() {
		return libmupdf._wasm_pixmap_get_h(this.pointer);
	}
	getX() {
		return libmupdf._wasm_pixmap_get_x(this.pointer);
	}
	getY() {
		return libmupdf._wasm_pixmap_get_y(this.pointer);
	}
	getStride() {
		return libmupdf._wasm_pixmap_get_stride(this.pointer);
	}
	getNumberOfComponents() {
		return libmupdf._wasm_pixmap_get_n(this.pointer);
	}
	getAlpha() {
		return libmupdf._wasm_pixmap_get_alpha(this.pointer);
	}
	getXResolution() {
		return libmupdf._wasm_pixmap_get_xres(this.pointer);
	}
	getYResolution() {
		return libmupdf._wasm_pixmap_get_yres(this.pointer);
	}
	setResolution(x, y) {
		libmupdf._wasm_pixmap_set_xres(this.pointer, x);
		libmupdf._wasm_pixmap_set_yres(this.pointer, y);
	}
	getColorSpace() {
		let cs = libmupdf._wasm_pixmap_get_colorspace(this.pointer);
		if (cs) return new ColorSpace(libmupdf._wasm_keep_colorspace(cs));
		return null;
	}
	getPixels() {
		let s = libmupdf._wasm_pixmap_get_stride(this.pointer);
		let h = libmupdf._wasm_pixmap_get_h(this.pointer);
		let p = libmupdf._wasm_pixmap_get_samples(this.pointer);
		return new Uint8ClampedArray(libmupdf.HEAPU8.buffer, p, s * h);
	}
	asPNG() {
		let buf = libmupdf._wasm_new_buffer_from_pixmap_as_png(this.pointer);
		try {
			return fromBuffer(buf);
		} finally {
			libmupdf._wasm_drop_buffer(buf);
		}
	}
	asPSD() {
		let buf = libmupdf._wasm_new_buffer_from_pixmap_as_psd(this.pointer);
		try {
			return fromBuffer(buf);
		} finally {
			libmupdf._wasm_drop_buffer(buf);
		}
	}
	asPAM() {
		let buf = libmupdf._wasm_new_buffer_from_pixmap_as_pam(this.pointer);
		try {
			return fromBuffer(buf);
		} finally {
			libmupdf._wasm_drop_buffer(buf);
		}
	}
	asJPEG(quality, invert_cmyk = false) {
		let buf = libmupdf._wasm_new_buffer_from_pixmap_as_jpeg(this.pointer, quality, invert_cmyk);
		try {
			return fromBuffer(buf);
		} finally {
			libmupdf._wasm_drop_buffer(buf);
		}
	}
	invert() {
		libmupdf._wasm_invert_pixmap(this.pointer);
	}
	invertLuminance() {
		libmupdf._wasm_invert_pixmap_luminance(this.pointer);
	}
	gamma(p) {
		libmupdf._wasm_gamma_pixmap(this.pointer, p);
	}
	tint(black, white) {
		let black_hex = 0;
		let white_hex = 0xffffff;
		if (typeof black === "number") black_hex = black;
		else if (black instanceof Array && black.length === 3) black_hex = black[0] * 255 << 16 | black[1] * 255 << 8 | black[2] * 255;
		if (typeof white === "number") white_hex = white;
		else if (white instanceof Array && white.length === 3) white = white[0] * 255 << 16 | white[1] * 255 << 8 | white[2] * 255;
		libmupdf._wasm_tint_pixmap(this.pointer, black_hex, white_hex);
	}
	convertToColorSpace(colorspace, keepAlpha = false) {
		checkType(colorspace, ColorSpace);
		checkType(keepAlpha, "boolean");
		return new Pixmap(libmupdf._wasm_convert_pixmap(this.pointer, colorspace.pointer, keepAlpha));
	}
	warp(points, width, height) {
		let quad = points.flat();
		checkQuad(quad);
		checkType(width, "number");
		checkType(height, "number");
		return new Pixmap(libmupdf._wasm_warp_pixmap(this.pointer, QUAD(quad), width, height));
	}
};
Pixmap._drop = libmupdf._wasm_drop_pixmap;
var Shade = class extends Userdata {
	getBounds() {
		return fromRect(libmupdf._wasm_bound_shade(this.pointer));
	}
};
Shade._drop = libmupdf._wasm_drop_shade;
var StructuredText = class StructuredText extends Userdata {
	walk(walker) {
		let block = libmupdf._wasm_stext_page_get_first_block(this.pointer);
		while (block) {
			let block_type = libmupdf._wasm_stext_block_get_type(block);
			let block_bbox = fromRect(libmupdf._wasm_stext_block_get_bbox(block));
			if (block_type === 0) {
				if (walker.beginTextBlock) walker.beginTextBlock(block_bbox);
				let line = libmupdf._wasm_stext_block_get_first_line(block);
				while (line) {
					let line_bbox = fromRect(libmupdf._wasm_stext_line_get_bbox(line));
					let line_wmode = libmupdf._wasm_stext_line_get_wmode(line);
					let line_dir = fromPoint(libmupdf._wasm_stext_line_get_dir(line));
					if (walker.beginLine) walker.beginLine(line_bbox, line_wmode, line_dir);
					if (walker.onChar) {
						let ch = libmupdf._wasm_stext_line_get_first_char(line);
						while (ch) {
							let ch_rune = String.fromCharCode(libmupdf._wasm_stext_char_get_c(ch));
							let ch_origin = fromPoint(libmupdf._wasm_stext_char_get_origin(ch));
							let ch_font = new Font(libmupdf._wasm_stext_char_get_font(ch));
							let ch_size = libmupdf._wasm_stext_char_get_size(ch);
							let ch_quad = fromQuad(libmupdf._wasm_stext_char_get_quad(ch));
							let ch_color = colorFromNumber(libmupdf._wasm_stext_char_get_argb(ch));
							let ch_bidi = libmupdf._wasm_stext_char_get_bidi(ch);
							walker.onChar(ch_rune, ch_origin, ch_font, ch_size, ch_quad, ch_color, ch_bidi);
							ch = libmupdf._wasm_stext_char_get_next(ch);
						}
					}
					if (walker.endLine) walker.endLine();
					line = libmupdf._wasm_stext_line_get_next(line);
				}
				if (walker.endTextBlock) walker.endTextBlock();
			} else if (block_type === 1) {
				if (walker.onImageBlock) {
					let matrix = fromMatrix(libmupdf._wasm_stext_block_get_transform(block));
					let image = new Image(libmupdf._wasm_stext_block_get_image(block));
					walker.onImageBlock(block_bbox, matrix, image);
				}
			} else if (block_type === 2) {} else if (block_type === 3) {
				if (walker.onVector) {
					let v_flags_word = libmupdf._wasm_stext_block_get_v_flags(block);
					let v_flags = {
						isStroked: !!(v_flags_word & 1),
						isRectangle: !!(v_flags_word & 2)
					};
					let v_color = colorFromNumber(libmupdf._wasm_stext_block_get_v_argb(block));
					walker.onVector(block_bbox, v_flags, v_color);
				}
			} else if (block_type === 4) {}
			block = libmupdf._wasm_stext_block_get_next(block);
		}
	}
	asJSON(scale = 1) {
		return fromStringFree(libmupdf._wasm_print_stext_page_as_json(this.pointer, scale));
	}
	asHTML(id) {
		return fromStringFree(libmupdf._wasm_print_stext_page_as_html(this.pointer, id));
	}
	asText() {
		return fromStringFree(libmupdf._wasm_print_stext_page_as_text(this.pointer));
	}
	snap(p, q, mode) {
		let mm = ENUM(mode, StructuredText.SELECT_MODE);
		return fromQuad(libmupdf._wasm_snap_selection(this.pointer, POINT(p), POINT2(q), mm));
	}
	copy(p, q) {
		return fromStringFree(libmupdf._wasm_copy_selection(this.pointer, POINT(p), POINT2(q)));
	}
	highlight(p, q, max_hits = 100) {
		let hits = 0;
		let result = [];
		try {
			hits = Malloc(32 * max_hits);
			let n = libmupdf._wasm_highlight_selection(this.pointer, POINT(p), POINT2(q), hits, max_hits);
			for (let i = 0; i < n; ++i) result.push(fromQuad(hits + i * 32));
		} finally {
			Free(hits);
		}
		return result;
	}
	search(needle, options) {
		return runSearch(libmupdf._wasm_search_stext_page, this.pointer, needle, options);
	}
};
StructuredText._drop = libmupdf._wasm_drop_stext_page;
StructuredText.SELECT_MODE = [
	"chars",
	"words",
	"lines"
];
StructuredText.SELECT_CHARS = "chars";
StructuredText.SELECT_WORDS = "words";
StructuredText.SELECT_LINES = "lines";
var Device = class Device extends Userdata {
	constructor(pointer_or_callbacks) {
		if (typeof pointer_or_callbacks === "number") super(pointer_or_callbacks);
		else {
			let id = $libmupdf_device_id++;
			$libmupdf_device_table.set(id, pointer_or_callbacks);
			super(libmupdf._wasm_new_js_device(id));
		}
	}
	fillPath(path, evenOdd, ctm, colorspace, color, alpha) {
		checkType(path, Path);
		checkMatrix(ctm);
		checkType(colorspace, ColorSpace);
		checkColor(color);
		libmupdf._wasm_fill_path(this.pointer, path.pointer, evenOdd, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
	}
	strokePath(path, stroke, ctm, colorspace, color, alpha) {
		checkType(path, Path);
		checkType(stroke, StrokeState);
		checkMatrix(ctm);
		checkType(colorspace, ColorSpace);
		checkColor(color);
		libmupdf._wasm_stroke_path(this.pointer, path.pointer, stroke.pointer, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
	}
	clipPath(path, evenOdd, ctm) {
		checkType(path, Path);
		checkMatrix(ctm);
		libmupdf._wasm_clip_path(this.pointer, path.pointer, evenOdd, MATRIX(ctm));
	}
	clipStrokePath(path, stroke, ctm) {
		checkType(path, Path);
		checkType(stroke, StrokeState);
		checkMatrix(ctm);
		libmupdf._wasm_clip_stroke_path(this.pointer, path.pointer, stroke.pointer, MATRIX(ctm));
	}
	fillText(text, ctm, colorspace, color, alpha) {
		checkType(text, Text);
		checkMatrix(ctm);
		checkType(colorspace, ColorSpace);
		checkColor(color);
		libmupdf._wasm_fill_text(this.pointer, text.pointer, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
	}
	strokeText(text, stroke, ctm, colorspace, color, alpha) {
		checkType(text, Text);
		checkType(stroke, StrokeState);
		checkMatrix(ctm);
		checkType(colorspace, ColorSpace);
		checkColor(color);
		libmupdf._wasm_stroke_text(this.pointer, text.pointer, stroke.pointer, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
	}
	clipText(text, ctm) {
		checkType(text, Text);
		checkMatrix(ctm);
		libmupdf._wasm_clip_text(this.pointer, text.pointer, MATRIX(ctm));
	}
	clipStrokeText(text, stroke, ctm) {
		checkType(text, Text);
		checkType(stroke, StrokeState);
		checkMatrix(ctm);
		libmupdf._wasm_clip_stroke_text(this.pointer, text.pointer, stroke.pointer, MATRIX(ctm));
	}
	ignoreText(text, ctm) {
		checkType(text, Text);
		checkMatrix(ctm);
		libmupdf._wasm_ignore_text(this.pointer, text.pointer, MATRIX(ctm));
	}
	fillShade(shade, ctm, alpha) {
		checkType(shade, Shade);
		checkMatrix(ctm);
		libmupdf._wasm_fill_shade(this.pointer, shade.pointer, MATRIX(ctm), alpha);
	}
	fillImage(image, ctm, alpha) {
		checkType(image, Image);
		checkMatrix(ctm);
		libmupdf._wasm_fill_image(this.pointer, image.pointer, MATRIX(ctm), alpha);
	}
	fillImageMask(image, ctm, colorspace, color, alpha) {
		checkType(image, Image);
		checkMatrix(ctm);
		checkType(colorspace, ColorSpace);
		checkColor(color);
		libmupdf._wasm_fill_image_mask(this.pointer, image.pointer, MATRIX(ctm), colorspace.pointer, COLOR(color), alpha);
	}
	clipImageMask(image, ctm) {
		checkType(image, Image);
		checkMatrix(ctm);
		libmupdf._wasm_clip_image_mask(this.pointer, image.pointer, MATRIX(ctm));
	}
	popClip() {
		libmupdf._wasm_pop_clip(this.pointer);
	}
	beginMask(area, luminosity, colorspace, color) {
		checkRect(area);
		checkType(colorspace, ColorSpace);
		checkColor(color);
		libmupdf._wasm_begin_mask(this.pointer, RECT(area), luminosity, colorspace.pointer, COLOR(color));
	}
	endMask() {
		libmupdf._wasm_end_mask(this.pointer);
	}
	beginGroup(area, colorspace, isolated, knockout, blendmode, alpha) {
		checkRect(area);
		checkType(colorspace, ColorSpace);
		let blendmode_ix = ENUM(blendmode, Device.BLEND_MODES);
		libmupdf._wasm_begin_group(this.pointer, RECT(area), colorspace.pointer, isolated, knockout, blendmode_ix, alpha);
	}
	endGroup() {
		libmupdf._wasm_end_group(this.pointer);
	}
	beginTile(area, view, xstep, ystep, ctm, id, doc_id) {
		checkRect(area);
		checkRect(view);
		checkMatrix(ctm);
		return libmupdf._wasm_begin_tile(this.pointer, RECT(area), RECT2(view), xstep, ystep, MATRIX(ctm), id, doc_id);
	}
	endTile() {
		libmupdf._wasm_end_tile(this.pointer);
	}
	beginLayer(name) {
		libmupdf._wasm_begin_layer(this.pointer, STRING(name));
	}
	endLayer() {
		libmupdf._wasm_end_layer(this.pointer);
	}
	close() {
		libmupdf._wasm_close_device(this.pointer);
	}
};
Device._drop = libmupdf._wasm_drop_device;
Device.BLEND_MODES = [
	"Normal",
	"Multiply",
	"Screen",
	"Overlay",
	"Darken",
	"Lighten",
	"ColorDodge",
	"ColorBurn",
	"HardLight",
	"SoftLight",
	"Difference",
	"Exclusion",
	"Hue",
	"Saturation",
	"Color",
	"Luminosity"
];
Device.BLEND_NORMAL = "Normal";
Device.BLEND_MULTIPLY = "Multiply";
Device.BLEND_SCREEN = "Screen";
Device.BLEND_OVERLAY = "Overlay";
Device.BLEND_DARKEN = "Darken";
Device.BLEND_LIGHTEN = "Lighten";
Device.BLEND_COLOR_DODGE = "ColorDodge";
Device.BLEND_COLOR_BURN = "ColorBurn";
Device.BLEND_HARD_LIGHT = "HardLight";
Device.BLEND_SOFT_LIGHT = "SoftLight";
Device.BLEND_DIFFERENCE = "Difference";
Device.BLEND_EXCLUSION = "Exclusion";
Device.BLEND_HUE = "Hue";
Device.BLEND_SATURATION = "Saturation";
Device.BLEND_COLOR = "Color";
Device.BLEND_LUMINOSITY = "Luminosity";
var DrawDevice = class extends Device {
	constructor(matrix, pixmap) {
		checkMatrix(matrix);
		checkType(pixmap, Pixmap);
		super(libmupdf._wasm_new_draw_device(MATRIX(matrix), pixmap.pointer));
	}
};
var DisplayListDevice = class extends Device {
	constructor(displayList) {
		checkType(displayList, DisplayList);
		super(libmupdf._wasm_new_display_list_device(displayList.pointer));
	}
};
var DocumentWriter = class extends Userdata {
	constructor(buffer, format, options) {
		options = ensureOptions(options);
		super(libmupdf._wasm_new_document_writer_with_buffer(BUFFER(buffer), STRING(format), STRING2(options)));
	}
	beginPage(mediabox) {
		checkRect(mediabox);
		return new Device(libmupdf._wasm_keep_device(libmupdf._wasm_begin_page(this.pointer, RECT(mediabox))));
	}
	endPage() {
		libmupdf._wasm_end_page(this.pointer);
	}
	close() {
		libmupdf._wasm_close_document_writer(this.pointer);
	}
};
DocumentWriter._drop = libmupdf._wasm_drop_document_writer;
var LinkDestination = class {
	constructor(chapter = 0, page = 0, type = "Fit", x = NaN, y = NaN, width = NaN, height = NaN, zoom = NaN) {
		this.chapter = chapter;
		this.page = page;
		this.type = type;
		this.x = x;
		this.y = y;
		this.width = width;
		this.height = height;
		this.zoom = zoom;
	}
};
LinkDestination.LINK_DEST = [
	"Fit",
	"FitB",
	"FitH",
	"FitBH",
	"FitV",
	"FitBV",
	"FitR",
	"XYZ"
];
LinkDestination.FIT = "Fit";
LinkDestination.FIT_B = "FitB";
LinkDestination.FIT_H = "FitH";
LinkDestination.FIT_BH = "FitBH";
LinkDestination.FIT_V = "FitV";
LinkDestination.FIT_BV = "FitBV";
LinkDestination.FIT_R = "FitR";
LinkDestination.XYZ = "XYZ";
var Document = class Document extends Userdata {
	static openDocument(from, magic) {
		let pointer = 0;
		let free_from = false;
		if (typeof from === "string") {
			magic = from;
			if (node_fs) from = node_fs.readFileSync(from);
			else throw new Error("missing 'fs' module");
		} else if (typeof magic === "undefined") magic = "application/pdf";
		checkType(magic, "string");
		if (from instanceof ArrayBuffer || from instanceof Uint8Array) {
			from = new Buffer(from);
			free_from = true;
		}
		if (from instanceof Buffer) pointer = libmupdf._wasm_open_document_with_buffer(STRING(magic), from.pointer);
		else if (from instanceof Stream) pointer = libmupdf._wasm_open_document_with_stream(STRING(magic), from.pointer);
		else throw new Error("not a Buffer or Stream");
		if (free_from) from.destroy();
		let pdf = libmupdf._wasm_pdf_document_from_fz_document(pointer);
		if (pdf) return new PDFDocument(pdf);
		return new Document(pointer);
	}
	formatLinkURI(dest) {
		return fromStringFree(libmupdf._wasm_format_link_uri(this.pointer, dest.chapter | 0, dest.page | 0, ENUM(dest.type, LinkDestination.LINK_DEST), +dest.x, +dest.y, +dest.width, +dest.height, +dest.zoom));
	}
	asPDF() {
		if (this instanceof PDFDocument) return this;
		return null;
	}
	isPDF() {
		return this instanceof PDFDocument;
	}
	needsPassword() {
		return !!libmupdf._wasm_needs_password(this.pointer);
	}
	authenticatePassword(password) {
		return libmupdf._wasm_authenticate_password(this.pointer, STRING(password));
	}
	hasPermission(perm) {
		let perm_ix = typeof perm === "number" ? perm : Document.PERMISSION[perm];
		return !!libmupdf._wasm_has_permission(this.pointer, perm_ix);
	}
	getMetaData(key) {
		let value = libmupdf._wasm_lookup_metadata(this.pointer, STRING(key));
		if (value) return fromString(value);
	}
	setMetaData(key, value) {
		libmupdf._wasm_set_metadata(this.pointer, STRING(key), STRING2(value));
	}
	countPages() {
		return libmupdf._wasm_count_pages(this.pointer);
	}
	isReflowable() {
		libmupdf._wasm_is_document_reflowable(this.pointer);
	}
	style(publisherCSS, userCSS) {
		checkType(publisherCSS, "boolean");
		checkType(userCSS, "string");
		libmupdf._wasm_style_document(this.pointer, publisherCSS, STRING(userCSS));
	}
	layout(w, h, em) {
		libmupdf._wasm_layout_document(this.pointer, w, h, em);
	}
	loadPage(index) {
		let fz_ptr = libmupdf._wasm_load_page(this.pointer, index);
		if (this instanceof PDFDocument) {
			let pdf_ptr = libmupdf._wasm_pdf_page_from_fz_page(fz_ptr);
			if (pdf_ptr) return new PDFPage(this, pdf_ptr);
		}
		return new Page(fz_ptr);
	}
	loadOutline() {
		let doc = this.pointer;
		function to_outline(outline) {
			let result = [];
			while (outline) {
				let title = libmupdf._wasm_outline_get_title(outline);
				let uri = libmupdf._wasm_outline_get_uri(outline);
				let open = libmupdf._wasm_outline_get_is_open(outline);
				let item = {
					title: title ? fromString(title) : void 0,
					uri: uri ? fromString(uri) : void 0,
					open: !!open
				};
				let page = libmupdf._wasm_outline_get_page(doc, outline);
				if (page >= 0) item.page = page;
				let down = libmupdf._wasm_outline_get_down(outline);
				if (down) item.down = to_outline(down);
				result.push(item);
				outline = libmupdf._wasm_outline_get_next(outline);
			}
			return result;
		}
		let root = libmupdf._wasm_load_outline(doc);
		if (root) return to_outline(root);
		return null;
	}
	resolveLink(link) {
		if (link instanceof Link) return libmupdf._wasm_resolve_link(this.pointer, libmupdf._wasm_link_get_uri(link.pointer));
		return libmupdf._wasm_resolve_link(this.pointer, STRING(link));
	}
	resolveLinkDestination(link) {
		let dest;
		if (link instanceof Link) dest = libmupdf._wasm_resolve_link_dest(this.pointer, libmupdf._wasm_link_get_uri(link.pointer));
		else dest = libmupdf._wasm_resolve_link_dest(this.pointer, STRING(link));
		return {
			type: LinkDestination.LINK_DEST[libmupdf._wasm_link_dest_get_type(dest)],
			chapter: libmupdf._wasm_link_dest_get_chapter(dest),
			page: libmupdf._wasm_link_dest_get_page(dest),
			x: libmupdf._wasm_link_dest_get_x(dest),
			y: libmupdf._wasm_link_dest_get_y(dest),
			width: libmupdf._wasm_link_dest_get_w(dest),
			height: libmupdf._wasm_link_dest_get_h(dest),
			zoom: libmupdf._wasm_link_dest_get_zoom(dest)
		};
	}
	outlineIterator() {
		return new OutlineIterator(libmupdf._wasm_new_outline_iterator(this.pointer));
	}
};
Document._drop = libmupdf._wasm_drop_document;
Document.META_FORMAT = "format";
Document.META_ENCRYPTION = "encryption";
Document.META_INFO_AUTHOR = "info:Author";
Document.META_INFO_TITLE = "info:Title";
Document.META_INFO_SUBJECT = "info:Subject";
Document.META_INFO_KEYWORDS = "info:Keywords";
Document.META_INFO_CREATOR = "info:Creator";
Document.META_INFO_PRODUCER = "info:Producer";
Document.META_INFO_CREATIONDATE = "info:CreationDate";
Document.META_INFO_MODIFICATIONDATE = "info:ModDate";
Document.PERMISSION_PRINT = "print";
Document.PERMISSION_COPY = "copy";
Document.PERMISSION_EDIT = "eedit";
Document.PERMISSION_ANNOTATE = "annotate";
Document.PERMISSION_FORM = "form";
Document.PERMISSION_ACCESSIBILITY = "accessibility";
Document.PERMISSION_ASSEMBLE = "assemble";
Document.PERMISSION_PRINT_HQ = "print-hq";
Document.PERMISSION = {
	"print": "p".charCodeAt(0),
	"copy": "c".charCodeAt(0),
	"edit": "e".charCodeAt(0),
	"annotate": "n".charCodeAt(0),
	"form": "f".charCodeAt(0),
	"accessibility": "y".charCodeAt(0),
	"assemble": "a".charCodeAt(0),
	"print-hq": "h".charCodeAt(0)
};
var OutlineIterator = class extends Userdata {
	item() {
		let item = libmupdf._wasm_outline_iterator_item(this.pointer);
		if (item) {
			let title_ptr = libmupdf._wasm_outline_item_get_title(item);
			let uri_ptr = libmupdf._wasm_outline_item_get_uri(item);
			let is_open = libmupdf._wasm_outline_item_get_is_open(item);
			return {
				title: title_ptr ? fromString(title_ptr) : void 0,
				uri: uri_ptr ? fromString(uri_ptr) : void 0,
				open: !!is_open
			};
		}
		return null;
	}
	next() {
		return libmupdf._wasm_outline_iterator_next(this.pointer);
	}
	prev() {
		return libmupdf._wasm_outline_iterator_prev(this.pointer);
	}
	up() {
		return libmupdf._wasm_outline_iterator_up(this.pointer);
	}
	down() {
		return libmupdf._wasm_outline_iterator_down(this.pointer);
	}
	delete() {
		return libmupdf._wasm_outline_iterator_delete(this.pointer);
	}
	insert(item) {
		return libmupdf._wasm_outline_iterator_insert(this.pointer, STRING_OPT(item.title), STRING2_OPT(item.uri), item.open);
	}
	update(item) {
		libmupdf._wasm_outline_iterator_update(this.pointer, STRING_OPT(item.title), STRING2_OPT(item.uri), item.open);
	}
};
OutlineIterator._drop = libmupdf._wasm_drop_outline_iterator;
OutlineIterator.ITERATOR_DID_NOT_MOVE = -1;
OutlineIterator.ITERATOR_AT_ITEM = 0;
OutlineIterator.ITERATOR_AT_EMPTY = 1;
OutlineIterator.FLAG_BOLD = 1;
OutlineIterator.FLAG_ITALIC = 2;
var Link = class extends Userdata {
	getBounds() {
		return fromRect(libmupdf._wasm_link_get_rect(this.pointer));
	}
	setBounds(rect) {
		checkRect(rect);
		libmupdf._wasm_link_set_rect(this.pointer, RECT(rect));
	}
	getURI() {
		return fromString(libmupdf._wasm_link_get_uri(this.pointer));
	}
	setURI(uri) {
		checkType(uri, "string");
		libmupdf._wasm_link_set_uri(this.pointer, STRING(uri));
	}
	isExternal() {
		return /^\w[\w+-.]*:/.test(this.getURI());
	}
};
Link._drop = libmupdf._wasm_drop_link;
var Page = class Page extends Userdata {
	isPDF() {
		return this instanceof PDFPage;
	}
	getBounds(box = "CropBox") {
		let box_ix = ENUM(box, Page.BOXES);
		return fromRect(libmupdf._wasm_bound_page(this.pointer, box_ix));
	}
	getLabel() {
		return fromString(libmupdf._wasm_page_label(this.pointer));
	}
	run(device, matrix) {
		checkType(device, Device);
		checkMatrix(matrix);
		libmupdf._wasm_run_page(this.pointer, device.pointer, MATRIX(matrix));
	}
	runPageContents(device, matrix) {
		checkType(device, Device);
		checkMatrix(matrix);
		libmupdf._wasm_run_page_contents(this.pointer, device.pointer, MATRIX(matrix));
	}
	runPageAnnots(device, matrix) {
		checkType(device, Device);
		checkMatrix(matrix);
		libmupdf._wasm_run_page_annots(this.pointer, device.pointer, MATRIX(matrix));
	}
	runPageWidgets(device, matrix) {
		checkType(device, Device);
		checkMatrix(matrix);
		libmupdf._wasm_run_page_widgets(this.pointer, device.pointer, MATRIX(matrix));
	}
	toPixmap(matrix, colorspace, alpha = false, showExtras = true) {
		checkType(colorspace, ColorSpace);
		checkMatrix(matrix);
		let result;
		if (showExtras) result = libmupdf._wasm_new_pixmap_from_page(this.pointer, MATRIX(matrix), colorspace.pointer, alpha);
		else result = libmupdf._wasm_new_pixmap_from_page_contents(this.pointer, MATRIX(matrix), colorspace.pointer, alpha);
		return new Pixmap(result);
	}
	toDisplayList(showExtras = true) {
		let result;
		if (showExtras) result = libmupdf._wasm_new_display_list_from_page(this.pointer);
		else result = libmupdf._wasm_new_display_list_from_page_contents(this.pointer);
		return new DisplayList(result);
	}
	toStructuredText(options) {
		options = ensureOptions(options);
		return new StructuredText(libmupdf._wasm_new_stext_page_from_page(this.pointer, STRING(options)));
	}
	getLinks() {
		let links = [];
		let link = libmupdf._wasm_load_links(this.pointer);
		while (link) {
			links.push(new Link(libmupdf._wasm_keep_link(link)));
			link = libmupdf._wasm_link_get_next(link);
		}
		return links;
	}
	createLink(bbox, uri) {
		checkRect(bbox);
		return new Link(libmupdf._wasm_create_link(this.pointer, RECT(bbox), STRING(uri)));
	}
	deleteLink(link) {
		checkType(link, Link);
		libmupdf._wasm_delete_link(this.pointer, link.pointer);
	}
	search(needle, options) {
		return runSearch(libmupdf._wasm_search_page, this.pointer, needle, options);
	}
};
Page._drop = libmupdf._wasm_drop_page;
Page.BOXES = [
	"MediaBox",
	"CropBox",
	"BleedBox",
	"TrimBox",
	"ArtBox"
];
Page.MEDIA_BOX = "MediaBox";
Page.CROP_BOX = "CropBox";
Page.BLEED_BOX = "BleedBox";
Page.TRIM_BOX = "TrimBox";
Page.ART_BOX = "ArtBox";
var PDFDocument = class PDFDocument extends Document {
	constructor(arg1) {
		if (typeof arg1 === "undefined") super(libmupdf._wasm_pdf_create_document());
		else if (typeof arg1 === "number") super(arg1);
		else if (arg1 instanceof PDFDocument) {
			super(arg1.pointer);
			libmupdf._wasm_keep_document(this.pointer);
		} else {
			let doc = Document.openDocument(arg1, "application/pdf");
			if (doc instanceof PDFDocument) return doc;
			throw new Error("not a PDF document");
		}
	}
	loadPage(index) {
		return super.loadPage(index);
	}
	_fromPDFObjectNew(ptr) {
		if (ptr === 0) return PDFObject.Null;
		return new PDFObject(this, ptr);
	}
	_fromPDFObjectKeep(ptr) {
		if (ptr === 0) return PDFObject.Null;
		return new PDFObject(this, libmupdf._wasm_pdf_keep_obj(ptr));
	}
	_toPDFObject(obj) {
		if (obj instanceof PDFObject) return obj;
		if (obj === null || obj === void 0) return this.newNull();
		if (typeof obj === "string") {
			if (obj.startsWith("(") && obj.endsWith(")")) return this.newString(obj.slice(1, -1));
			return this.newName(obj);
		}
		if (typeof obj === "number") {
			if (obj === (obj | 0)) return this.newInteger(obj);
			return this.newReal(obj);
		}
		if (typeof obj === "boolean") return this.newBoolean(obj);
		if (obj instanceof Array) {
			let result = this.newArray();
			for (let item of obj) result.push(item);
			return result;
		}
		if (obj instanceof Object) {
			let result = this.newDictionary();
			for (let key in obj) result.put(key, obj[key]);
			return result;
		}
		throw new TypeError("cannot convert value to PDFObject");
	}
	_PDFOBJ(obj) {
		return this._toPDFObject(obj).pointer;
	}
	getVersion() {
		return libmupdf._wasm_pdf_version(this.pointer);
	}
	getLanguage() {
		return fromStringOrNull(libmupdf._wasm_pdf_document_language(this.pointer));
	}
	setLanguage(lang) {
		libmupdf._wasm_pdf_set_document_language(this.pointer, STRING(lang));
	}
	countObjects() {
		return libmupdf._wasm_pdf_xref_len(this.pointer);
	}
	getTrailer() {
		return new PDFObject(this, libmupdf._wasm_pdf_trailer(this.pointer));
	}
	createObject() {
		let num = libmupdf._wasm_pdf_create_object(this.pointer);
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_indirect(this.pointer, num));
	}
	newNull() {
		return PDFObject.Null;
	}
	newBoolean(v) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_bool(v));
	}
	newInteger(v) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_int(v));
	}
	newReal(v) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_real(v));
	}
	newName(v) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_name(STRING(v)));
	}
	newString(v) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_text_string(STRING(v)));
	}
	newByteString(v) {
		if (v instanceof Array) v = Uint8Array.from(v);
		checkType(v, Uint8Array);
		let len = v.byteLength;
		let ptr = Malloc(len);
		libmupdf.HEAPU8.set(v, ptr);
		try {
			return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_string(ptr, len));
		} finally {
			Free(ptr);
		}
	}
	newIndirect(v) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_indirect(this.pointer, v));
	}
	newArray() {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_array(this.pointer));
	}
	newDictionary() {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_new_dict(this.pointer));
	}
	deleteObject(num) {
		if (num instanceof PDFObject) num = num.asIndirect();
		else checkType(num, "number");
		libmupdf._wasm_pdf_delete_object(this.pointer, num);
	}
	addObject(obj) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_object(this.pointer, this._PDFOBJ(obj)));
	}
	addStream(buf, obj) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_stream(this.pointer, BUFFER(buf), this._PDFOBJ(obj), 0));
	}
	addRawStream(buf, obj) {
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_stream(this.pointer, BUFFER(buf), this._PDFOBJ(obj), 1));
	}
	newGraftMap() {
		return new PDFGraftMap(this, libmupdf._wasm_pdf_new_graft_map(this.pointer));
	}
	graftObject(obj) {
		checkType(obj, PDFObject);
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_graft_object(this.pointer, obj.pointer));
	}
	graftPage(to, srcDoc, srcPage) {
		checkType(to, "number");
		checkType(srcDoc, PDFDocument);
		checkType(srcPage, "number");
		libmupdf._wasm_pdf_graft_page(this.pointer, to, srcDoc.pointer, srcPage);
	}
	addSimpleFont(font, encoding = "Latin") {
		checkType(font, Font);
		var encoding_ix = ENUM(encoding, Font.SIMPLE_ENCODING);
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_simple_font(this.pointer, font.pointer, encoding_ix));
	}
	addCJKFont(font, lang, wmode = 0, serif = true) {
		checkType(font, Font);
		if (typeof lang === "string") lang = Font.CJK_ORDERING_BY_LANG[lang];
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_cjk_font(this.pointer, font.pointer, lang, wmode, serif));
	}
	addFont(font) {
		checkType(font, Font);
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_cid_font(this.pointer, font.pointer));
	}
	addImage(image) {
		checkType(image, Image);
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_image(this.pointer, image.pointer));
	}
	loadImage(ref) {
		checkType(ref, PDFObject);
		return new Image(libmupdf._wasm_pdf_load_image(this.pointer, ref.pointer));
	}
	findPage(index) {
		checkType(index, "number");
		return this._fromPDFObjectKeep(libmupdf._wasm_pdf_lookup_page_obj(this.pointer, index));
	}
	setPageTreeCache(enabled) {
		checkType(enabled, "boolean");
		libmupdf._wasm_pdf_set_page_tree_cache(this.pointer, enabled);
	}
	addPage(mediabox, rotate, resources, contents) {
		checkRect(mediabox);
		checkType(rotate, "number");
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_page(this.pointer, RECT(mediabox), rotate, this._PDFOBJ(resources), BUFFER(contents)));
	}
	insertPage(at, obj) {
		checkType(at, "number");
		libmupdf._wasm_pdf_insert_page(this.pointer, at, this._PDFOBJ(obj));
	}
	deletePage(at) {
		checkType(at, "number");
		libmupdf._wasm_pdf_delete_page(this.pointer, at);
	}
	isEmbeddedFile(ref) {
		checkType(ref, PDFObject);
		return !!libmupdf._wasm_pdf_is_embedded_file(ref.pointer);
	}
	addEmbeddedFile(filename, mimetype, contents, created, modified, checksum = false) {
		checkType(filename, "string");
		checkType(mimetype, "string");
		checkType(created, Date);
		checkType(modified, Date);
		checkType(checksum, "boolean");
		return this._fromPDFObjectNew(libmupdf._wasm_pdf_add_embedded_file(this.pointer, STRING(filename), STRING2(mimetype), BUFFER(contents), created.getTime() / 1e3 | 0, modified.getTime() / 1e3 | 0, checksum));
	}
	getFilespecParams(ref) {
		checkType(ref, PDFObject);
		let ptr = libmupdf._wasm_pdf_get_filespec_params(ref.pointer);
		return {
			filename: fromString(libmupdf._wasm_pdf_filespec_params_get_filename(ptr)),
			mimetype: fromString(libmupdf._wasm_pdf_filespec_params_get_mimetype(ptr)),
			size: libmupdf._wasm_pdf_filespec_params_get_filename(ptr),
			creationDate: /* @__PURE__ */ new Date(libmupdf._wasm_pdf_filespec_params_get_created(ptr) * 1e3),
			modificationDate: /* @__PURE__ */ new Date(libmupdf._wasm_pdf_filespec_params_get_modified(ptr) * 1e3)
		};
	}
	getEmbeddedFileContents(ref) {
		checkType(ref, PDFObject);
		let contents = libmupdf._wasm_pdf_load_embedded_file_contents(ref.pointer);
		if (contents) return new Buffer(contents);
		return null;
	}
	getEmbeddedFiles() {
		function _getEmbeddedFilesRec(result, N) {
			var i, n;
			if (N.isDictionary()) {
				var NN = N.get("Names");
				if (NN) for (i = 0, n = NN.length; i < n; i += 2) result[NN.get(i + 0).asString()] = NN.get(i + 1);
				var NK = N.get("Kids");
				if (NK) for (i = 0, n = NK.length; i < n; i += 1) _getEmbeddedFilesRec(result, NK.get(i));
			}
			return result;
		}
		return _getEmbeddedFilesRec({}, this.getTrailer().get("Root", "Names", "EmbeddedFiles"));
	}
	loadNameTree(treeName) {
		function _loadNameTreeRec(dict, node) {
			var kids = node.get("Kids");
			if (kids && kids.isArray()) for (var i = 0; i < kids.length; i += 1) _loadNameTreeRec(dict, kids.get(i));
			var names = node.get("Names");
			if (names && names.isArray()) for (var i = 0; i < names.length; i += 2) dict[names.get(i).asString()] = names.get(i + 1);
		}
		var node = this.getTrailer().get("Root").get("Names").get(treeName);
		var dict = {};
		if (node.isDictionary()) _loadNameTreeRec(dict, node);
		return dict;
	}
	insertEmbeddedFile(filename, filespec) {
		var efs = this.getEmbeddedFiles();
		efs[filename] = filespec;
		this._rewriteEmbeddedFiles(efs);
	}
	deleteEmbeddedFile(filename) {
		var efs = this.getEmbeddedFiles();
		delete efs[filename];
		this._rewriteEmbeddedFiles(efs);
	}
	_rewriteEmbeddedFiles(efs) {
		var efs_keys = Object.keys(efs);
		efs_keys.sort();
		var root = this.getTrailer().get("Root");
		var root_names = root.get("Names");
		if (!root_names.isDictionary()) root_names = root.put("Names", this.newDictionary());
		var root_names_efs_names = root_names.put("EmbeddedFiles", this.newDictionary()).put("Names", this.newArray());
		for (var key of efs_keys) {
			root_names_efs_names.push(this.newString(key));
			root_names_efs_names.push(efs[key]);
		}
	}
	saveToBuffer(options) {
		options = ensureOptions(options);
		return new Buffer(libmupdf._wasm_pdf_write_document_buffer(this.pointer, STRING(options)));
	}
	save(filename, options) {
		if (node_fs) node_fs.writeFileSync(filename, this.saveToBuffer(options).asUint8Array());
		else throw new Error("missing 'fs' module");
	}
	setPageLabels(index, style = "D", prefix = "", start = 1) {
		libmupdf._wasm_pdf_set_page_labels(this.pointer, index, style.charCodeAt(0), STRING(prefix), start);
	}
	deletePageLabels(index) {
		libmupdf._wasm_pdf_delete_page_labels(this.pointer, index);
	}
	wasRepaired() {
		return !!libmupdf._wasm_pdf_was_repaired(this.pointer);
	}
	hasUnsavedChanges() {
		return !!libmupdf._wasm_pdf_has_unsaved_changes(this.pointer);
	}
	countVersions() {
		return libmupdf._wasm_pdf_count_versions(this.pointer);
	}
	countUnsavedVersions() {
		return libmupdf._wasm_pdf_count_unsaved_versions(this.pointer);
	}
	validateChangeHistory() {
		return libmupdf._wasm_pdf_validate_change_history(this.pointer);
	}
	canBeSavedIncrementally() {
		return !!libmupdf._wasm_pdf_can_be_saved_incrementally(this.pointer);
	}
	enableJournal() {
		libmupdf._wasm_pdf_enable_journal(this.pointer);
	}
	getJournal() {
		let position = libmupdf._wasm_pdf_undoredo_state_position(this.pointer);
		let n = libmupdf._wasm_pdf_undoredo_state_count(this.pointer);
		let steps = [];
		for (let i = 0; i < n; ++i) steps.push(fromString(libmupdf._wasm_pdf_undoredo_step(this.pointer, i)));
		return {
			position,
			steps
		};
	}
	beginOperation(op) {
		libmupdf._wasm_pdf_begin_operation(this.pointer, STRING(op));
	}
	beginImplicitOperation() {
		libmupdf._wasm_pdf_begin_implicit_operation(this.pointer);
	}
	endOperation() {
		libmupdf._wasm_pdf_end_operation(this.pointer);
	}
	abandonOperation() {
		libmupdf._wasm_pdf_abandon_operation(this.pointer);
	}
	canUndo() {
		return !!libmupdf._wasm_pdf_can_undo(this.pointer);
	}
	canRedo() {
		return !!libmupdf._wasm_pdf_can_redo(this.pointer);
	}
	undo() {
		libmupdf._wasm_pdf_undo(this.pointer);
	}
	redo() {
		libmupdf._wasm_pdf_redo(this.pointer);
	}
	isJSSupported() {
		return !!libmupdf._wasm_pdf_js_supported(this.pointer);
	}
	enableJS() {
		libmupdf._wasm_pdf_enable_js(this.pointer);
	}
	disableJS() {
		libmupdf._wasm_pdf_disable_js(this.pointer);
	}
	setJSEventListener(_listener) {
		throw "TODO";
	}
	rearrangePages(pages) {
		let n = pages.length;
		let ptr = Malloc(n << 2);
		for (let i = 0; i < n; ++i) libmupdf.HEAPU32[(ptr >> 2) + i] = pages[i] || 0;
		try {
			libmupdf._wasm_pdf_rearrange_pages(this.pointer, n, ptr);
		} finally {
			Free(ptr);
		}
	}
	subsetFonts() {
		libmupdf._wasm_pdf_subset_fonts(this.pointer);
	}
	bake(bakeAnnots = true, bakeWidgets = true) {
		libmupdf._wasm_pdf_bake_document(this.pointer, bakeAnnots, bakeWidgets);
	}
	countLayerConfigs() {
		return libmupdf._wasm_pdf_count_layer_configs(this.pointer);
	}
	getLayerConfigCreator(config) {
		return fromString(libmupdf._wasm_pdf_layer_config_creator(this.pointer, config));
	}
	getLayerConfigName(config) {
		return fromString(libmupdf._wasm_pdf_layer_config_name(this.pointer, config));
	}
	selectLayerConfig(config) {
		libmupdf._wasm_pdf_select_layer_config(this.pointer, config);
	}
	countLayerConfigUIs() {
		return libmupdf._wasm_pdf_count_layer_config_uis(this.pointer);
	}
	getLayerConfigUIInfo(configui) {
		return fromLayerConfigUIInfo(libmupdf._wasm_pdf_layer_config_ui_info(this.pointer, configui));
	}
	countLayers() {
		return libmupdf._wasm_pdf_count_layers(this.pointer);
	}
	isLayerVisible(layer) {
		return !!libmupdf._wasm_pdf_layer_is_enabled(this.pointer, layer);
	}
	setLayerVisible(layer, visible) {
		libmupdf._wasm_pdf_enable_layer(this.pointer, layer, Number(visible));
	}
	getLayerName(layer) {
		return fromString(libmupdf._wasm_pdf_layer_name(this.pointer, layer));
	}
	resetForm(fields, exclude) {
		libmupdf._wasm_pdf_reset_form(this.pointer, this._PDFOBJ(fields), Number(exclude));
	}
};
PDFDocument.PAGE_LABEL_NONE = "\0";
PDFDocument.PAGE_LABEL_DECIMAL = "D";
PDFDocument.PAGE_LABEL_ROMAN_UC = "R";
PDFDocument.PAGE_LABEL_ROMAN_LC = "r";
PDFDocument.PAGE_LABEL_ALPHA_UC = "A";
PDFDocument.PAGE_LABEL_ALPHA_LC = "a";
var PDFPage = class extends Page {
	constructor(doc, pointer) {
		super(pointer);
		this._doc = doc;
		this._annots = null;
		this._widgets = null;
	}
	getObject() {
		return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_page_get_obj(this.pointer));
	}
	getTransform() {
		return fromMatrix(libmupdf._wasm_pdf_page_transform(this.pointer));
	}
	setPageBox(box, rect) {
		let box_ix = ENUM(box, Page.BOXES);
		checkRect(rect);
		libmupdf._wasm_pdf_set_page_box(this.pointer, box_ix, RECT(rect));
	}
	toPixmap(matrix, colorspace, alpha = false, showExtras = true, usage = "View", box = "CropBox") {
		checkMatrix(matrix);
		checkType(colorspace, ColorSpace);
		let box_ix = ENUM(box, Page.BOXES);
		let result;
		if (showExtras) result = libmupdf._wasm_pdf_new_pixmap_from_page_with_usage(this.pointer, MATRIX(matrix), colorspace.pointer, alpha, STRING(usage), box_ix);
		else result = libmupdf._wasm_pdf_new_pixmap_from_page_contents_with_usage(this.pointer, MATRIX(matrix), colorspace.pointer, alpha, STRING(usage), box_ix);
		return new Pixmap(result);
	}
	getWidgets() {
		if (!this._widgets) {
			this._widgets = [];
			let widget = libmupdf._wasm_pdf_first_widget(this.pointer);
			while (widget) {
				this._widgets.push(new PDFWidget(this._doc, libmupdf._wasm_pdf_keep_annot(widget)));
				widget = libmupdf._wasm_pdf_next_widget(widget);
			}
		}
		return this._widgets;
	}
	getAnnotations() {
		if (!this._annots) {
			this._annots = [];
			let annot = libmupdf._wasm_pdf_first_annot(this.pointer);
			while (annot) {
				this._annots.push(new PDFAnnotation(this._doc, libmupdf._wasm_pdf_keep_annot(annot)));
				annot = libmupdf._wasm_pdf_next_annot(annot);
			}
		}
		return this._annots;
	}
	createAnnotation(type) {
		let type_ix = ENUM(type, PDFAnnotation.ANNOT_TYPES);
		let annot = new PDFAnnotation(this._doc, libmupdf._wasm_pdf_create_annot(this.pointer, type_ix));
		if (this._annots) this._annots.push(annot);
		return annot;
	}
	deleteAnnotation(annot) {
		checkType(annot, PDFAnnotation);
		libmupdf._wasm_pdf_delete_annot(this.pointer, annot.pointer);
		if (this._annots) {
			let ix = this._annots.indexOf(annot);
			if (ix >= 0) this._annots.splice(ix, 1);
		}
	}
	applyRedactions(black_boxes = true, image_method = 2, line_art_method = 1, text_method = 0) {
		libmupdf._wasm_pdf_redact_page(this.pointer, Number(black_boxes), image_method, line_art_method, text_method);
	}
	update() {
		return !!libmupdf._wasm_pdf_update_page(this.pointer);
	}
};
PDFPage.REDACT_IMAGE_NONE = 0;
PDFPage.REDACT_IMAGE_REMOVE = 1;
PDFPage.REDACT_IMAGE_PIXELS = 2;
PDFPage.REDACT_IMAGE_UNLESS_INVISIBLE = 3;
PDFPage.REDACT_LINE_ART_NONE = 0;
PDFPage.REDACT_LINE_ART_REMOVE_IF_COVERED = 1;
PDFPage.REDACT_LINE_ART_REMOVE_IF_TOUCHED = 2;
PDFPage.REDACT_TEXT_REMOVE = 0;
PDFPage.REDACT_TEXT_NONE = 1;
var PDFObject = class PDFObject extends Userdata {
	constructor(doc, pointer) {
		super(libmupdf._wasm_pdf_keep_obj(pointer));
		this._doc = doc;
	}
	isNull() {
		return this === PDFObject.Null;
	}
	isIndirect() {
		return !!libmupdf._wasm_pdf_is_indirect(this.pointer);
	}
	isBoolean() {
		return !!libmupdf._wasm_pdf_is_bool(this.pointer);
	}
	isInteger() {
		return !!libmupdf._wasm_pdf_is_int(this.pointer);
	}
	isReal() {
		return !!libmupdf._wasm_pdf_is_real(this.pointer);
	}
	isNumber() {
		return !!libmupdf._wasm_pdf_is_number(this.pointer);
	}
	isName() {
		return !!libmupdf._wasm_pdf_is_name(this.pointer);
	}
	isString() {
		return !!libmupdf._wasm_pdf_is_string(this.pointer);
	}
	isArray() {
		return !!libmupdf._wasm_pdf_is_array(this.pointer);
	}
	isDictionary() {
		return !!libmupdf._wasm_pdf_is_dict(this.pointer);
	}
	isStream() {
		return !!libmupdf._wasm_pdf_is_stream(this.pointer);
	}
	asIndirect() {
		return libmupdf._wasm_pdf_to_num(this.pointer);
	}
	asBoolean() {
		return !!libmupdf._wasm_pdf_to_bool(this.pointer);
	}
	asNumber() {
		return libmupdf._wasm_pdf_to_real(this.pointer);
	}
	asName() {
		return fromString(libmupdf._wasm_pdf_to_name(this.pointer));
	}
	asString() {
		return fromString(libmupdf._wasm_pdf_to_text_string(this.pointer));
	}
	asByteString() {
		let ptr = libmupdf._wasm_pdf_to_string(this.pointer, _wasm_int);
		let len = libmupdf.HEAPU32[_wasm_int >> 2];
		return libmupdf.HEAPU8.slice(ptr, ptr + len);
	}
	readStream() {
		return new Buffer(libmupdf._wasm_pdf_load_stream(this.pointer));
	}
	readRawStream() {
		return new Buffer(libmupdf._wasm_pdf_load_raw_stream(this.pointer));
	}
	writeObject(obj) {
		if (!this.isIndirect()) throw new TypeError("can only call PDFObject.writeObject on an indirect reference");
		libmupdf._wasm_pdf_update_object(this._doc.pointer, this.asIndirect(), this._doc._PDFOBJ(obj));
	}
	writeStream(buf) {
		if (!this.isIndirect()) throw new TypeError("can only call PDFObject.writeStream on an indirect reference");
		libmupdf._wasm_pdf_update_stream(this._doc.pointer, this.pointer, BUFFER(buf), 0);
	}
	writeRawStream(buf) {
		if (!this.isIndirect()) throw new TypeError("can only call PDFObject.writeRawStream on an indirect reference");
		libmupdf._wasm_pdf_update_stream(this._doc.pointer, this.pointer, BUFFER(buf), 1);
	}
	resolve() {
		return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_resolve_indirect(this.pointer));
	}
	get length() {
		return libmupdf._wasm_pdf_array_len(this.pointer);
	}
	set length(_) {
		throw new TypeError("object length is read-only");
	}
	_get(path) {
		let obj = this.pointer;
		for (let key of path) {
			if (typeof key === "number") obj = libmupdf._wasm_pdf_array_get(obj, key);
			else if (key instanceof PDFObject) obj = libmupdf._wasm_pdf_dict_get(obj, key.pointer);
			else obj = libmupdf._wasm_pdf_dict_gets(obj, STRING(key));
			if (obj === 0) break;
		}
		return obj;
	}
	get(...path) {
		return this._doc._fromPDFObjectKeep(this._get(path));
	}
	getInheritable(key) {
		if (key instanceof PDFObject) return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_dict_get_inheritable(this.pointer, key.pointer));
		return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_dict_gets_inheritable(this.pointer, STRING(key)));
	}
	put(key, value) {
		value = this._doc._toPDFObject(value);
		if (typeof key === "number") libmupdf._wasm_pdf_array_put(this.pointer, key, value.pointer);
		else if (key instanceof PDFObject) libmupdf._wasm_pdf_dict_put(this.pointer, key.pointer, value.pointer);
		else libmupdf._wasm_pdf_dict_puts(this.pointer, STRING(key), value.pointer);
		return value;
	}
	push(value) {
		value = this._doc._toPDFObject(value);
		libmupdf._wasm_pdf_array_push(this.pointer, value.pointer);
		return value;
	}
	delete(key) {
		if (typeof key === "number") libmupdf._wasm_pdf_array_delete(this.pointer, key);
		else if (key instanceof PDFObject) libmupdf._wasm_pdf_dict_del(this.pointer, key.pointer);
		else libmupdf._wasm_pdf_dict_dels(this.pointer, STRING(key));
	}
	valueOf() {
		if (this.isNull()) return null;
		if (this.isBoolean()) return this.asBoolean();
		if (this.isNumber()) return this.asNumber();
		if (this.isName()) return this.asName();
		if (this.isString()) return this.asString();
		if (this.isIndirect()) return `${this.asIndirect()} 0 R`;
		return this;
	}
	toString(tight = true, ascii = true) {
		return fromStringFree(libmupdf._wasm_pdf_sprint_obj(this.pointer, tight, ascii));
	}
	forEach(fn) {
		if (this.isArray()) {
			let n = this.length;
			for (let i = 0; i < n; ++i) fn(this.get(i), i, this);
		} else if (this.isDictionary()) {
			let n = libmupdf._wasm_pdf_dict_len(this.pointer);
			for (let i = 0; i < n; ++i) {
				let key = this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_dict_get_key(this.pointer, i));
				fn(this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_dict_get_val(this.pointer, i)), key.asName(), this);
			}
		}
	}
	asJS(seen) {
		if (this.isIndirect()) {
			let ref = this.asIndirect();
			if (!seen) return `${ref} 0 R`;
			if (ref in seen) return seen[ref];
			seen[ref] = PDFObject.Null;
			return seen[ref] = this.resolve().asJS(seen);
		}
		if (this.isArray()) {
			let result = [];
			this.forEach((val) => {
				result.push(val.asJS(seen));
			});
			return result;
		}
		if (this.isDictionary()) {
			let result = {};
			this.forEach((val, key) => {
				result[key] = val.asJS(seen);
			});
			return result;
		}
		return this.valueOf();
	}
};
PDFObject._drop = libmupdf._wasm_pdf_drop_obj;
PDFObject.Null = new PDFObject(null, 0);
var PDFGraftMap = class extends Userdata {
	constructor(doc, pointer) {
		super(pointer);
		this._doc = doc;
	}
	graftObject(obj) {
		checkType(obj, PDFObject);
		return this._doc._fromPDFObjectNew(libmupdf._wasm_pdf_graft_mapped_object(this.pointer, obj.pointer));
	}
	graftPage(to, srcDoc, srcPage) {
		checkType(to, "number");
		checkType(srcDoc, PDFDocument);
		checkType(srcPage, "number");
		libmupdf._wasm_pdf_graft_mapped_page(this.pointer, to, srcDoc.pointer, srcPage);
	}
};
PDFGraftMap._drop = libmupdf._wasm_pdf_drop_graft_map;
var PDFAnnotation = class PDFAnnotation extends Userdata {
	constructor(doc, pointer) {
		super(pointer);
		this._doc = doc;
	}
	getObject() {
		return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_annot_obj(this.pointer));
	}
	getBounds() {
		return fromRect(libmupdf._wasm_pdf_bound_annot(this.pointer));
	}
	run(device, matrix) {
		checkType(device, Device);
		checkMatrix(matrix);
		libmupdf._wasm_pdf_run_annot(this.pointer, device.pointer, MATRIX(matrix));
	}
	toPixmap(matrix, colorspace, alpha = false) {
		checkMatrix(matrix);
		checkType(colorspace, ColorSpace);
		return new Pixmap(libmupdf._wasm_pdf_new_pixmap_from_annot(this.pointer, MATRIX(matrix), colorspace.pointer, alpha));
	}
	toDisplayList() {
		return new DisplayList(libmupdf._wasm_pdf_new_display_list_from_annot(this.pointer));
	}
	update() {
		return !!libmupdf._wasm_pdf_update_annot(this.pointer);
	}
	getType() {
		let type = libmupdf._wasm_pdf_annot_type(this.pointer);
		return PDFAnnotation.ANNOT_TYPES[type] || "Text";
	}
	getLanguage() {
		return fromStringOrNull(libmupdf._wasm_pdf_annot_language(this.pointer));
	}
	setLanguage(lang) {
		libmupdf._wasm_pdf_set_annot_language(this.pointer, STRING(lang));
	}
	getFlags() {
		return libmupdf._wasm_pdf_annot_flags(this.pointer);
	}
	setFlags(flags) {
		return libmupdf._wasm_pdf_set_annot_flags(this.pointer, flags);
	}
	getContents() {
		return fromString(libmupdf._wasm_pdf_annot_contents(this.pointer));
	}
	setContents(text) {
		libmupdf._wasm_pdf_set_annot_contents(this.pointer, STRING(text));
	}
	getName() {
		return fromString(libmupdf._wasm_pdf_annot_name(this.pointer));
	}
	setName(text) {
		libmupdf._wasm_pdf_set_annot_name(this.pointer, STRING(text));
	}
	getAuthor() {
		return fromString(libmupdf._wasm_pdf_annot_author(this.pointer));
	}
	setAuthor(text) {
		libmupdf._wasm_pdf_set_annot_author(this.pointer, STRING(text));
	}
	getSubject() {
		return fromString(libmupdf._wasm_pdf_annot_subject(this.pointer));
	}
	setSubject(text) {
		libmupdf._wasm_pdf_set_annot_subject(this.pointer, STRING(text));
	}
	getCreationDate() {
		return /* @__PURE__ */ new Date(libmupdf._wasm_pdf_annot_creation_date(this.pointer) * 1e3);
	}
	setCreationDate(date) {
		checkType(date, Date);
		libmupdf._wasm_pdf_set_annot_creation_date(this.pointer, date.getTime() / 1e3);
	}
	getModificationDate() {
		return /* @__PURE__ */ new Date(libmupdf._wasm_pdf_annot_modification_date(this.pointer) * 1e3);
	}
	setModificationDate(date) {
		checkType(date, Date);
		libmupdf._wasm_pdf_set_annot_modification_date(this.pointer, date.getTime() / 1e3);
	}
	hasRect() {
		return !!libmupdf._wasm_pdf_annot_has_rect(this.pointer);
	}
	hasInkList() {
		return !!libmupdf._wasm_pdf_annot_has_ink_list(this.pointer);
	}
	hasQuadPoints() {
		return !!libmupdf._wasm_pdf_annot_has_quad_points(this.pointer);
	}
	hasVertices() {
		return !!libmupdf._wasm_pdf_annot_has_vertices(this.pointer);
	}
	hasLine() {
		return !!libmupdf._wasm_pdf_annot_has_line(this.pointer);
	}
	hasInteriorColor() {
		return !!libmupdf._wasm_pdf_annot_has_interior_color(this.pointer);
	}
	hasLineEndingStyles() {
		return !!libmupdf._wasm_pdf_annot_has_line_ending_styles(this.pointer);
	}
	hasBorder() {
		return !!libmupdf._wasm_pdf_annot_has_border(this.pointer);
	}
	hasBorderEffect() {
		return !!libmupdf._wasm_pdf_annot_has_border_effect(this.pointer);
	}
	hasIcon() {
		return !!libmupdf._wasm_pdf_annot_has_icon_name(this.pointer);
	}
	hasOpen() {
		return !!libmupdf._wasm_pdf_annot_has_open(this.pointer);
	}
	hasAuthor() {
		return !!libmupdf._wasm_pdf_annot_has_author(this.pointer);
	}
	hasSubject() {
		return !!libmupdf._wasm_pdf_annot_has_subject(this.pointer);
	}
	hasFilespec() {
		return !!libmupdf._wasm_pdf_annot_has_filespec(this.pointer);
	}
	hasCallout() {
		return !!libmupdf._wasm_pdf_annot_has_callout(this.pointer);
	}
	hasRichContents() {
		return !!libmupdf._wasm_pdf_annot_has_rich_contents(this.pointer);
	}
	getRect() {
		return fromRect(libmupdf._wasm_pdf_annot_rect(this.pointer));
	}
	setRect(rect) {
		checkRect(rect);
		libmupdf._wasm_pdf_set_annot_rect(this.pointer, RECT(rect));
	}
	getPopup() {
		return fromRect(libmupdf._wasm_pdf_annot_popup(this.pointer));
	}
	setPopup(rect) {
		checkRect(rect);
		libmupdf._wasm_pdf_set_annot_popup(this.pointer, RECT(rect));
	}
	getIsOpen() {
		return !!libmupdf._wasm_pdf_annot_is_open(this.pointer);
	}
	setIsOpen(isOpen) {
		checkType(isOpen, "boolean");
		libmupdf._wasm_pdf_set_annot_is_open(this.pointer, isOpen);
	}
	getHiddenForEditing() {
		return !!libmupdf._wasm_pdf_annot_hidden_for_editing(this.pointer);
	}
	setHiddenForEditing(isHidden) {
		checkType(isHidden, "boolean");
		libmupdf._wasm_pdf_set_annot_hidden_for_editing(this.pointer, isHidden);
	}
	getIcon() {
		return fromString(libmupdf._wasm_pdf_annot_icon_name(this.pointer));
	}
	setIcon(text) {
		checkType(text, "string");
		libmupdf._wasm_pdf_set_annot_icon_name(this.pointer, STRING(text));
	}
	getOpacity() {
		return libmupdf._wasm_pdf_annot_opacity(this.pointer);
	}
	setOpacity(opacity) {
		checkType(opacity, "number");
		libmupdf._wasm_pdf_set_annot_opacity(this.pointer, opacity);
	}
	getQuadding() {
		return libmupdf._wasm_pdf_annot_quadding(this.pointer);
	}
	setQuadding(quadding) {
		checkType(quadding, "number");
		libmupdf._wasm_pdf_set_annot_quadding(this.pointer, quadding);
	}
	getLine() {
		return [fromPoint(libmupdf._wasm_pdf_annot_line_1(this.pointer)), fromPoint(libmupdf._wasm_pdf_annot_line_2(this.pointer))];
	}
	setLine(a, b) {
		checkPoint(a);
		checkPoint(b);
		libmupdf._wasm_pdf_set_annot_line(this.pointer, POINT(a), POINT2(b));
	}
	getLineEndingStyles() {
		let a = libmupdf._wasm_pdf_annot_line_ending_styles_start(this.pointer);
		let b = libmupdf._wasm_pdf_annot_line_ending_styles_end(this.pointer);
		return {
			start: PDFAnnotation.LINE_ENDING[a] || "None",
			end: PDFAnnotation.LINE_ENDING[b] || "None"
		};
	}
	setLineEndingStyles(start, end) {
		let start_ix = ENUM(start, PDFAnnotation.LINE_ENDING);
		let end_ix = ENUM(end, PDFAnnotation.LINE_ENDING);
		libmupdf._wasm_pdf_set_annot_line_ending_styles(this.pointer, start_ix, end_ix);
	}
	getLineCaption() {
		return libmupdf._wasm_pdf_annot_line_caption(this.pointer);
	}
	setLineCaption(on) {
		return libmupdf._wasm_pdf_set_annot_line_caption(this.pointer, on);
	}
	getLineCaptionOffset() {
		return fromPoint(libmupdf._wasm_pdf_annot_line_caption_offset(this.pointer));
	}
	setLineCaptionOffset(p) {
		return libmupdf._wasm_pdf_set_annot_line_caption_offset(this.pointer, POINT(p));
	}
	getLineLeader() {
		return libmupdf._wasm_pdf_annot_line_leader(this.pointer);
	}
	getLineLeaderExtension() {
		return libmupdf._wasm_pdf_annot_line_leader_extension(this.pointer);
	}
	getLineLeaderOffset() {
		return libmupdf._wasm_pdf_annot_line_leader_offset(this.pointer);
	}
	setLineLeader(v) {
		return libmupdf._wasm_pdf_set_annot_line_leader(this.pointer, v);
	}
	setLineLeaderExtension(v) {
		return libmupdf._wasm_pdf_set_annot_line_leader_extension(this.pointer, v);
	}
	setLineLeaderOffset(v) {
		return libmupdf._wasm_pdf_set_annot_line_leader_offset(this.pointer, v);
	}
	getCalloutStyle() {
		let style = libmupdf._wasm_pdf_annot_callout_style(this.pointer);
		return PDFAnnotation.LINE_ENDING[style] || "None";
	}
	setCalloutStyle(style) {
		let style_ix = ENUM(style, PDFAnnotation.LINE_ENDING);
		libmupdf._wasm_pdf_set_annot_callout_style(this.pointer, style_ix);
	}
	getCalloutLine() {
		let n = libmupdf._wasm_pdf_annot_callout_line(this.pointer, _wasm_point << 2);
		if (n == 3) return [
			fromPoint(_wasm_point + 0 << 2),
			fromPoint(_wasm_point + 1 << 2),
			fromPoint(_wasm_point + 2 << 2)
		];
		if (n == 2) return [fromPoint(_wasm_point + 0 << 2), fromPoint(_wasm_point + 1 << 2)];
		return null;
	}
	setCalloutLine(line) {
		let a = line[0] || [0, 0];
		let b = line[1] || [0, 0];
		let c = line[2] || [0, 0];
		libmupdf._wasm_pdf_set_annot_callout_line(this.pointer, line.length, POINT(a), POINT2(b), POINT3(c));
	}
	getCalloutPoint() {
		let line = this.getCalloutLine();
		if (line) return line[0];
	}
	setCalloutPoint(p) {
		libmupdf._wasm_pdf_set_annot_callout_point(this.pointer, POINT(p));
	}
	getColor() {
		return fromAnnotColor(libmupdf._wasm_pdf_annot_color(this.pointer, COLOR()));
	}
	getInteriorColor() {
		return fromAnnotColor(libmupdf._wasm_pdf_annot_interior_color(this.pointer, COLOR()));
	}
	setColor(color) {
		checkAnnotColor(color);
		libmupdf._wasm_pdf_set_annot_color(this.pointer, color.length, COLOR(color));
	}
	setInteriorColor(color) {
		checkAnnotColor(color);
		libmupdf._wasm_pdf_set_annot_interior_color(this.pointer, color.length, COLOR(color));
	}
	getBorderWidth() {
		return libmupdf._wasm_pdf_annot_border_width(this.pointer);
	}
	setBorderWidth(value) {
		checkType(value, "number");
		return libmupdf._wasm_pdf_set_annot_border_width(this.pointer, value);
	}
	getBorderStyle() {
		return PDFAnnotation.BORDER_STYLE[libmupdf._wasm_pdf_annot_border_style(this.pointer)] || "Solid";
	}
	setBorderStyle(value) {
		let value_ix = ENUM(value, PDFAnnotation.BORDER_STYLE);
		return libmupdf._wasm_pdf_set_annot_border_style(this.pointer, value_ix);
	}
	getBorderEffect() {
		return PDFAnnotation.BORDER_EFFECT[libmupdf._wasm_pdf_annot_border_effect(this.pointer)] || "None";
	}
	setBorderEffect(value) {
		let value_ix = ENUM(value, PDFAnnotation.BORDER_EFFECT);
		return libmupdf._wasm_pdf_set_annot_border_effect(this.pointer, value_ix);
	}
	getBorderEffectIntensity() {
		return libmupdf._wasm_pdf_annot_border_effect_intensity(this.pointer);
	}
	setBorderEffectIntensity(value) {
		checkType(value, "number");
		return libmupdf._wasm_pdf_set_annot_border_effect_intensity(this.pointer, value);
	}
	getBorderDashCount() {
		return libmupdf._wasm_pdf_annot_border_dash_count(this.pointer);
	}
	getBorderDashItem(idx) {
		return libmupdf._wasm_pdf_annot_border_dash_item(this.pointer, idx);
	}
	clearBorderDash() {
		libmupdf._wasm_pdf_clear_annot_border_dash(this.pointer);
	}
	addBorderDashItem(v) {
		checkType(v, "number");
		return libmupdf._wasm_pdf_add_annot_border_dash_item(this.pointer, v);
	}
	getBorderDashPattern() {
		let n = this.getBorderDashCount();
		let result = new Array(n);
		for (let i = 0; i < n; ++i) result[i] = this.getBorderDashItem(i);
		return result;
	}
	setBorderDashPattern(list) {
		this.clearBorderDash();
		for (let v of list) this.addBorderDashItem(v);
	}
	getIntent() {
		return PDFAnnotation.INTENT[libmupdf._wasm_pdf_annot_intent(this.pointer)] || null;
	}
	setIntent(value) {
		let value_ix = ENUM(value, PDFAnnotation.INTENT);
		return libmupdf._wasm_pdf_set_annot_intent(this.pointer, value_ix);
	}
	setDefaultAppearance(fontName, size, color) {
		checkType(fontName, "string");
		checkType(size, "number");
		checkAnnotColor(color);
		libmupdf._wasm_pdf_set_annot_default_appearance(this.pointer, STRING(fontName), size, color.length, COLOR(color));
	}
	getDefaultAppearance() {
		return {
			font: fromString(libmupdf._wasm_pdf_annot_default_appearance_font(this.pointer)),
			size: libmupdf._wasm_pdf_annot_default_appearance_size(this.pointer),
			color: fromAnnotColor(libmupdf._wasm_pdf_annot_default_appearance_color(this.pointer, COLOR()))
		};
	}
	getFileSpec() {
		return this._doc._fromPDFObjectKeep(libmupdf._wasm_pdf_annot_filespec(this.pointer));
	}
	setFileSpec(fs) {
		return libmupdf._wasm_pdf_set_annot_filespec(this.pointer, this._doc._PDFOBJ(fs));
	}
	getQuadPoints() {
		let n = libmupdf._wasm_pdf_annot_quad_point_count(this.pointer);
		let result = [];
		for (let i = 0; i < n; ++i) result.push(fromQuad(libmupdf._wasm_pdf_annot_quad_point(this.pointer, i)));
		return result;
	}
	clearQuadPoints() {
		libmupdf._wasm_pdf_clear_annot_quad_points(this.pointer);
	}
	addQuadPoint(quad) {
		checkQuad(quad);
		libmupdf._wasm_pdf_add_annot_quad_point(this.pointer, QUAD(quad));
	}
	setQuadPoints(quadlist) {
		this.clearQuadPoints();
		for (let quad of quadlist) this.addQuadPoint(quad);
	}
	getVertices() {
		let n = libmupdf._wasm_pdf_annot_vertex_count(this.pointer);
		let result = new Array(n);
		for (let i = 0; i < n; ++i) result[i] = fromPoint(libmupdf._wasm_pdf_annot_vertex(this.pointer, i));
		return result;
	}
	clearVertices() {
		libmupdf._wasm_pdf_clear_annot_vertices(this.pointer);
	}
	addVertex(vertex) {
		checkPoint(vertex);
		libmupdf._wasm_pdf_add_annot_vertex(this.pointer, POINT(vertex));
	}
	setVertices(vertexlist) {
		this.clearVertices();
		for (let vertex of vertexlist) this.addVertex(vertex);
	}
	getInkList() {
		let n = libmupdf._wasm_pdf_annot_ink_list_count(this.pointer);
		let outer = [];
		for (let i = 0; i < n; ++i) {
			let m = libmupdf._wasm_pdf_annot_ink_list_stroke_count(this.pointer, i);
			let inner = new Array(m);
			for (let k = 0; k < m; ++k) inner[k] = fromPoint(libmupdf._wasm_pdf_annot_ink_list_stroke_vertex(this.pointer, i, k));
			outer.push(inner);
		}
		return outer;
	}
	clearInkList() {
		libmupdf._wasm_pdf_clear_annot_ink_list(this.pointer);
	}
	addInkListStroke() {
		libmupdf._wasm_pdf_add_annot_ink_list_stroke(this.pointer);
	}
	addInkListStrokeVertex(v) {
		checkPoint(v);
		libmupdf._wasm_pdf_add_annot_ink_list_stroke_vertex(this.pointer, POINT(v));
	}
	setInkList(inklist) {
		this.clearInkList();
		for (let stroke of inklist) {
			this.addInkListStroke();
			for (let vertex of stroke) this.addInkListStrokeVertex(vertex);
		}
	}
	getRichContents() {
		return fromString(libmupdf._wasm_pdf_annot_rich_contents(this.pointer));
	}
	setRichContents(plain, html) {
		checkType(plain, "string");
		checkType(html, "string");
		libmupdf._wasm_pdf_set_annot_rich_contents(this.pointer, STRING(plain), STRING2(html));
	}
	getRichDefaults() {
		return fromString(libmupdf._wasm_pdf_annot_rich_defaults(this.pointer));
	}
	setRichDefaults(style) {
		checkType(style, "string");
		libmupdf._wasm_pdf_set_annot_rich_defaults(this.pointer, STRING(style));
	}
	setStampImage(image) {
		libmupdf._wasm_pdf_set_annot_stamp_image(this.pointer, image.pointer);
	}
	setAppearanceFromDisplayList(appearance, state, transform, list) {
		checkMatrix(transform);
		checkType(list, DisplayList);
		libmupdf._wasm_pdf_set_annot_appearance_from_display_list(this.pointer, STRING_OPT(appearance), STRING2_OPT(state), MATRIX(transform), list.pointer);
	}
	setAppearance(appearance, state, transform, bbox, resources, contents) {
		checkMatrix(transform);
		checkRect(bbox);
		libmupdf._wasm_pdf_set_annot_appearance(this.pointer, STRING_OPT(appearance), STRING2_OPT(state), MATRIX(transform), RECT(bbox), this._doc._PDFOBJ(resources), BUFFER(contents));
	}
	applyRedaction(black_boxes = 1, image_method = 2, line_art_method = 1, text_method = 0) {
		libmupdf._wasm_pdf_apply_redaction(this.pointer, black_boxes, image_method, line_art_method, text_method);
	}
};
PDFAnnotation._drop = libmupdf._wasm_pdf_drop_annot;
PDFAnnotation.ANNOT_TYPES = [
	"Text",
	"Link",
	"FreeText",
	"Line",
	"Square",
	"Circle",
	"Polygon",
	"PolyLine",
	"Highlight",
	"Underline",
	"Squiggly",
	"StrikeOut",
	"Redact",
	"Stamp",
	"Caret",
	"Ink",
	"Popup",
	"FileAttachment",
	"Sound",
	"Movie",
	"RichMedia",
	"Widget",
	"Screen",
	"PrinterMark",
	"TrapNet",
	"Watermark",
	"3D",
	"Projection"
];
PDFAnnotation.LINE_ENDING = [
	"None",
	"Square",
	"Circle",
	"Diamond",
	"OpenArrow",
	"ClosedArrow",
	"Butt",
	"ROpenArrow",
	"RClosedArrow",
	"Slash"
];
PDFAnnotation.BORDER_STYLE = [
	"Solid",
	"Dashed",
	"Beveled",
	"Inset",
	"Underline"
];
PDFAnnotation.BORDER_EFFECT = ["None", "Cloudy"];
PDFAnnotation.INTENT = [
	null,
	"FreeTextCallout",
	"FreeTextTypeWriter",
	"LineArrow",
	"LineDimension",
	"PloyLine",
	"PolygonCloud",
	"PolygonDimension",
	"StampImage",
	"StampSnapshot"
];
PDFAnnotation.IS_INVISIBLE = 1;
PDFAnnotation.IS_HIDDEN = 2;
PDFAnnotation.IS_PRINT = 4;
PDFAnnotation.IS_NO_ZOOM = 8;
PDFAnnotation.IS_NO_ROTATE = 16;
PDFAnnotation.IS_NO_VIEW = 32;
PDFAnnotation.IS_READ_ONLY = 64;
PDFAnnotation.IS_LOCKED = 128;
PDFAnnotation.IS_TOGGLE_NO_VIEW = 256;
PDFAnnotation.IS_LOCKED_CONTENTS = 512;
var PDFWidget = class PDFWidget extends PDFAnnotation {
	getFieldType() {
		return PDFWidget.WIDGET_TYPES[libmupdf._wasm_pdf_annot_field_type(this.pointer)] || "button";
	}
	isButton() {
		let type = this.getFieldType();
		return type === "button" || type === "checkbox" || type === "radiobutton";
	}
	isPushButton() {
		return this.getFieldType() === "button";
	}
	isCheckbox() {
		return this.getFieldType() === "checkbox";
	}
	isRadioButton() {
		return this.getFieldType() === "radiobutton";
	}
	isText() {
		return this.getFieldType() === "text";
	}
	isChoice() {
		let type = this.getFieldType();
		return type === "combobox" || type === "listbox";
	}
	isListBox() {
		return this.getFieldType() === "listbox";
	}
	isComboBox() {
		return this.getFieldType() === "combobox";
	}
	getFieldFlags() {
		return libmupdf._wasm_pdf_annot_field_flags(this.pointer);
	}
	isMultiline() {
		return (this.getFieldFlags() & PDFWidget.TX_FIELD_IS_MULTILINE) !== 0;
	}
	isPassword() {
		return (this.getFieldFlags() & PDFWidget.TX_FIELD_IS_PASSWORD) !== 0;
	}
	isComb() {
		return (this.getFieldFlags() & PDFWidget.TX_FIELD_IS_COMB) !== 0;
	}
	isReadOnly() {
		return (this.getFieldFlags() & PDFWidget.FIELD_IS_READ_ONLY) !== 0;
	}
	getLabel() {
		return fromString(libmupdf._wasm_pdf_annot_field_label(this.pointer));
	}
	getName() {
		return fromStringFree(libmupdf._wasm_pdf_load_field_name(this.pointer));
	}
	setName() {
		throw new Error("widget field name is read-only");
	}
	getValue() {
		return fromString(libmupdf._wasm_pdf_annot_field_value(this.pointer));
	}
	setTextValue(value) {
		return libmupdf._wasm_pdf_set_annot_text_field_value(this.pointer, STRING(value));
	}
	getMaxLen() {
		return libmupdf._wasm_pdf_annot_text_widget_max_len(this.pointer);
	}
	setChoiceValue(value) {
		return libmupdf._wasm_pdf_set_annot_choice_field_value(this.pointer, STRING(value));
	}
	getOptions(isExport = false) {
		let result = [];
		let n = libmupdf._wasm_pdf_annot_choice_field_option_count(this.pointer);
		for (let i = 0; i < n; ++i) result.push(fromString(libmupdf._wasm_pdf_annot_choice_field_option(this.pointer, isExport, i)));
		return result;
	}
	toggle() {
		return libmupdf._wasm_pdf_toggle_widget(this.pointer);
	}
};
PDFWidget.WIDGET_TYPES = [
	"widget",
	"button",
	"checkbox",
	"combobox",
	"listbox",
	"radiobutton",
	"signature",
	"text"
];
PDFWidget.FIELD_IS_READ_ONLY = 1;
PDFWidget.FIELD_IS_REQUIRED = 2;
PDFWidget.FIELD_IS_NO_EXPORT = 4;
PDFWidget.TX_FIELD_IS_MULTILINE = 4096;
PDFWidget.TX_FIELD_IS_PASSWORD = 8192;
PDFWidget.TX_FIELD_IS_FILE_SELECT = 1 << 20;
PDFWidget.TX_FIELD_IS_DO_NOT_SPELL_CHECK = 1 << 22;
PDFWidget.TX_FIELD_IS_DO_NOT_SCROLL = 1 << 23;
PDFWidget.TX_FIELD_IS_COMB = 1 << 24;
PDFWidget.TX_FIELD_IS_RICH_TEXT = 1 << 25;
PDFWidget.BTN_FIELD_IS_NO_TOGGLE_TO_OFF = 16384;
PDFWidget.BTN_FIELD_IS_RADIO = 32768;
PDFWidget.BTN_FIELD_IS_PUSHBUTTON = 65536;
PDFWidget.BTN_FIELD_IS_RADIOS_IN_UNISON = 1 << 25;
PDFWidget.CH_FIELD_IS_COMBO = 1 << 17;
PDFWidget.CH_FIELD_IS_EDIT = 1 << 18;
PDFWidget.CH_FIELD_IS_SORT = 1 << 19;
PDFWidget.CH_FIELD_IS_MULTI_SELECT = 1 << 21;
PDFWidget.CH_FIELD_IS_DO_NOT_SPELL_CHECK = 1 << 22;
PDFWidget.CH_FIELD_IS_COMMIT_ON_SEL_CHANGE = 1 << 25;
var $libmupdf_stm_id = 0;
var $libmupdf_stm_table = /* @__PURE__ */ new Map();
globalThis.$libmupdf_stm_close = function(id) {
	let handle = $libmupdf_stm_table.get(id);
	if (handle) {
		handle.close();
		$libmupdf_stm_table.delete(id);
		return;
	}
	throw new Error("invalid file handle");
};
globalThis.$libmupdf_stm_seek = function(id, pos, offset, whence) {
	let handle = $libmupdf_stm_table.get(id);
	if (handle) {
		if (whence === 0) return offset;
		if (whence === 1) return pos + offset;
		if (whence === 2) {
			let size = handle.fileSize();
			if (size < 0) return -1;
			return size + offset;
		}
		throw new Error("invalid whence argument");
	}
	throw new Error("invalid file handle");
};
globalThis.$libmupdf_stm_read = function(id, pos, addr, size) {
	let handle = $libmupdf_stm_table.get(id);
	if (handle) return handle.read(libmupdf.HEAPU8, addr, size, pos);
	throw new Error("invalid file handle");
};
var Stream = class extends Userdata {
	constructor(handle) {
		let id = $libmupdf_stm_id++;
		$libmupdf_stm_table.set(id, handle);
		super(libmupdf._wasm_new_stream(id));
	}
};
Stream._drop = libmupdf._wasm_drop_stream;
var $libmupdf_load_font_file_js;
globalThis.$libmupdf_load_font_file = function(name, script, bold, italic) {
	if ($libmupdf_load_font_file_js) {
		var font = $libmupdf_load_font_file_js(fromString(name), fromString(script), bold, italic);
		if (font) {
			checkType(font, Font);
			return font.pointer;
		}
	}
	return 0;
};
var $libmupdf_device_id = 0;
var $libmupdf_device_table = /* @__PURE__ */ new Map();
var $libmupdf_path_id = 0;
var $libmupdf_path_table = /* @__PURE__ */ new Map();
var $libmupdf_text_id = 0;
var $libmupdf_text_table = /* @__PURE__ */ new Map();
globalThis.$libmupdf_path_walk = {
	moveto(id, x, y) {
		$libmupdf_path_table.get(id)?.moveTo?.(x, y);
	},
	lineto(id, x, y) {
		$libmupdf_path_table.get(id)?.lineTo?.(x, y);
	},
	curveto(id, x1, y1, x2, y2, x3, y3) {
		$libmupdf_path_table.get(id)?.curveTo?.(x1, y1, x2, y2, x3, y3);
	},
	closepath(id) {
		$libmupdf_path_table.get(id)?.closePath?.();
	}
};
var $libmupdf_text_font = null;
globalThis.$libmupdf_text_walk = {
	begin_span(id, font, trm, wmode, bidi, dir, lang) {
		if (font !== $libmupdf_text_font?.pointer) $libmupdf_text_font = new Font(font);
		$libmupdf_text_table.get(id)?.beginSpan?.($libmupdf_text_font, fromMatrix(trm), wmode, bidi, dir, fromString(lang));
	},
	end_span(id) {
		$libmupdf_text_table.get(id)?.endSpan?.();
	},
	show_glyph(id, font, trm, glyph, unicode, wmode, bidi) {
		if (font !== $libmupdf_text_font?.pointer) $libmupdf_text_font = new Font(font);
		$libmupdf_text_table.get(id)?.showGlyph?.($libmupdf_text_font, fromMatrix(trm), glyph, unicode, wmode, bidi);
	}
};
globalThis.$libmupdf_device = {
	drop_device(id) {
		$libmupdf_device_table.get(id)?.drop?.();
		$libmupdf_device_table.delete(id);
	},
	close_device(id) {
		$libmupdf_device_table.get(id)?.close?.();
	},
	fill_path(id, path, even_odd, ctm, colorspace, color_n, color_arr, alpha) {
		$libmupdf_device_table.get(id)?.fillPath?.(new Path(libmupdf._wasm_keep_path(path)), !!even_odd, fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
	},
	clip_path(id, path, even_odd, ctm) {
		$libmupdf_device_table.get(id)?.clipPath?.(new Path(libmupdf._wasm_keep_path(path)), !!even_odd, fromMatrix(ctm));
	},
	stroke_path(id, path, stroke, ctm, colorspace, color_n, color_arr, alpha) {
		$libmupdf_device_table.get(id)?.strokePath?.(new Path(libmupdf._wasm_keep_path(path)), new StrokeState(libmupdf._wasm_keep_stroke_state(stroke)), fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
	},
	clip_stroke_path(id, path, stroke, ctm) {
		$libmupdf_device_table.get(id)?.clipStrokePath?.(new Path(libmupdf._wasm_keep_path(path)), new StrokeState(libmupdf._wasm_keep_stroke_state(stroke)), fromMatrix(ctm));
	},
	fill_text(id, text, ctm, colorspace, color_n, color_arr, alpha) {
		$libmupdf_device_table.get(id)?.fillText?.(new Text(libmupdf._wasm_keep_text(text)), fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
	},
	stroke_text(id, text, stroke, ctm, colorspace, color_n, color_arr, alpha) {
		$libmupdf_device_table.get(id)?.strokeText?.(new Text(libmupdf._wasm_keep_text(text)), new StrokeState(libmupdf._wasm_keep_stroke_state(stroke)), fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
	},
	clip_text(id, text, ctm) {
		$libmupdf_device_table.get(id)?.clipText?.(new Text(libmupdf._wasm_keep_text(text)), fromMatrix(ctm));
	},
	clip_stroke_text(id, text, stroke, ctm) {
		$libmupdf_device_table.get(id)?.clipStrokeText?.(new Text(libmupdf._wasm_keep_text(text)), new StrokeState(libmupdf._wasm_keep_stroke_state(stroke)), fromMatrix(ctm));
	},
	ignore_text(id, text, ctm) {
		$libmupdf_device_table.get(id)?.ignoreText?.(new Text(libmupdf._wasm_keep_text(text)), fromMatrix(ctm));
	},
	fill_shade(id, shade, ctm, alpha) {
		$libmupdf_device_table.get(id)?.fillShade?.(new Shade(shade), fromMatrix(ctm), alpha);
	},
	fill_image(id, image, ctm, alpha) {
		$libmupdf_device_table.get(id)?.fillImage?.(new Image(image), fromMatrix(ctm), alpha);
	},
	fill_image_mask(id, image, ctm, colorspace, color_n, color_arr, alpha) {
		$libmupdf_device_table.get(id)?.fillImageMask?.(new Image(image), fromMatrix(ctm), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr), alpha);
	},
	clip_image_mask(id, image, ctm) {
		$libmupdf_device_table.get(id)?.clipImageMask?.(new Image(image), fromMatrix(ctm));
	},
	pop_clip(id) {
		$libmupdf_device_table.get(id)?.popClip?.();
	},
	begin_mask(id, bbox, luminosity, colorspace, color_n, color_arr) {
		$libmupdf_device_table.get(id)?.beginMask?.(fromRect(bbox), !!luminosity, new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), fromColorArray(color_n, color_arr));
	},
	begin_group(id, bbox, colorspace, isolated, knockout, blendmode, alpha) {
		$libmupdf_device_table.get(id)?.beginGroup?.(fromRect(bbox), new ColorSpace(libmupdf._wasm_keep_colorspace(colorspace)), !!isolated, !!knockout, Device.BLEND_MODES[blendmode], alpha);
	},
	begin_tile(id, area, view, xstep, ystep, ctm, tile_id, doc_id) {
		return $libmupdf_device_table.get(id)?.beginTile?.(fromRect(area), fromRect(view), xstep, ystep, fromMatrix(ctm), tile_id, doc_id) || 0;
	},
	begin_layer(id, name) {
		$libmupdf_device_table.get(id)?.beginLayer?.(fromString(name));
	},
	end_mask(id) {
		$libmupdf_device_table.get(id)?.endMask?.();
	},
	end_group(id) {
		$libmupdf_device_table.get(id)?.endGroup?.();
	},
	end_tile(id) {
		$libmupdf_device_table.get(id)?.endTile?.();
	},
	end_layer(id) {
		$libmupdf_device_table.get(id)?.endLayer?.();
	}
};
var mupdf_default = {
	Matrix,
	Rect,
	enableICC,
	disableICC,
	setUserCSS,
	installLoadFontFunction,
	setLog,
	Buffer,
	ColorSpace,
	Font,
	Image,
	StrokeState,
	Path,
	Text,
	DisplayList,
	Pixmap,
	Shade,
	StructuredText,
	Device,
	DrawDevice,
	DisplayListDevice,
	DocumentWriter,
	Document,
	OutlineIterator,
	Link,
	Page,
	PDFDocument,
	PDFPage,
	PDFObject,
	PDFGraftMap,
	PDFAnnotation,
	PDFWidget,
	Stream,
	memento
};
export { disableICC as A, __vitePreload as B, Pixmap as C, StrokeState as D, Stream as E, mupdf_default as F, setLog as I, setUserCSS as L, enableICC as M, installLoadFontFunction as N, StructuredText as O, memento as P, shrinkStore as R, Path as S, Shade as T, PDFGraftMap as _, DisplayListDevice as a, PDFWidget as b, DrawDevice as c, Link as d, LinkDestination as f, PDFDocument as g, PDFAnnotation as h, DisplayList as i, emptyStore as j, Text as k, Font as l, OutlineIterator as m, ColorSpace as n, Document as o, Matrix as p, Device as r, DocumentWriter as s, Buffer as t, Image as u, PDFObject as v, Rect as w, Page as x, PDFPage as y, _defineProperty as z };
