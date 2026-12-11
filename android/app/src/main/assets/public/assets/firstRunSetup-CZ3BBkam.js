// src/lib/firstRunSetup.ts
var FIRST_RUN_SETUP_STORAGE_KEY = "vade_first_run_setup_v1";
var FIRST_RUN_SETUP_VERSION = "5.5.0";
function resolveStorage(customStorage) {
	if (customStorage !== void 0) return customStorage;
	try {
		return typeof localStorage !== "undefined" ? localStorage : null;
	} catch {
		return null;
	}
}
function loadFirstRunSetupCompleted(customStorage) {
	const storage = resolveStorage(customStorage);
	if (!storage) return false;
	try {
		const raw = storage.getItem(FIRST_RUN_SETUP_STORAGE_KEY);
		if (!raw) return false;
		if (raw === "1" || raw === "true") return true;
		const parsed = JSON.parse(raw);
		return typeof parsed.completedAt === "number" && parsed.completedAt > 0;
	} catch {
		return false;
	}
}
function saveFirstRunSetupCompleted(completed, customStorage, nowMs = Date.now()) {
	const storage = resolveStorage(customStorage);
	if (!storage) return;
	try {
		if (!completed) {
			storage.removeItem(FIRST_RUN_SETUP_STORAGE_KEY);
			return;
		}
		const payload = {
			completedAt: nowMs,
			version: FIRST_RUN_SETUP_VERSION
		};
		storage.setItem(FIRST_RUN_SETUP_STORAGE_KEY, JSON.stringify(payload));
	} catch {}
}
/**
* Determines whether Vade should show the first-run onboarding/setup screen.
* Existing users upgrading from earlier versions (with books, cards, or annotations)
* automatically bypass first-run setup so their active workflow is uninterrupted.
*/
function shouldShowFirstRunSetup(input) {
	if (input.setupCompletedFlag) return false;
	return !(input.existingBooksCount > 0 || input.existingCardsCount > 0 || input.existingAnnotationsCount > 0);
}
function getNotificationPermissionStatus() {
	try {
		if (typeof window !== "undefined" && "Notification" in window && typeof window.Notification?.permission === "string") {
			const perm = window.Notification.permission;
			if (perm === "granted" || perm === "denied" || perm === "default") return perm;
		}
	} catch {}
	return "unsupported";
}
async function requestStudyNotificationPermission() {
	try {
		if (typeof window === "undefined" || !("Notification" in window) || typeof window.Notification?.requestPermission !== "function") return "unsupported";
		const result = await window.Notification.requestPermission();
		if (result === "granted" || result === "denied" || result === "default") return result;
	} catch {}
	return getNotificationPermissionStatus();
}
export { shouldShowFirstRunSetup as a, saveFirstRunSetupCompleted as i, loadFirstRunSetupCompleted as n, requestStudyNotificationPermission as r, getNotificationPermissionStatus as t };
