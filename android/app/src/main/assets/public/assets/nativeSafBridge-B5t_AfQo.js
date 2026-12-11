// node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
			const remove = async () => {
				const callbackId = await call;
				await removeListener({
					eventName,
					callbackId
				});
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		if (index !== -1) this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
/******** END HTTP PLUGIN ********/
/******** SYSTEM BARS PLUGIN ********/
/**
* Available status bar styles.
*/
var SystemBarsStyle;
(function(SystemBarsStyle) {
	/**
	* Light system bar content on a dark background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Dark"] = "DARK";
	/**
	* For dark system bar content on a light background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance or the underlying content.
	* If the device is using Dark mode, the system bars content will be light.
	* If the device is using Light mode, the system bars content will be dark.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Default"] = "DEFAULT";
})(SystemBarsStyle || (SystemBarsStyle = {}));
/**
* Available system bar types.
*/
var SystemBarType;
(function(SystemBarType) {
	/**
	* The top status bar on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["StatusBar"] = "StatusBar";
	/**
	* The navigation bar (or gesture bar on iOS) on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["NavigationBar"] = "NavigationBar";
})(SystemBarType || (SystemBarType = {}));
var SystemBarsPluginWeb = class extends WebPlugin {
	async setStyle() {
		this.unavailable("not available for web");
	}
	async setAnimation() {
		this.unavailable("not available for web");
	}
	async show() {
		this.unavailable("not available for web");
	}
	async hide() {
		this.unavailable("not available for web");
	}
};
var SystemBars = registerPlugin("SystemBars", { web: () => new SystemBarsPluginWeb() });
// src/lib/nativeSafBridge.ts
var SafPdfPlugin = registerPlugin("SafPdf");
var NativeThemePlugin = registerPlugin("NativeTheme");
var CHUNK_SIZE_BYTES = 1048576;
function isNativeAndroid() {
	try {
		return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
	} catch {
		return false;
	}
}
async function syncNativeSystemBarsStyle(isDark) {
	if (!isNativeAndroid()) return;
	try {
		await SystemBars.setStyle({ style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
	} catch {}
}
async function getNativeDynamicThemePalette() {
	if (!isNativeAndroid()) return null;
	try {
		const res = await NativeThemePlugin.getDynamicPalette();
		if (!res || !res.supported || !res.light || !res.dark) return null;
		return res;
	} catch {
		return null;
	}
}
async function syncNativeMd3SystemBars(options) {
	if (!isNativeAndroid()) return;
	try {
		await NativeThemePlugin.setSystemBarAppearance({
			statusBarColor: options.statusBarColor,
			navigationBarColor: options.navigationBarColor,
			isDarkIcons: !options.isDark
		});
	} catch {}
}
async function setNativeSystemBarsVisible(visible) {
	if (!isNativeAndroid()) return;
	try {
		if (visible) await SystemBars.show();
		else await SystemBars.hide();
	} catch {}
}
async function setReaderOrientation(mode) {
	if (isNativeAndroid()) {
		try {
			await SafPdfPlugin.setOrientation({ mode });
		} catch {}
		return;
	}
	try {
		const orientation = typeof screen !== "undefined" ? screen.orientation : void 0;
		if (!orientation) return;
		if (mode === "auto") orientation.unlock?.();
		else if (typeof orientation.lock === "function") await orientation.lock(mode);
	} catch {}
}
async function setNativePdfReaderActive(active) {
	if (!isNativeAndroid()) return;
	try {
		await SafPdfPlugin.setPdfReaderActive({ active });
	} catch {}
}
function uint8ArrayToBase64(bytes) {
	let binary = "";
	const sliceSize = 32768;
	for (let i = 0; i < bytes.length; i += sliceSize) {
		const chunk = bytes.subarray(i, Math.min(bytes.length, i + sliceSize));
		binary += String.fromCharCode(...chunk);
	}
	return btoa(binary);
}
function base64ToUint8Array(base64) {
	const binary = atob(base64);
	const out = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
	return out;
}
async function pickPdfViaNativeSaf() {
	return SafPdfPlugin.pickPdfDocument();
}
async function pickPdfsViaNativeSaf() {
	try {
		const res = await SafPdfPlugin.pickPdfDocuments();
		if (Array.isArray(res.files) && res.files.length > 0) return res.files;
	} catch (err) {
		if (isUserCancelledSafError(err)) throw err;
		const msg = err instanceof Error ? err.message : "";
		if (/not implemented|unimplemented/i.test(msg)) return [await SafPdfPlugin.pickPdfDocument()];
		throw err;
	}
	return [];
}
async function pickTextbookFolderAndScanViaNativeSaf() {
	return SafPdfPlugin.pickTextbookFolderAndScan();
}
async function scanSavedTextbookFolderViaNativeSaf(treeUri) {
	return SafPdfPlugin.scanSavedTextbookFolder({ treeUri });
}
async function checkNativeSafUriAccessible(uri) {
	if (!isNativeAndroid() || !uri) return false;
	try {
		const res = await SafPdfPlugin.checkUriAccessible({ uri });
		return Boolean(res.accessible);
	} catch {
		return false;
	}
}
async function readPdfRangeFromNativeSaf(uri, offset, length) {
	return base64ToUint8Array((await SafPdfPlugin.readRange({
		uri,
		offset,
		length
	})).base64);
}
/**
* Reads an entire PDF from a persistable Android SAF URI in 1 MB chunks
* so pdf-lib can embed ISO 32000 annotations without crossing WebView bridge limits.
*/
async function readFullPdfBytesFromNativeSaf(uri, fileSizeBytes, onProgress) {
	const out = new Uint8Array(fileSizeBytes);
	let offset = 0;
	while (offset < fileSizeBytes) {
		const len = Math.min(CHUNK_SIZE_BYTES, fileSizeBytes - offset);
		const chunk = await readPdfRangeFromNativeSaf(uri, offset, len);
		if (chunk.byteLength === 0) break;
		out.set(chunk, offset);
		offset += chunk.byteLength;
		onProgress?.(Math.min(100, Math.round(offset / fileSizeBytes * 100)));
	}
	return offset === fileSizeBytes ? out : out.subarray(0, offset);
}
/**
* Writes modified PDF bytes directly back into the original Android SAF document URI
* using chunked temporary staging + atomic ContentResolver stream overwrite.
*/
async function writePdfBytesInPlaceToNativeSaf(uri, bytes, onProgress) {
	const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri });
	try {
		let offset = 0;
		while (offset < bytes.byteLength) {
			const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + CHUNK_SIZE_BYTES));
			await SafPdfPlugin.appendWriteChunk({
				sessionId,
				base64: uint8ArrayToBase64(slice)
			});
			offset += slice.byteLength;
			onProgress?.(Math.min(99, Math.round(offset / bytes.byteLength * 100)));
		}
		const result = await SafPdfPlugin.commitWriteSession({
			sessionId,
			uri
		});
		onProgress?.(100);
		return result.bytesWritten;
	} catch (err) {
		try {
			await SafPdfPlugin.abortWriteSession({ sessionId });
		} catch {}
		throw err;
	}
}
/**
* Stages a modified PDF in 1 MB chunks and saves it via Android's native SAF
* ACTION_CREATE_DOCUMENT Save-As picker without exceeding WebView bridge payload limits.
*/
async function savePdfBytesAsNewDocumentViaNativeSaf(fileName, bytes, onProgress) {
	const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri: "" });
	try {
		let offset = 0;
		while (offset < bytes.byteLength) {
			const slice = bytes.subarray(offset, Math.min(bytes.byteLength, offset + CHUNK_SIZE_BYTES));
			await SafPdfPlugin.appendWriteChunk({
				sessionId,
				base64: uint8ArrayToBase64(slice)
			});
			offset += slice.byteLength;
			onProgress?.(Math.min(95, Math.round(offset / bytes.byteLength * 95)));
		}
		const result = await SafPdfPlugin.saveWriteSessionAsDocument({
			sessionId,
			fileName,
			mimeType: "application/pdf"
		});
		onProgress?.(100);
		return result;
	} catch (err) {
		try {
			await SafPdfPlugin.abortWriteSession({ sessionId });
		} catch {}
		throw err;
	}
}
async function pickBackupFolderViaNativeSaf() {
	return SafPdfPlugin.pickBackupFolder();
}
async function writeBackupFileToNativeSafFolder(treeUri, fileName, content) {
	return SafPdfPlugin.writeFileToBackupFolder({
		treeUri,
		fileName,
		content
	});
}
var BACKUP_BRIDGE_CHUNK_BYTES = 524288;
var INLINE_BACKUP_THRESHOLD_BYTES = 262144;
/**
* Opens a chunked native Android file staging session (`beginWriteSession` -> 512 KB
* `appendWriteChunk` -> `saveWriteSessionAsDocument`) so 10–150 MB backup/index exports
* never cross Android WebView bridge limits or spike Java heap.
*/
async function openNativeChunkedWriteSession() {
	const { sessionId } = await SafPdfPlugin.beginWriteSession({ uri: "" });
	let closed = false;
	let pendingParts = [];
	let pendingLen = 0;
	const flushPending = async () => {
		if (pendingLen === 0) return;
		let combined;
		if (pendingParts.length === 1) combined = pendingParts[0];
		else {
			combined = new Uint8Array(pendingLen);
			let off = 0;
			for (const p of pendingParts) {
				combined.set(p, off);
				off += p.byteLength;
			}
		}
		pendingParts = [];
		pendingLen = 0;
		for (let offset = 0; offset < combined.byteLength; offset += BACKUP_BRIDGE_CHUNK_BYTES) {
			const slice = combined.subarray(offset, Math.min(combined.byteLength, offset + BACKUP_BRIDGE_CHUNK_BYTES));
			await SafPdfPlugin.appendWriteChunk({
				sessionId,
				base64: uint8ArrayToBase64(slice)
			});
		}
	};
	return {
		async write(chunk) {
			if (closed || chunk.byteLength === 0) return;
			const copy = chunk.slice();
			pendingParts.push(copy);
			pendingLen += copy.byteLength;
			if (pendingLen >= BACKUP_BRIDGE_CHUNK_BYTES) await flushPending();
		},
		async commitAsDocument(fileName, mimeType) {
			if (closed) throw new Error("Write session already closed");
			await flushPending();
			closed = true;
			return SafPdfPlugin.saveWriteSessionAsDocument({
				sessionId,
				fileName,
				mimeType
			});
		},
		async commitToBackupFolder(treeUri, fileName, options) {
			if (closed) throw new Error("Write session already closed");
			await flushPending();
			closed = true;
			return SafPdfPlugin.commitWriteSessionToBackupFolder({
				sessionId,
				treeUri,
				fileName,
				mimeType: options?.mimeType ?? "application/json",
				maxRetainedFiles: options?.maxRetainedFiles ?? 10,
				prunePrefix: options?.prunePrefix ?? "vade-autobackup-"
			});
		},
		async abort() {
			pendingParts = [];
			pendingLen = 0;
			if (closed) return;
			closed = true;
			try {
				await SafPdfPlugin.abortWriteSession({ sessionId });
			} catch {}
		}
	};
}
async function saveBackupFileViaNativeSaf(fileName, content, mimeType = "application/json") {
	if (content.length > INLINE_BACKUP_THRESHOLD_BYTES) {
		const encoder = new TextEncoder();
		const session = await openNativeChunkedWriteSession();
		try {
			const charStep = 131072;
			for (let i = 0; i < content.length; i += charStep) await session.write(encoder.encode(content.slice(i, i + charStep)));
			return await session.commitAsDocument(fileName, mimeType);
		} catch (err) {
			await session.abort();
			throw err;
		}
	}
	return SafPdfPlugin.saveBackupDocument({
		fileName,
		content
	});
}
/**
* Picks a backup or `.vade-index.gz` archive via Android SAF and streams it in 1 MB chunks
* via `readRange` so binary gzip files aren't corrupted by UTF-8 string conversion and large
* index archives never crash the WebView bridge. Falls back cleanly to `pickBackupDocument`
* on older APK builds.
*/
async function pickBackupBytesViaNativeSaf(onProgress) {
	try {
		const meta = await SafPdfPlugin.pickBackupDocumentMeta();
		const fileSize = Math.max(0, meta.fileSizeBytes || 0);
		const chunks = [];
		let offset = 0;
		const maxAllowedBytes = 268435456;
		while (offset < maxAllowedBytes) {
			const readLen = fileSize > 0 ? Math.min(CHUNK_SIZE_BYTES, Math.max(0, fileSize - offset)) : CHUNK_SIZE_BYTES;
			if (fileSize > 0 && readLen === 0) break;
			const chunk = await readPdfRangeFromNativeSaf(meta.uri, offset, readLen);
			if (chunk.byteLength === 0) break;
			chunks.push(chunk);
			offset += chunk.byteLength;
			if (fileSize > 0) {
				onProgress?.(Math.min(100, Math.round(offset / fileSize * 100)));
				if (offset >= fileSize) break;
			}
			if (chunk.byteLength < readLen) break;
		}
		const totalBytes = new Uint8Array(offset);
		let pos = 0;
		for (const c of chunks) {
			totalBytes.set(c, pos);
			pos += c.byteLength;
		}
		return {
			fileName: meta.fileName || "vade-backup",
			bytes: totalBytes
		};
	} catch (err) {
		if (isUserCancelledSafError(err)) throw err;
		const msg = err instanceof Error ? err.message : "";
		if (/not implemented|unimplemented/i.test(msg)) {
			const legacy = await SafPdfPlugin.pickBackupDocument();
			return {
				fileName: legacy.fileName || "vade-backup.json",
				bytes: new TextEncoder().encode(legacy.content)
			};
		}
		throw err;
	}
}
function isUserCancelledSafError(err) {
	const msg = err instanceof Error ? err.message : typeof err === "string" ? err : "";
	return /\bcancel(?:led|ed)\b/i.test(msg) || err instanceof DOMException && err.name === "AbortError";
}
async function consumePendingExternalPdfFromNative() {
	if (!isNativeAndroid()) return null;
	try {
		return (await SafPdfPlugin.getPendingExternalPdf()).pdf ?? null;
	} catch {
		return null;
	}
}
async function consumePendingLaunchTabFromNative() {
	if (!isNativeAndroid()) return null;
	try {
		return (await SafPdfPlugin.getPendingLaunchTab()).tab ?? null;
	} catch {
		return null;
	}
}
async function syncNativeStudyWidget(snapshot) {
	if (!isNativeAndroid()) return;
	try {
		await SafPdfPlugin.updateStudyWidget(snapshot);
	} catch {}
}
/**
* Deletes an app-private imported PDF copy (`file://.../imported_pdfs/...`) when its
* textbook entry is removed on Android so internal storage does not leak.
*/
async function deleteNativeImportedPdfFile(uri) {
	if (!isNativeAndroid() || !uri || !uri.startsWith("file://")) return false;
	if (typeof SafPdfPlugin.deleteImportedPdfFile !== "function") return false;
	try {
		const res = await SafPdfPlugin.deleteImportedPdfFile({ uri });
		return Boolean(res?.deleted);
	} catch {
		return false;
	}
}
/**
* Exports a UTF-8 text or Markdown file reliably across both Android WebView (using native SAF
* Save-As picker) and desktop/mobile web browsers (`<a download>`).
*/
async function saveTextFileWithAndroidSafFallback(fileName, content, mimeType = "text/markdown") {
	if (isNativeAndroid()) try {
		return {
			method: "saf",
			fileName: (await saveBackupFileViaNativeSaf(fileName, content, mimeType)).fileName || fileName
		};
	} catch (err) {
		if (isUserCancelledSafError(err)) return {
			method: "saf",
			fileName,
			cancelled: true
		};
		throw err;
	}
	const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
	const url = URL.createObjectURL(blob);
	try {
		const a = document.createElement("a");
		a.href = url;
		a.download = fileName;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
	} finally {
		URL.revokeObjectURL(url);
	}
	return {
		method: "download",
		fileName
	};
}
export { syncNativeStudyWidget as C, Capacitor as D, writePdfBytesInPlaceToNativeSaf as E, registerPlugin as O, syncNativeMd3SystemBars as S, writeBackupFileToNativeSafFolder as T, saveTextFileWithAndroidSafFallback as _, getNativeDynamicThemePalette as a, setNativeSystemBarsVisible as b, openNativeChunkedWriteSession as c, pickPdfViaNativeSaf as d, pickPdfsViaNativeSaf as f, savePdfBytesAsNewDocumentViaNativeSaf as g, readPdfRangeFromNativeSaf as h, deleteNativeImportedPdfFile as i, pickBackupBytesViaNativeSaf as l, readFullPdfBytesFromNativeSaf as m, consumePendingExternalPdfFromNative as n, isNativeAndroid as o, pickTextbookFolderAndScanViaNativeSaf as p, consumePendingLaunchTabFromNative as r, isUserCancelledSafError as s, checkNativeSafUriAccessible as t, pickBackupFolderViaNativeSaf as u, scanSavedTextbookFolderViaNativeSaf as v, syncNativeSystemBarsStyle as w, setReaderOrientation as x, setNativePdfReaderActive as y };
