// src/lib/reviewArchiveFilter.ts
function filterReviewArchiveCards(cards, opts) {
	const q = opts.query.trim().toLowerCase();
	return cards.filter((c) => {
		if (opts.scope === "due" && c.dueAt > opts.nowMs) return false;
		if (opts.scope === "notes" && c.bookId !== "__study_note__" && c.bookId !== "manual") return false;
		if (opts.scope === "books" && (c.bookId === "__study_note__" || c.bookId === "manual")) return false;
		if (opts.bookId !== "all" && c.bookId !== opts.bookId) return false;
		if (!q) return true;
		return c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q) || c.topicTitle.toLowerCase().includes(q) || c.bookTitle.toLowerCase().includes(q);
	});
}
function computeReviewArchiveCounts(cards, nowMs) {
	let due = 0;
	let notes = 0;
	let books = 0;
	for (const c of cards) {
		if (c.dueAt <= nowMs) due += 1;
		if (c.bookId === "__study_note__" || c.bookId === "manual") notes += 1;
		else books += 1;
	}
	return {
		all: cards.length,
		due,
		notes,
		books
	};
}
function applyStudyCardEdits(card, patch) {
	const nextFront = patch.front.trim();
	const nextBack = patch.back.trim();
	const nextTopic = patch.topicTitle !== void 0 ? patch.topicTitle.trim() : void 0;
	return {
		...card,
		front: nextFront || card.front,
		back: nextBack || card.back,
		...nextTopic ? { topicTitle: nextTopic } : {}
	};
}
export { computeReviewArchiveCounts as n, filterReviewArchiveCards as r, applyStudyCardEdits as t };
