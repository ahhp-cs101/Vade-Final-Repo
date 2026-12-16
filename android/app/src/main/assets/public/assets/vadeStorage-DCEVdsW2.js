import { n as buildPageTextEntryId } from "./searchIndexEngine-Trvq3N8d.js";
import { c as findTopicForPage } from "./topicEngine-DOO-oYna.js";
import { c as parseMarkdownFrontmatter, p as stripObsidianComments, u as resolveWikilinkParts } from "./markdownEngine-2-irQ3tz.js";
import { I as collectReferencedNoteMediaIds, U as isSupportedNoteMediaFile, z as extractTargetPathAndPage } from "./nativeSafBridge-Bu-O9h3X.js";
// src/lib/clinicalNotebook.ts
var HIGHLIGHT_SEMANTIC_META = {
	amber: {
		color: "amber",
		label: "Core Clinical Concepts",
		shortLabel: "Core Concept",
		obsidianTag: "#core-concept",
		swatchHex: "#EBC454"
	},
	rose: {
		color: "rose",
		label: "Red Flags & Critical Doses",
		shortLabel: "Red Flag / Dose",
		obsidianTag: "#red-flag",
		swatchHex: "#E57A8D"
	},
	sage: {
		color: "sage",
		label: "Physiology & Mechanisms",
		shortLabel: "Physiology",
		obsidianTag: "#physiology",
		swatchHex: "#63B89A"
	},
	slate: {
		color: "slate",
		label: "Guidelines & Thresholds",
		shortLabel: "Guideline",
		obsidianTag: "#guideline",
		swatchHex: "#73A6D9"
	},
	violet: {
		color: "violet",
		label: "Pharmacology & Drugs",
		shortLabel: "Pharmacology",
		obsidianTag: "#pharmacology",
		swatchHex: "#A688E3"
	},
	peach: {
		color: "peach",
		label: "Bedside Pearls & Tips",
		shortLabel: "Bedside Pearl",
		obsidianTag: "#bedside-pearl",
		swatchHex: "#F09D67"
	}
};
var HIGHLIGHT_COLOR_LIST = [
	"amber",
	"rose",
	"sage",
	"slate",
	"violet",
	"peach"
];
function filterAndGroupNotebookEntries(params) {
	const { annotations, books, bookId = "all", color = "all", kind = "all", query = "", groupBy = "book" } = params;
	const bookMap = /* @__PURE__ */ new Map();
	for (const b of books) bookMap.set(b.id, b);
	const normalizedQuery = query.trim().toLowerCase();
	const entries = [];
	for (const ann of annotations) {
		if (ann.kind === "ink") continue;
		if (bookId !== "all" && ann.bookId !== bookId) continue;
		if (color !== "all" && ann.color !== color) continue;
		if (kind !== "all" && ann.kind !== kind) continue;
		const book = bookMap.get(ann.bookId);
		const bookTitle = book?.title ?? "Imported Textbook";
		const topic = book ? findTopicForPage(book.topics, ann.pageNumber) : null;
		const chapterTitle = topic?.title ?? `Page ${ann.pageNumber}`;
		const excerpt = (ann.selectedText ?? "").trim();
		const noteText = (ann.noteText ?? "").trim();
		if (normalizedQuery) {
			if (!`${bookTitle} ${chapterTitle} ${excerpt} ${noteText} ${HIGHLIGHT_SEMANTIC_META[ann.color].label}`.toLowerCase().includes(normalizedQuery)) continue;
		}
		entries.push({
			annotation: ann,
			bookId: ann.bookId,
			bookTitle,
			chapterTitle,
			topicId: topic?.id,
			pageNumber: ann.pageNumber,
			excerpt,
			noteText,
			colorMeta: HIGHLIGHT_SEMANTIC_META[ann.color] ?? HIGHLIGHT_SEMANTIC_META.amber
		});
	}
	entries.sort((a, b) => {
		if (a.bookTitle !== b.bookTitle) return a.bookTitle.localeCompare(b.bookTitle);
		if (a.pageNumber !== b.pageNumber) return a.pageNumber - b.pageNumber;
		return b.annotation.createdAt - a.annotation.createdAt;
	});
	const groupMap = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		let key;
		let title;
		let subtitle;
		if (groupBy === "color") {
			key = `color:${entry.colorMeta.color}`;
			title = entry.colorMeta.label;
			subtitle = entry.colorMeta.obsidianTag;
		} else if (groupBy === "chapter") {
			key = `chapter:${entry.bookId}:${entry.chapterTitle}`;
			title = entry.chapterTitle;
			subtitle = entry.bookTitle;
		} else {
			key = `book:${entry.bookId}`;
			title = entry.bookTitle;
		}
		const existing = groupMap.get(key);
		if (existing) {
			existing.entries.push(entry);
			existing.minPage = Math.min(existing.minPage ?? entry.pageNumber, entry.pageNumber);
			existing.maxPage = Math.max(existing.maxPage ?? entry.pageNumber, entry.pageNumber);
		} else groupMap.set(key, {
			id: key,
			title,
			subtitle,
			minPage: entry.pageNumber,
			maxPage: entry.pageNumber,
			entries: [entry]
		});
	}
	return {
		entries,
		groups: Array.from(groupMap.values())
	};
}
/**
* Aggregates filtered clinical notebook entries into per-textbook shelf summaries
* for low-fatigue shelf browsing before drilling into a single volume.
*/
function buildTextbookHighlightSummaries(entries, books) {
	const bookById = new Map(books.map((b) => [b.id, b]));
	const buckets = /* @__PURE__ */ new Map();
	for (const entry of entries) {
		let bucket = buckets.get(entry.bookId);
		if (!bucket) {
			const book = bookById.get(entry.bookId);
			bucket = {
				summary: {
					bookId: entry.bookId,
					bookTitle: book?.title ?? entry.bookTitle,
					totalCount: 0,
					highlightCount: 0,
					underlineCount: 0,
					stickyNoteCount: 0,
					withNoteCount: 0,
					topicCount: 0,
					colorCounts: {
						amber: 0,
						rose: 0,
						sage: 0,
						slate: 0,
						violet: 0,
						peach: 0
					},
					latestCreatedAt: 0,
					firstPageNumber: entry.pageNumber
				},
				topicKeys: /* @__PURE__ */ new Set()
			};
			buckets.set(entry.bookId, bucket);
		}
		const s = bucket.summary;
		s.totalCount += 1;
		if (entry.annotation.kind === "underline") s.underlineCount += 1;
		else if (entry.annotation.kind === "note") s.stickyNoteCount += 1;
		else s.highlightCount += 1;
		if (entry.noteText.length > 0) s.withNoteCount += 1;
		s.colorCounts[entry.colorMeta.color] = (s.colorCounts[entry.colorMeta.color] ?? 0) + 1;
		s.latestCreatedAt = Math.max(s.latestCreatedAt, entry.annotation.createdAt || 0);
		s.firstPageNumber = Math.min(s.firstPageNumber, entry.pageNumber);
		bucket.topicKeys.add(entry.topicId ?? entry.chapterTitle);
		s.topicCount = bucket.topicKeys.size;
	}
	return Array.from(buckets.values()).map((b) => b.summary).sort((a, b) => {
		if (b.latestCreatedAt !== a.latestCreatedAt) return b.latestCreatedAt - a.latestCreatedAt;
		return a.bookTitle.localeCompare(b.bookTitle);
	});
}
/**
* Smart default accordion expansion: auto-expand small topic sets (<= 3) or active searches;
* for larger volumes, open only the first topic so the chapter outline fits comfortably.
*/
function getDefaultExpandedTopicGroupIds(groups, searchActive) {
	if (groups.length === 0) return [];
	if (searchActive || groups.length <= 3) return groups.map((g) => g.id);
	return [groups[0].id];
}
/**
* Generates clean Obsidian / Logseq compatible Markdown with YAML frontmatter,
* semantic tags, blockquote excerpts, and page citations.
*/
function exportNotebookToMarkdown(groups, options) {
	const exportedDate = new Date(options?.exportedAtMs ?? Date.now()).toISOString().slice(0, 10);
	const totalCount = groups.reduce((sum, g) => sum + g.entries.length, 0);
	const lines = [
		"---",
		"source: Vade Clinical Reader",
		`exported: ${exportedDate}`,
		`highlights: ${totalCount}`,
		"tags:",
		"  - vade",
		"  - clinical-notes",
		"---",
		"",
		"# Vade Clinical Pearls & Highlight Notebook",
		""
	];
	if (options?.filterSummary) lines.push(`> Filter: ${options.filterSummary} · Exported ${exportedDate}`, "");
	if (totalCount === 0) {
		lines.push("_No highlights or notes match the current filter._", "");
		return lines.join("\n");
	}
	for (const group of groups) {
		lines.push(`## ${group.title}`);
		if (group.subtitle) lines.push(`_${group.subtitle}_`);
		lines.push("");
		for (const entry of group.entries) {
			const kindTag = entry.annotation.kind === "underline" ? "Underline" : entry.annotation.kind === "note" ? "Note" : "Highlight";
			const metaLine = `- **${entry.chapterTitle}** · \`p. ${entry.pageNumber}\` · ${kindTag} · ${entry.colorMeta.obsidianTag}`;
			lines.push(metaLine);
			if (entry.excerpt) lines.push(`  > ${entry.excerpt.replace(/\r?\n/g, "\n  > ")}`);
			if (entry.noteText) {
				if (entry.noteText.includes("\n")) {
					const indentedNote = entry.noteText.replace(/\r\n?/g, "\n").split("\n").map((line) => line.trim() ? `    ${line}` : "").join("\n");
					lines.push("  - **Clinical note:**", "", indentedNote);
				} else lines.push(`  - **Clinical note:** ${entry.noteText}`);
			}
			lines.push("");
		}
	}
	return lines.join("\n");
}
// src/lib/studyNotesVault.ts
var NOTEBOOK_COLOR_ORDER = [
	"amber",
	"sage",
	"slate",
	"rose",
	"violet",
	"peach"
];
var STUDY_NOTEBOOK_COLOR_META = {
	amber: {
		color: "amber",
		label: "Amber",
		swatchHex: HIGHLIGHT_SEMANTIC_META.amber.swatchHex
	},
	rose: {
		color: "rose",
		label: "Rose",
		swatchHex: HIGHLIGHT_SEMANTIC_META.rose.swatchHex
	},
	sage: {
		color: "sage",
		label: "Sage",
		swatchHex: HIGHLIGHT_SEMANTIC_META.sage.swatchHex
	},
	slate: {
		color: "slate",
		label: "Slate",
		swatchHex: HIGHLIGHT_SEMANTIC_META.slate.swatchHex
	},
	violet: {
		color: "violet",
		label: "Violet",
		swatchHex: HIGHLIGHT_SEMANTIC_META.violet.swatchHex
	},
	peach: {
		color: "peach",
		label: "Peach",
		swatchHex: HIGHLIGHT_SEMANTIC_META.peach.swatchHex
	}
};
function createVaultEntityId(prefix) {
	const rand = Math.random().toString(36).slice(2, 8);
	return `${prefix}_${Date.now()}_${rand}`;
}
function normalizeNoteTitleKey(title) {
	return title.trim().replace(/\s+/g, " ").toLowerCase();
}
/**
* Strips YAML frontmatter, Obsidian comments, fenced code blocks, and inline code spans
* before scanning for inline Obsidian `#tags` or `[[wikilinks]]`.
*/
function stripCodeFromMarkdown(raw) {
	const fm = parseMarkdownFrontmatter(raw);
	return stripObsidianComments(fm ? fm.body : raw).replace(/```[\s\S]*?```/g, " ").replace(/`[^`\n]+`/g, " ");
}
/**
* Extracts inline `#tags` from Markdown prose (case-insensitive deduped lowercase,
* preserving order, allowing hyphens/underscores/slashes like `#icu/rounds`).
*/
function extractInlineHashtags(markdown) {
	if (!markdown) return [];
	const withoutUrls = stripCodeFromMarkdown(markdown).replace(/https?:\/\/\S+/gi, " ");
	const seen = /* @__PURE__ */ new Set();
	const tags = [];
	const re = /(?:^|[\s(>])#([a-zA-Z][a-zA-Z0-9_/-]{0,48})/g;
	let match;
	while ((match = re.exec(withoutUrls)) !== null) {
		const tag = match[1].toLowerCase().replace(/\/+$/, "");
		if (!tag || seen.has(tag)) continue;
		seen.add(tag);
		tags.push(tag);
	}
	return tags;
}
/**
* Extracts Obsidian-style `[[Target]]`, `[[Target#Heading|Alias]]`, `[[Target#^block-id]]`,
* and `![[Embedded Note]]` wikilinks.
*/
function extractWikilinks(markdown) {
	if (!markdown) return [];
	const cleaned = stripCodeFromMarkdown(markdown);
	const results = [];
	const re = /(!?)\[\[([^[\]\n]+?)\]\]/g;
	let match;
	while ((match = re.exec(cleaned)) !== null) {
		const isEmbed = match[1] === "!";
		const inner = match[2].trim();
		if (!inner) continue;
		const pipeIdx = inner.indexOf("|");
		const rawTarget = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
		const label = pipeIdx >= 0 ? inner.slice(pipeIdx + 1).trim() || void 0 : void 0;
		if (!rawTarget) continue;
		const parts = resolveWikilinkParts(rawTarget);
		if (!parts.noteTarget) continue;
		if (isEmbed) {
			const { cleanTarget } = extractTargetPathAndPage(rawTarget);
			if (cleanTarget && isSupportedNoteMediaFile(cleanTarget)) continue;
		}
		results.push({
			raw: match[0],
			target: parts.noteTarget,
			noteTarget: parts.noteTarget,
			...parts.heading ? { heading: parts.heading } : {},
			...parts.blockId ? { blockId: parts.blockId } : {},
			...label ? { label } : {},
			...isEmbed ? { embed: true } : {}
		});
	}
	return results;
}
/**
* Merges explicitly pinned tags with YAML frontmatter tags and inline `#tags` extracted from note content.
*/
function mergeTagsWithInlineContent(explicitTags, content) {
	const yamlTags = parseMarkdownFrontmatter(content)?.tags ?? [];
	const inline = extractInlineHashtags(content);
	const merged = /* @__PURE__ */ new Set();
	const ordered = [];
	for (const raw of [
		...explicitTags,
		...yamlTags,
		...inline
	]) {
		const clean = raw.trim().replace(/^#+/, "").toLowerCase();
		if (!clean || merged.has(clean)) continue;
		merged.add(clean);
		ordered.push(clean);
	}
	return ordered;
}
/**
* Builds an incremental in-memory graph mapping normalized note titles -> resolved
* outgoing links and incoming backlinks with surrounding line context snippets.
*/
function resolveNoteLinkGraph(notes) {
	const byNormalizedTitle = /* @__PURE__ */ new Map();
	const sortedForTitleIndex = [...notes].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.updatedAt - a.updatedAt);
	for (const note of sortedForTitleIndex) {
		const key = normalizeNoteTitleKey(note.title);
		if (key && !byNormalizedTitle.has(key)) byNormalizedTitle.set(key, note);
	}
	const byNoteId = /* @__PURE__ */ new Map();
	for (const note of notes) byNoteId.set(note.id, {
		outgoing: [],
		backlinks: []
	});
	const backlinkBuckets = /* @__PURE__ */ new Map();
	for (const source of notes) {
		const links = extractWikilinks(source.content);
		const seenTargetsForOutgoing = /* @__PURE__ */ new Set();
		const sourceEntry = byNoteId.get(source.id);
		const lines = source.content.split(/\r?\n/);
		for (const occ of links) {
			const targetName = occ.noteTarget ?? occ.target;
			const normKey = normalizeNoteTitleKey(targetName);
			if (!normKey) continue;
			const targetNote = byNormalizedTitle.get(normKey) ?? null;
			if (!seenTargetsForOutgoing.has(normKey)) {
				seenTargetsForOutgoing.add(normKey);
				sourceEntry.outgoing.push({
					target: targetName,
					...occ.label ? { label: occ.label } : {},
					resolvedNote: targetNote && targetNote.id !== source.id ? targetNote : targetNote
				});
			}
			if (targetNote && targetNote.id !== source.id) {
				let perTarget = backlinkBuckets.get(targetNote.id);
				if (!perTarget) {
					perTarget = /* @__PURE__ */ new Map();
					backlinkBuckets.set(targetNote.id, perTarget);
				}
				let snippetSet = perTarget.get(source.id);
				if (!snippetSet) {
					snippetSet = /* @__PURE__ */ new Set();
					perTarget.set(source.id, snippetSet);
				}
				for (const line of lines) {
					const trimmed = line.trim();
					if (!trimmed) continue;
					if (trimmed.includes(occ.raw)) snippetSet.add(trimmed.length > 150 ? `${trimmed.slice(0, 147).trimEnd()}…` : trimmed);
				}
			}
		}
	}
	const noteById = new Map(notes.map((n) => [n.id, n]));
	for (const [targetId, sourceMap] of backlinkBuckets.entries()) {
		const entry = byNoteId.get(targetId);
		if (!entry) continue;
		const list = [];
		for (const [sourceId, snippets] of sourceMap.entries()) {
			const sourceNote = noteById.get(sourceId);
			if (!sourceNote) continue;
			list.push({
				sourceNote,
				snippets: Array.from(snippets).slice(0, 3)
			});
		}
		list.sort((a, b) => b.sourceNote.updatedAt - a.sourceNote.updatedAt);
		entry.backlinks = list;
	}
	return {
		byNoteId,
		byNormalizedTitle
	};
}
/**
* Returns a folder ID plus all nested child folder IDs (guards against cycles).
*/
function getDescendantFolderIds(rootFolderId, folders) {
	const result = /* @__PURE__ */ new Set([rootFolderId]);
	const childrenByParent = /* @__PURE__ */ new Map();
	for (const folder of folders) {
		if (!folder.parentId) continue;
		const list = childrenByParent.get(folder.parentId) ?? [];
		list.push(folder.id);
		childrenByParent.set(folder.parentId, list);
	}
	const queue = [rootFolderId];
	while (queue.length > 0) {
		const cur = queue.shift();
		for (const childId of childrenByParent.get(cur) ?? []) if (!result.has(childId)) {
			result.add(childId);
			queue.push(childId);
		}
	}
	return result;
}
/**
* Resolves a human-readable folder path string (e.g. "ICU / Ventilation / ARDS").
*/
function getFolderBreadcrumbPath(folderId, folders) {
	if (!folderId) return [];
	const byId = new Map(folders.map((f) => [f.id, f]));
	const parts = [];
	const visited = /* @__PURE__ */ new Set();
	let cur = byId.get(folderId);
	while (cur && !visited.has(cur.id)) {
		visited.add(cur.id);
		parts.unshift(cur.name);
		cur = cur.parentId ? byId.get(cur.parentId) : void 0;
	}
	return parts;
}
/**
* Builds a nested folder tree scoped either to a specific notebook or to all/unfiled folders.
*/
function buildFolderTree(params) {
	const scope = params.notebookScope ?? "all";
	const relevantFolders = params.folders.filter((folder) => {
		if (scope === "all" || scope === "daily") return true;
		if (scope === "unfiled") return !folder.notebookId;
		return folder.notebookId === scope;
	});
	const folderIdSet = new Set(relevantFolders.map((f) => f.id));
	const directCounts = /* @__PURE__ */ new Map();
	for (const note of params.notes) if (note.folderId && folderIdSet.has(note.folderId)) directCounts.set(note.folderId, (directCounts.get(note.folderId) ?? 0) + 1);
	const childrenMap = /* @__PURE__ */ new Map();
	for (const folder of relevantFolders) {
		const parentKey = folder.parentId && folderIdSet.has(folder.parentId) ? folder.parentId : null;
		const bucket = childrenMap.get(parentKey) ?? [];
		bucket.push(folder);
		childrenMap.set(parentKey, bucket);
	}
	const visited = /* @__PURE__ */ new Set();
	const buildNodes = (parentKey, depth) => {
		const rawList = (childrenMap.get(parentKey) ?? []).slice().sort((a, b) => a.name.localeCompare(b.name));
		const nodes = [];
		for (const folder of rawList) {
			if (visited.has(folder.id)) continue;
			visited.add(folder.id);
			const children = buildNodes(folder.id, depth + 1);
			const directNoteCount = directCounts.get(folder.id) ?? 0;
			const recursiveNoteCount = directNoteCount + children.reduce((sum, child) => sum + child.recursiveNoteCount, 0);
			nodes.push({
				folder,
				depth,
				directNoteCount,
				recursiveNoteCount,
				children
			});
		}
		return nodes;
	};
	return buildNodes(null, 0);
}
/**
* Collects all unique `#tags` across study notes with frequency counts, sorted by frequency desc.
*/
function collectStudyNoteTagStats(notes) {
	const counts = /* @__PURE__ */ new Map();
	for (const note of notes) {
		const combined = mergeTagsWithInlineContent(note.tags, note.content);
		for (const tag of combined) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}
	return Array.from(counts.entries()).map(([tag, count]) => ({
		tag,
		count
	})).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
/**
* Filters study notes by notebook scope, nested folder tree, `#tag`, and free-text query.
*/
function filterStudyNotes(params) {
	const notebookScope = params.notebookScope ?? "all";
	const folderId = params.folderId ?? "all";
	const includeSubfolders = params.includeSubfolders ?? true;
	const targetTag = params.tag ? params.tag.replace(/^#+/, "").toLowerCase() : null;
	const normalizedQuery = (params.query ?? "").trim().toLowerCase();
	const folderIdsFilter = includeSubfolders && folderId !== "all" ? getDescendantFolderIds(folderId, params.folders) : null;
	const notebookById = new Map(params.notebooks.map((nb) => [nb.id, nb]));
	return params.notes.filter((note) => {
		if (notebookScope === "daily") {
			if (!note.isDailyNote && !note.dailyDateIso) return false;
		} else if (notebookScope === "unfiled") {
			if (note.notebookId) return false;
		} else if (notebookScope !== "all") {
			if (note.notebookId !== notebookScope) return false;
		}
		if (!includeSubfolders) {
			if (folderId === "all") {
				if (note.folderId) return false;
			} else if (note.folderId !== folderId) return false;
		} else if (folderIdsFilter) {
			if (!note.folderId || !folderIdsFilter.has(note.folderId)) return false;
		}
		if (targetTag) {
			if (!mergeTagsWithInlineContent(note.tags, note.content).includes(targetTag)) return false;
		}
		if (normalizedQuery) {
			const nbName = note.notebookId ? notebookById.get(note.notebookId)?.name ?? "" : "";
			const folderPath = getFolderBreadcrumbPath(note.folderId, params.folders).join(" / ");
			const citationsText = note.bookCitations.map((c) => `${c.bookTitle} p.${c.pageNumber} ${c.topicTitle ?? ""} ${c.label ?? ""}`).join(" ");
			const tagsText = mergeTagsWithInlineContent(note.tags, note.content).map((t) => `#${t}`).join(" ");
			if (!`${note.title}\n${nbName}\n${folderPath}\n${tagsText}\n${citationsText}\n${note.content}`.toLowerCase().includes(normalizedQuery)) return false;
		}
		return true;
	}).slice().sort((a, b) => {
		const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
		if (pinDiff !== 0) return pinDiff;
		return b.updatedAt - a.updatedAt;
	});
}
function formatLocalDateIso(date = /* @__PURE__ */ new Date()) {
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
var DAILY_STUDY_NOTEBOOK_NAME = "Daily Study Logs";
function buildDailyStudyNoteTemplate(dateIso) {
	return [
		`## Key Findings`,
		`- `,
		``,
		`## Cases & Procedures`,
		`- `,
		``,
		`## Follow-Up Questions`,
		`- [ ] `,
		``,
		`#daily-log`
	].join("\n");
}
/**
* Finds today's Daily Study Log note (by `dailyDateIso`) or constructs a ready-to-persist
* Daily Study Log note alongside a default `Daily Study Logs` sage notebook if missing.
*/
function ensureDailyStudyLogNote(params) {
	const nowMs = params.nowMs ?? Date.now();
	const dateIso = params.dateIso ?? formatLocalDateIso(new Date(nowMs));
	const existing = params.notes.find((n) => n.dailyDateIso === dateIso || n.isDailyNote && normalizeNoteTitleKey(n.title) === dateIso);
	if (existing) return {
		note: existing,
		createdNote: false,
		createdNotebook: null
	};
	let dailyNotebook = params.notebooks.find((nb) => nb.name.trim().toLowerCase() === "Daily Study Logs".toLowerCase()) ?? null;
	let createdNotebook = null;
	if (!dailyNotebook) {
		dailyNotebook = {
			id: createVaultEntityId("nb"),
			name: DAILY_STUDY_NOTEBOOK_NAME,
			color: "sage",
			createdAt: nowMs,
			updatedAt: nowMs
		};
		createdNotebook = dailyNotebook;
	}
	const content = buildDailyStudyNoteTemplate(dateIso);
	return {
		note: {
			id: createVaultEntityId("note"),
			title: dateIso,
			content,
			notebookId: dailyNotebook.id,
			tags: ["daily-log"],
			bookCitations: [],
			isDailyNote: true,
			dailyDateIso: dateIso,
			pinned: false,
			createdAt: nowMs,
			updatedAt: nowMs
		},
		createdNote: true,
		createdNotebook
	};
}
/**
* Builds an inline clickable `vade-cite://` Markdown link for a textbook page citation.
*/
function buildInlineBookCitationMarkdown(citation) {
	const safeBookId = encodeURIComponent(citation.bookId);
	const safePage = Math.max(1, Math.floor(citation.pageNumber || 1));
	const topicSuffix = citation.topicId ? `?topic=${encodeURIComponent(citation.topicId)}` : "";
	const cleanTitle = (citation.bookTitle || "Textbook").replace(/[[\]]/g, "").trim();
	return `[${citation.label?.trim() || `${cleanTitle} · p. ${safePage}`}](vade-cite://${safeBookId}/${safePage}${topicSuffix})`;
}
/**
* Formats a textbook page citation line ready to insert into Markdown prose.
*/
function formatTextbookCitationMarkdown(citation) {
	return `> Source: ${buildInlineBookCitationMarkdown(citation)}${citation.topicTitle ? ` — ${citation.topicTitle}` : ""}`;
}
/**
* Formats a captured textbook excerpt or saved highlight + optional takeaway note
* alongside a clickable inline `vade-cite://` link.
*/
function formatHighlightSnippetForNote(params) {
	const citeLink = buildInlineBookCitationMarkdown(params);
	const topicSuffix = params.topicTitle ? ` · ${params.topicTitle}` : "";
	const cleanExcerpt = params.excerpt?.replace(/\r\n?/g, "\n").trim();
	const cleanNote = params.noteText?.replace(/\r\n?/g, "\n").trim();
	const lines = [];
	if (cleanExcerpt) {
		const quoted = cleanExcerpt.split("\n").map((line) => `> ${line}`).join("\n");
		lines.push(quoted);
	}
	if (cleanNote) lines.push(cleanExcerpt ? `> **Note:** ${cleanNote}` : `> ${cleanNote}`);
	lines.push(`— ${citeLink}${topicSuffix}`);
	return lines.join("\n");
}
/**
* Sanitizes a note title into a portable `.md` filename.
*/
function toSafeMarkdownFileName(title, fallback = "study-note") {
	return `${title.trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").slice(0, 80).trim() || fallback}.md`;
}
/**
* Exports a single `StudyNote` with Obsidian-compatible YAML frontmatter, textbook citations,
* and preserved `[[wikilinks]]` + `#tags`.
*/
function exportStudyNoteToMarkdown(note, context) {
	const notebook = note.notebookId ? context.notebooks.find((nb) => nb.id === note.notebookId) : void 0;
	const folderParts = getFolderBreadcrumbPath(note.folderId, context.folders);
	const allTags = mergeTagsWithInlineContent(note.tags, note.content);
	const frontmatter = [
		"---",
		`title: ${JSON.stringify(note.title || "Untitled Note")}`,
		...notebook ? [`notebook: ${JSON.stringify(notebook.name)}`] : [],
		...folderParts.length > 0 ? [`folder: ${JSON.stringify(folderParts.join("/"))}`] : [],
		...note.dailyDateIso ? [`date: ${note.dailyDateIso}`] : [],
		...allTags.length > 0 ? [`tags: [${allTags.map((t) => JSON.stringify(t)).join(", ")}]`] : [],
		`updated: ${new Date(note.updatedAt).toISOString()}`,
		"---",
		""
	];
	const bodyLines = [`# ${note.title || "Untitled Note"}`, ""];
	if (note.content.trim()) bodyLines.push(note.content.trimEnd(), "");
	if (note.bookCitations.length > 0) {
		bodyLines.push("## Textbook Citations");
		for (const cite of note.bookCitations) {
			const topicPart = cite.topicTitle ? ` — ${cite.topicTitle}` : "";
			bodyLines.push(`- **${cite.bookTitle}** (p. ${cite.pageNumber}${topicPart})`);
		}
		bodyLines.push("");
	}
	return [...frontmatter, ...bodyLines].join("\n").trimEnd() + "\n";
}
/**
* Exports a filtered collection or entire personal study vault to a combined Obsidian Markdown file.
*/
function exportStudyNotesCollectionToMarkdown(notes, context) {
	const nowIso = (/* @__PURE__ */ new Date()).toISOString();
	const header = [
		"---",
		`title: ${JSON.stringify(context.scopeLabel ? `Vade Study Vault — ${context.scopeLabel}` : "Vade Study Vault")}`,
		`exported_at: ${nowIso}`,
		`note_count: ${notes.length}`,
		"---",
		"",
		`# Vade Personal Study Notes${context.scopeLabel ? ` · ${context.scopeLabel}` : ""}`,
		""
	];
	const sections = notes.map((note) => {
		const nb = note.notebookId ? context.notebooks.find((item) => item.id === note.notebookId) : void 0;
		const folderPath = getFolderBreadcrumbPath(note.folderId, context.folders).join(" / ");
		const tags = mergeTagsWithInlineContent(note.tags, note.content);
		const metaParts = [];
		if (nb) metaParts.push(`Notebook: ${nb.name}`);
		if (folderPath) metaParts.push(`Folder: ${folderPath}`);
		metaParts.push(`Updated: ${new Date(note.updatedAt).toISOString().slice(0, 10)}`);
		const block = [
			`## ${note.title || "Untitled Note"}`,
			`_${metaParts.join(" · ")}_`,
			"",
			...note.content.trim() ? [note.content.trimEnd(), ""] : []
		];
		if (note.bookCitations.length > 0) {
			block.push("**Textbook Citations:**");
			for (const cite of note.bookCitations) {
				const topicPart = cite.topicTitle ? ` — ${cite.topicTitle}` : "";
				block.push(`- ${cite.bookTitle} (p. ${cite.pageNumber}${topicPart})`);
			}
			block.push("");
		}
		if (tags.length > 0) block.push(tags.map((t) => `#${t}`).join(" "), "");
		block.push("---", "");
		return block.join("\n");
	});
	return [...header, ...sections].join("\n").trimEnd() + "\n";
}
// src/lib/vaultSearchIndex.ts
/**
* Reserved synthetic container ID used to index Study Notes & Obsidian Vaults
* inside the same BM25 inverted index and native Android SQLite FTS5 tables
* as textbooks, while remaining isolated from textbook page counts and exports.
*/
var STUDY_VAULT_BOOK_ID = "__study_vault__";
var STUDY_VAULT_BOOK_TITLE = "Study Notes & Vault";
var STUDY_VAULT_SLOTS_META_ID = "study_vault_slots";
function createEmptyStudyVaultSlotMap(nowMs = Date.now()) {
	return {
		id: STUDY_VAULT_SLOTS_META_ID,
		nextSlotPage: 1,
		slotsByNoteId: {},
		noteIdBySlotPage: {},
		updatedAt: nowMs
	};
}
/**
* Fast deterministic non-cryptographic hash (two 32-bit FNV-1a lanes) so incremental
* vault indexing only re-tokenizes notes whose title, content, tags, folder, or citations changed.
*/
function hashVaultIndexString(input) {
	let h1 = 0x811c9dc5;
	let h2 = 16777619;
	for (let i = 0; i < input.length; i++) {
		const ch = input.charCodeAt(i);
		h1 ^= ch;
		h1 = Math.imul(h1, 16777619) >>> 0;
		h2 ^= ch + (i & 255);
		h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
	}
	return `${input.length}:${h1.toString(36)}-${h2.toString(36)}`;
}
/**
* Strips common Markdown/Obsidian formatting syntax while keeping clinical terms,
* callout titles, wikilink targets, inline `#tags`, formulas, and table values searchable.
*/
function stripMarkdownForIndex(rawMarkdown) {
	if (!rawMarkdown) return "";
	let text = rawMarkdown.replace(/\r\n?/g, "\n");
	text = text.replace(/^---\n([\s\S]*?)\n---\n?/, "$1\n");
	text = text.replace(/!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, target, alias) => {
		if (alias && alias.trim()) return alias.trim();
		return target.trim().replace(/\.[^.]{2,5}$/, "").replace(/[-_]+/g, " ");
	});
	text = text.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$1 $2");
	text = text.replace(/\[\[([^\]]+)\]\]/g, "$1");
	text = text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
	text = text.replace(/\s+\^[a-zA-Z0-9_-]+\s*$/gm, "");
	text = text.replace(/^\s*>\s*\[!\s*([a-zA-Z0-9_-]+)\s*\][+-]?\s*/gm, "$1 ");
	text = text.replace(/^\s*>\s?/gm, "").replace(/^\s*[-*+]\s+\[[ xX/\-><!?*]\]\s*/gm, "").replace(/^\s*#{1,6}\s+/gm, "").replace(/```[a-zA-Z0-9_-]*\n?/g, "\n").replace(/~~~/g, "\n").replace(/==([^=\n]+)==/g, "$1").replace(/\*\*([^*\n]+)\*\*/g, "$1").replace(/__([^_\n]+)__/g, "$1").replace(/~~([^~\n]+)~~/g, "$1").replace(/`([^`\n]+)`/g, "$1").replace(/\|/g, " ").replace(/^\s*:?-{3,}:?\s*$/gm, " ").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
	return text;
}
/**
* Formats a StudyNote into a structured document string for BM25/FTS5 indexing.
* Places Title, `#tags`, notebook/folder breadcrumb, and cited textbook names on the
* opening lines so `tokenizePageForInvertedIndex` grants them the heading boost (1.25x).
*/
function formatStudyNoteForSearchIndex(note, notebookName, folderPath) {
	const title = (note.title || "Untitled Note").trim();
	const tags = mergeTagsWithInlineContent(note.tags, note.content);
	const metaParts = [];
	if (notebookName?.trim()) metaParts.push(notebookName.trim());
	if (folderPath?.trim()) metaParts.push(folderPath.trim());
	if (note.isDailyNote && note.dailyDateIso) metaParts.push(`Daily ${note.dailyDateIso}`);
	const citations = note.bookCitations.map((c) => [
		c.bookTitle,
		c.topicTitle,
		c.label
	].filter(Boolean).join(" ")).filter(Boolean);
	const headerLines = [
		title,
		tags.length > 0 ? tags.map((t) => `#${t}`).join(" ") : "",
		metaParts.length > 0 ? metaParts.join(" / ") : "",
		citations.length > 0 ? citations.join(" · ") : ""
	].filter(Boolean);
	const cleanBody = stripMarkdownForIndex(note.content);
	if (!cleanBody) return headerLines.join("\n");
	return `${headerLines.join("\n")}\n\n${cleanBody}`;
}
/**
* Builds an incremental sync plan between the current `StudyNote[]` workspace state
* and the persisted `StudyVaultSlotMap`. Preserves stable `slotPage` integers (`1..999_999`)
* so `scorePostingsBM25` stays well below its 1,000,000 page stride per book.
*/
function buildStudyVaultIndexPlan(notes, notebooks, folders, existingMap, nowMs = Date.now(), options) {
	const forceRebuild = Boolean(options?.forceRebuild);
	const baseMap = forceRebuild || !existingMap ? createEmptyStudyVaultSlotMap(nowMs) : existingMap;
	const notebookById = new Map(notebooks.map((nb) => [nb.id, nb.name]));
	const prevSlots = baseMap.slotsByNoteId;
	const nextSlots = {};
	const nextNoteIdBySlot = {};
	const changedEntries = [];
	const activeIds = /* @__PURE__ */ new Set();
	let nextSlotPage = Math.max(1, baseMap.nextSlotPage || 1);
	if (nextSlotPage >= 99e4) nextSlotPage = 1;
	const usedSlots = /* @__PURE__ */ new Set();
	for (const note of notes) {
		activeIds.add(note.id);
		const existing = prevSlots[note.id];
		if (existing && existing.slotPage >= 1 && existing.slotPage < 999999 && !usedSlots.has(existing.slotPage)) usedSlots.add(existing.slotPage);
	}
	const allocateSlot = () => {
		while (usedSlots.has(nextSlotPage) && nextSlotPage < 999999) nextSlotPage++;
		const chosen = nextSlotPage;
		usedSlots.add(chosen);
		nextSlotPage++;
		return chosen;
	};
	for (const note of notes) {
		const formattedText = formatStudyNoteForSearchIndex(note, note.notebookId ? notebookById.get(note.notebookId) : void 0, note.folderId ? getFolderBreadcrumbPath(note.folderId, folders).join(" / ") : void 0);
		const fingerprint = hashVaultIndexString(formattedText);
		const existing = prevSlots[note.id];
		const slotPage = existing && existing.slotPage >= 1 && existing.slotPage < 999999 ? existing.slotPage : allocateSlot();
		const changed = forceRebuild || !existing || existing.fingerprint !== fingerprint;
		if (changed) changedEntries.push({
			id: buildPageTextEntryId(STUDY_VAULT_BOOK_ID, slotPage),
			bookId: STUDY_VAULT_BOOK_ID,
			pageNumber: slotPage,
			text: formattedText,
			updatedAt: nowMs,
			indexVersion: 2
		});
		nextSlots[note.id] = {
			noteId: note.id,
			slotPage,
			fingerprint,
			updatedAt: changed ? nowMs : existing.updatedAt
		};
		nextNoteIdBySlot[slotPage] = note.id;
	}
	const deletedSlotPages = [];
	if (existingMap && !forceRebuild) {
		for (const [oldNoteId, rec] of Object.entries(existingMap.slotsByNoteId)) if (!activeIds.has(oldNoteId)) deletedSlotPages.push(rec.slotPage);
	}
	const needsFullRebuild = forceRebuild || deletedSlotPages.length > 0;
	return {
		changedEntries,
		deletedSlotPages,
		nextMap: {
			id: STUDY_VAULT_SLOTS_META_ID,
			nextSlotPage,
			slotsByNoteId: nextSlots,
			noteIdBySlotPage: nextNoteIdBySlot,
			updatedAt: nowMs
		},
		activeNoteCount: notes.length,
		changedCount: changedEntries.length,
		removedCount: deletedSlotPages.length,
		needsFullRebuild
	};
}
/**
* Extracts explicit `#tag` filters from a Global Search query while returning the
* remaining free-text portion (e.g. `"#pharma airway edema"` -> `{ tags: ['pharma'], textQuery: 'airway edema' }`).
*/
function extractTagFilterFromQuery(rawQuery) {
	const tags = [];
	const textParts = [];
	const tokens = rawQuery.trim().split(/\s+/).filter(Boolean);
	for (const token of tokens) {
		const m = token.match(/^#([a-zA-Z0-9_/-]{1,48})$/);
		if (m) {
			const normalized = m[1].toLowerCase();
			if (!tags.includes(normalized)) tags.push(normalized);
		} else textParts.push(token);
	}
	return {
		tags,
		textQuery: textParts.join(" ")
	};
}
// src/lib/storageHygiene.ts
/**
* Computes exactly what deleting a textbook will affect so the user can make an
* informed choice between keeping linked flashcards/diagrams or removing them too.
*/
function computeBookDeleteImpact(book, allAnnotations, allCards) {
	const annotationCount = allAnnotations.filter((a) => a.bookId === book.id).length;
	const bookmarkCount = book.bookmarks?.length ?? 0;
	const linkedCards = allCards.filter((c) => c.bookId === book.id);
	const otherCards = allCards.filter((c) => c.bookId !== book.id);
	const otherImageIds = new Set(otherCards.map((c) => c.imageBlobId).filter((id) => Boolean(id)));
	const exclusiveSet = /* @__PURE__ */ new Set();
	const sharedSet = /* @__PURE__ */ new Set();
	for (const card of linkedCards) {
		if (!card.imageBlobId) continue;
		if (otherImageIds.has(card.imageBlobId)) sharedSet.add(card.imageBlobId);
		else exclusiveSet.add(card.imageBlobId);
	}
	return {
		bookId: book.id,
		bookTitle: book.title,
		annotationCount,
		bookmarkCount,
		linkedCardCount: linkedCards.length,
		exclusiveImageBlobIds: Array.from(exclusiveSet),
		sharedImageBlobCount: sharedSet.size
	};
}
/**
* Identifies diagram image blobs stored in IndexedDB `card_images` that are no longer
* referenced by any StudyCard (orphans left behind by interrupted operations or legacy deletes).
*/
function findOrphanedCardImageIds(storedImageIds, cards) {
	const referenced = new Set(cards.map((c) => c.imageBlobId).filter((id) => Boolean(id)));
	return storedImageIds.filter((id) => !referenced.has(id));
}
/**
* Computes which books lack a local PDF file (neither an IndexedDB blob nor a valid Android SAF URI).
*/
function findMissingPdfBookIds(books, existingBlobBookIds, accessibleSafUris) {
	const missing = [];
	for (const book of books) {
		const hasBlob = existingBlobBookIds.has(book.id);
		const hasValidSaf = Boolean(book.nativeSafUri && (accessibleSafUris ? accessibleSafUris.has(book.nativeSafUri) : true));
		if (!hasBlob && !hasValidSaf) missing.push(book.id);
	}
	return missing;
}
/**
* Pure aggregation for the Storage Health & Hygiene diagnostics panel.
*/
function buildStorageHealthSummary(params) {
	const missingPdfBookIds = findMissingPdfBookIds(params.books, params.existingBlobBookIds, params.accessibleSafUris);
	const orphanedIds = findOrphanedCardImageIds(params.storedCardImages.map((img) => img.id), params.cards);
	const orphanSet = new Set(orphanedIds);
	const orphanedCardImageBytes = params.storedCardImages.filter((img) => orphanSet.has(img.id)).reduce((sum, img) => sum + img.sizeBytes, 0);
	const unsavedByBookMap = /* @__PURE__ */ new Map();
	for (const ann of params.annotations) if (ann.source === "vade" && !ann.syncedToPdf) unsavedByBookMap.set(ann.bookId, (unsavedByBookMap.get(ann.bookId) ?? 0) + 1);
	const bookTitleById = new Map(params.books.map((b) => [b.id, b.title]));
	const unsavedByBook = Array.from(unsavedByBookMap.entries()).map(([bookId, count]) => ({
		bookId,
		bookTitle: bookTitleById.get(bookId) ?? "Removed textbook",
		count
	})).sort((a, b) => b.count - a.count);
	const totalUnsavedAnnotations = unsavedByBook.reduce((sum, item) => sum + item.count, 0);
	const totalLibraryPages = params.books.reduce((sum, b) => sum + Math.max(0, b.totalPages), 0);
	const totalIndexedPages = params.books.reduce((sum, b) => sum + Math.min(b.totalPages, params.indexedPageCountsByBook[b.id] ?? 0), 0);
	const indexedPercent = totalLibraryPages > 0 ? Math.min(100, Math.round(totalIndexedPages / totalLibraryPages * 100)) : 0;
	const indexStatsByBook = {};
	let totalIndexBytes = 0;
	let legacyIndexedBooksCount = 0;
	const hasDeepIndexStats = params.indexStatsByBook !== void 0;
	for (const book of params.books) {
		const raw = params.indexStatsByBook?.[book.id];
		const total = raw?.total ?? params.indexedPageCountsByBook[book.id] ?? 0;
		const v2 = hasDeepIndexStats ? raw?.v2 ?? 0 : total;
		const legacy = hasDeepIndexStats ? raw?.legacy ?? Math.max(0, total - v2) : 0;
		const bytes = raw?.bytes ?? 0;
		indexStatsByBook[book.id] = {
			total,
			v2,
			legacy,
			bytes
		};
		totalIndexBytes += bytes;
		if (legacy > 0) legacyIndexedBooksCount++;
	}
	const usagePercent = typeof params.usageBytes === "number" && typeof params.quotaBytes === "number" && params.quotaBytes > 0 ? Math.min(100, Math.round(params.usageBytes / params.quotaBytes * 1e3) / 10) : void 0;
	const vaultIndexedNotesCount = params.indexStatsByBook?.["__study_vault__"]?.total ?? params.indexedPageCountsByBook["__study_vault__"] ?? 0;
	const vaultIndexBytes = params.indexStatsByBook?.["__study_vault__"]?.bytes ?? 0;
	return {
		persisted: params.persisted,
		usageBytes: params.usageBytes,
		quotaBytes: params.quotaBytes,
		usagePercent,
		totalBooks: params.books.length,
		totalPdfBlobs: params.existingBlobBookIds.size,
		missingPdfBookIds,
		totalAnnotations: params.annotations.length,
		totalUnsavedAnnotations,
		unsavedByBook,
		totalCards: params.cards.length,
		totalCardImageBlobs: params.storedCardImages.length,
		orphanedCardImageIds: orphanedIds,
		orphanedCardImageBytes,
		totalIndexedPages,
		totalLibraryPages,
		indexedPercent,
		indexStatsByBook,
		totalIndexBytes,
		legacyIndexedBooksCount,
		vaultIndexedNotesCount,
		vaultIndexBytes,
		hasDeepStats: params.hasDeepStats ?? hasDeepIndexStats
	};
}
// src/lib/vadeStorage.ts
var VADE_DB_NAME = "vade_offline_library_v1";
var DB_NAME = VADE_DB_NAME;
var DB_VERSION = 6;
var STORE_BLOBS = "pdf_blobs";
var STORE_BOOKS = "books";
var STORE_ANNOTATIONS = "annotations";
var STORE_CARDS = "cards";
var STORE_LOGS = "logs";
var STORE_CARD_IMAGES = "card_images";
var STORE_PAGE_TEXT = "page_text_index";
var STORE_INVERTED_POSTINGS = "inverted_postings";
var STORE_INDEX_META = "index_meta";
var STORE_CONCEPT_FACTS = "concept_facts";
var STORE_STUDY_NOTEBOOKS = "study_notebooks";
var STORE_STUDY_NOTE_FOLDERS = "study_note_folders";
var STORE_STUDY_NOTES = "study_notes";
var STORE_NOTE_MEDIA = "note_media";
var STORE_NOTE_MEDIA_META = "note_media_meta";
var dbPromise = null;
function openDb() {
	if (dbPromise) return dbPromise;
	dbPromise = new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE_BLOBS)) db.createObjectStore(STORE_BLOBS);
			if (!db.objectStoreNames.contains(STORE_BOOKS)) db.createObjectStore(STORE_BOOKS, { keyPath: "id" });
			if (!db.objectStoreNames.contains(STORE_ANNOTATIONS)) db.createObjectStore(STORE_ANNOTATIONS, { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
			if (!db.objectStoreNames.contains(STORE_CARDS)) db.createObjectStore(STORE_CARDS, { keyPath: "id" });
			if (!db.objectStoreNames.contains(STORE_LOGS)) db.createObjectStore(STORE_LOGS, { keyPath: "id" });
			if (!db.objectStoreNames.contains(STORE_CARD_IMAGES)) db.createObjectStore(STORE_CARD_IMAGES);
			if (!db.objectStoreNames.contains("page_text_index")) db.createObjectStore(STORE_PAGE_TEXT, { keyPath: "id" }).createIndex("by_book", "bookId", { unique: false });
			if (!db.objectStoreNames.contains("inverted_postings")) db.createObjectStore(STORE_INVERTED_POSTINGS, { keyPath: "token" });
			if (!db.objectStoreNames.contains("index_meta")) db.createObjectStore(STORE_INDEX_META, { keyPath: "id" });
			if (!db.objectStoreNames.contains("concept_facts")) {
				const factStore = db.createObjectStore(STORE_CONCEPT_FACTS, { keyPath: "id" });
				factStore.createIndex("by_book", "bookId", { unique: false });
				factStore.createIndex("by_concept", "conceptIds", {
					unique: false,
					multiEntry: true
				});
			}
			if (!db.objectStoreNames.contains(STORE_STUDY_NOTEBOOKS)) db.createObjectStore(STORE_STUDY_NOTEBOOKS, { keyPath: "id" });
			if (!db.objectStoreNames.contains(STORE_STUDY_NOTE_FOLDERS)) db.createObjectStore(STORE_STUDY_NOTE_FOLDERS, { keyPath: "id" }).createIndex("by_notebook", "notebookId", { unique: false });
			if (!db.objectStoreNames.contains(STORE_STUDY_NOTES)) {
				const noteStore = db.createObjectStore(STORE_STUDY_NOTES, { keyPath: "id" });
				noteStore.createIndex("by_notebook", "notebookId", { unique: false });
				noteStore.createIndex("by_folder", "folderId", { unique: false });
				noteStore.createIndex("by_daily_date", "dailyDateIso", { unique: false });
			}
			if (!db.objectStoreNames.contains(STORE_NOTE_MEDIA)) db.createObjectStore(STORE_NOTE_MEDIA);
			if (!db.objectStoreNames.contains(STORE_NOTE_MEDIA_META)) db.createObjectStore(STORE_NOTE_MEDIA_META, { keyPath: "id" }).createIndex("by_fileName", "fileName", { unique: false });
		};
		req.onsuccess = () => {
			const db = req.result;
			db.onversionchange = () => {
				db.close();
				dbPromise = null;
			};
			db.onclose = () => {
				dbPromise = null;
			};
			resolve(db);
		};
		req.onerror = () => {
			dbPromise = null;
			reject(req.error ?? /* @__PURE__ */ new Error("Failed to open offline IndexedDB database."));
		};
		req.onblocked = () => {
			dbPromise = null;
			reject(/* @__PURE__ */ new Error("Offline database upgrade is blocked by another open tab."));
		};
	});
	return dbPromise;
}
function txPromise(storeName, mode, fn) {
	return openDb().then((db) => new Promise((resolve, reject) => {
		let settled = false;
		let hasResult = false;
		let result;
		const fail = (err) => {
			if (settled) return;
			settled = true;
			reject(err ?? /* @__PURE__ */ new Error(`IndexedDB transaction failed on ${storeName}`));
		};
		const tx = db.transaction(storeName, mode);
		const req = fn(tx.objectStore(storeName));
		req.onsuccess = () => {
			hasResult = true;
			result = req.result;
			if (mode === "readonly" && !settled) {
				settled = true;
				resolve(result);
			}
		};
		req.onerror = () => fail(req.error);
		tx.oncomplete = () => {
			if (!settled) {
				settled = true;
				resolve(hasResult ? result : void 0);
			}
		};
		tx.onerror = () => fail(tx.error);
		tx.onabort = () => fail(tx.error ?? /* @__PURE__ */ new Error(`IndexedDB transaction aborted on ${storeName}`));
	}));
}
/**
* Requests persistent browser storage quota so Android Chrome / OnePlus
* does not evict large imported medical textbooks under storage pressure.
*/
async function requestPersistentStorage() {
	try {
		let persisted = false;
		if (navigator.storage?.persisted) {
			persisted = await navigator.storage.persisted();
			if (!persisted && navigator.storage.persist) persisted = await navigator.storage.persist();
		}
		const estimate = navigator.storage?.estimate ? await navigator.storage.estimate() : void 0;
		return {
			persisted,
			usageBytes: estimate?.usage,
			quotaBytes: estimate?.quota
		};
	} catch {
		return { persisted: false };
	}
}
async function savePdfBlob(bookId, blob) {
	await txPromise(STORE_BLOBS, "readwrite", (store) => store.put(blob, bookId));
}
async function getPdfBlob(bookId) {
	return txPromise(STORE_BLOBS, "readonly", (store) => store.get(bookId));
}
async function deletePdfBlob(bookId) {
	await txPromise(STORE_BLOBS, "readwrite", (store) => store.delete(bookId));
}
async function getExistingPdfBlobBookIds() {
	const keys = await txPromise(STORE_BLOBS, "readonly", (store) => store.getAllKeys());
	const out = /* @__PURE__ */ new Set();
	for (const key of keys) if (typeof key === "string") out.add(key);
	return out;
}
async function getAllBooks() {
	return (await txPromise(STORE_BOOKS, "readonly", (store) => store.getAll())).sort((a, b) => b.addedAt - a.addedAt);
}
async function saveBookMeta(book) {
	pendingBookMetaWrites.delete(book.id);
	const timer = pendingBookMetaTimers.get(book.id);
	if (timer !== void 0) {
		clearTimeout(timer);
		pendingBookMetaTimers.delete(book.id);
	}
	await txPromise(STORE_BOOKS, "readwrite", (store) => store.put(book));
}
var pendingBookMetaWrites = /* @__PURE__ */ new Map();
var pendingBookMetaTimers = /* @__PURE__ */ new Map();
/**
* Coalesces rapid `TextbookMeta` writes (e.g. visited-page turns while skimming)
* into a single IndexedDB transaction per `book.id`.
*/
function scheduleCoalescedBookSave(book, delayMs = 600) {
	pendingBookMetaWrites.set(book.id, book);
	const existingTimer = pendingBookMetaTimers.get(book.id);
	if (existingTimer !== void 0) clearTimeout(existingTimer);
	const timer = setTimeout(() => {
		pendingBookMetaTimers.delete(book.id);
		const latest = pendingBookMetaWrites.get(book.id);
		if (!latest) return;
		pendingBookMetaWrites.delete(book.id);
		txPromise(STORE_BOOKS, "readwrite", (store) => store.put(latest)).catch(() => {});
	}, Math.max(0, delayMs));
	pendingBookMetaTimers.set(book.id, timer);
}
function cancelCoalescedBookSave(bookId) {
	pendingBookMetaWrites.delete(bookId);
	const timer = pendingBookMetaTimers.get(bookId);
	if (timer !== void 0) {
		clearTimeout(timer);
		pendingBookMetaTimers.delete(bookId);
	}
}
async function flushCoalescedBookSaves(bookId) {
	const entries = [];
	if (bookId) {
		const timer = pendingBookMetaTimers.get(bookId);
		if (timer !== void 0) {
			clearTimeout(timer);
			pendingBookMetaTimers.delete(bookId);
		}
		const pending = pendingBookMetaWrites.get(bookId);
		if (pending) {
			pendingBookMetaWrites.delete(bookId);
			entries.push(pending);
		}
	} else {
		for (const timer of pendingBookMetaTimers.values()) clearTimeout(timer);
		pendingBookMetaTimers.clear();
		for (const pending of pendingBookMetaWrites.values()) entries.push(pending);
		pendingBookMetaWrites.clear();
	}
	if (entries.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_BOOKS, "readwrite");
		const store = tx.objectStore(STORE_BOOKS);
		for (const book of entries) store.put(book);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Coalesced book save flush aborted"));
	});
}
async function deleteBookWithOptions(bookId, options) {
	cancelCoalescedBookSave(bookId);
	const db = await openDb();
	const deletedCardIds = [];
	const deletedImageIds = [];
	await new Promise((resolve, reject) => {
		const stores = options.deleteLinkedCards ? [
			STORE_BOOKS,
			STORE_BLOBS,
			STORE_ANNOTATIONS,
			STORE_PAGE_TEXT,
			STORE_CONCEPT_FACTS,
			STORE_CARDS,
			STORE_CARD_IMAGES
		] : [
			STORE_BOOKS,
			STORE_BLOBS,
			STORE_ANNOTATIONS,
			STORE_PAGE_TEXT,
			STORE_CONCEPT_FACTS
		];
		const tx = db.transaction(stores, "readwrite");
		tx.objectStore(STORE_BOOKS).delete(bookId);
		tx.objectStore(STORE_BLOBS).delete(bookId);
		const annCursorReq = tx.objectStore(STORE_ANNOTATIONS).index("by_book").openCursor(IDBKeyRange.only(bookId));
		annCursorReq.onsuccess = () => {
			const cursor = annCursorReq.result;
			if (cursor) {
				cursor.delete();
				cursor.continue();
			}
		};
		const pageCursorReq = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openCursor(IDBKeyRange.only(bookId));
		pageCursorReq.onsuccess = () => {
			const cursor = pageCursorReq.result;
			if (cursor) {
				cursor.delete();
				cursor.continue();
			}
		};
		if (db.objectStoreNames.contains("concept_facts")) {
			const factCursorReq = tx.objectStore(STORE_CONCEPT_FACTS).index("by_book").openCursor(IDBKeyRange.only(bookId));
			factCursorReq.onsuccess = () => {
				const cursor = factCursorReq.result;
				if (cursor) {
					cursor.delete();
					cursor.continue();
				}
			};
		}
		if (options.deleteLinkedCards) {
			const cardStore = tx.objectStore(STORE_CARDS);
			const imgStore = tx.objectStore(STORE_CARD_IMAGES);
			const getAllReq = cardStore.getAll();
			getAllReq.onsuccess = () => {
				const allCards = getAllReq.result ?? [];
				const remainingCards = allCards.filter((c) => c.bookId !== bookId);
				const stillReferencedImages = new Set(remainingCards.map((c) => c.imageBlobId).filter((id) => Boolean(id)));
				const candidateImageIds = /* @__PURE__ */ new Set();
				for (const card of allCards) {
					if (card.bookId !== bookId) continue;
					cardStore.delete(card.id);
					deletedCardIds.push(card.id);
					if (card.imageBlobId && !stillReferencedImages.has(card.imageBlobId)) candidateImageIds.add(card.imageBlobId);
				}
				for (const imgId of candidateImageIds) {
					imgStore.delete(imgId);
					deletedImageIds.push(imgId);
				}
			};
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Book deletion transaction aborted"));
	});
	return {
		deletedCardIds,
		deletedImageIds
	};
}
async function getAnnotationsForBook(bookId) {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_ANNOTATIONS, "readonly");
		const req = tx.objectStore(STORE_ANNOTATIONS).index("by_book").getAll(IDBKeyRange.only(bookId));
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Annotation read aborted"));
	});
}
async function saveAnnotation(annotation) {
	await txPromise(STORE_ANNOTATIONS, "readwrite", (store) => store.put(annotation));
}
async function saveAnnotationsBatch(annotations) {
	if (annotations.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_ANNOTATIONS, "readwrite");
		const store = tx.objectStore(STORE_ANNOTATIONS);
		for (const ann of annotations) store.put(ann);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Annotation batch save aborted"));
	});
}
async function deleteAnnotation(id) {
	await txPromise(STORE_ANNOTATIONS, "readwrite", (store) => store.delete(id));
}
async function saveCardImageBlob(imageBlobId, blob) {
	await txPromise(STORE_CARD_IMAGES, "readwrite", (store) => store.put(blob, imageBlobId));
}
async function getCardImageBlob(imageBlobId) {
	return txPromise(STORE_CARD_IMAGES, "readonly", (store) => store.get(imageBlobId));
}
async function getAllCardImageBlobs() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const out = {};
		const tx = db.transaction(STORE_CARD_IMAGES, "readonly");
		const req = tx.objectStore(STORE_CARD_IMAGES).openCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				if (typeof cursor.key === "string" && cursor.value instanceof Blob) out[cursor.key] = cursor.value;
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(out);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Card image cursor aborted"));
	});
}
/**
* Key-only scan of `card_images` so routine startup/lifecycle diagnostics can count
* diagram blobs and detect orphans without deserializing multi-megabyte WebP blobs.
*/
async function getAllCardImageKeys() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const keys = [];
		const tx = db.transaction(STORE_CARD_IMAGES, "readonly");
		const req = tx.objectStore(STORE_CARD_IMAGES).openKeyCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				keys.push(String(cursor.key));
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(keys);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Card image key scan aborted"));
	});
}
async function getAllCards() {
	return (await txPromise(STORE_CARDS, "readonly", (store) => store.getAll())).sort((a, b) => a.dueAt - b.dueAt);
}
async function saveCard(card) {
	await txPromise(STORE_CARDS, "readwrite", (store) => store.put(card));
}
async function saveCardsBatch(cards) {
	if (cards.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_CARDS, "readwrite");
		const store = tx.objectStore(STORE_CARDS);
		for (const card of cards) store.put(card);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Card batch save aborted"));
	});
}
/**
* Deletes a StudyCard and removes its orphaned WebP diagram Blob from `card_images`
* only if no other card shares the same `imageBlobId` (safe for multi-card image occlusion).
*/
async function deleteCard(id) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction([STORE_CARDS, STORE_CARD_IMAGES], "readwrite");
		const cardStore = tx.objectStore(STORE_CARDS);
		const imgStore = tx.objectStore(STORE_CARD_IMAGES);
		const getAllReq = cardStore.getAll();
		getAllReq.onsuccess = () => {
			const allCards = getAllReq.result ?? [];
			const target = allCards.find((c) => c.id === id);
			cardStore.delete(id);
			if (target?.imageBlobId) {
				if (!allCards.some((c) => c.id !== id && c.imageBlobId === target.imageBlobId)) imgStore.delete(target.imageBlobId);
			}
		};
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Card deletion aborted"));
	});
}
async function getAllLogs() {
	return (await txPromise(STORE_LOGS, "readonly", (store) => store.getAll())).sort((a, b) => b.completedAt - a.completedAt);
}
async function saveLog(log) {
	await txPromise(STORE_LOGS, "readwrite", (store) => store.put(log));
}
async function getAllAnnotations() {
	return (await txPromise(STORE_ANNOTATIONS, "readonly", (store) => store.getAll())).sort((a, b) => b.createdAt - a.createdAt);
}
/**
* Atomically writes a merged or replaced workspace snapshot (books, annotations, cards, logs,
* standalone study notebooks/folders/notes, and optional card image WebP blobs) into IndexedDB
* without touching local PDF binary blobs.
*/
async function restoreWorkspaceSnapshot(snapshot) {
	pendingStudyNoteWrites.clear();
	for (const timer of pendingStudyNoteTimers.values()) clearTimeout(timer);
	pendingStudyNoteTimers.clear();
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const storeNames = [
			STORE_BOOKS,
			STORE_ANNOTATIONS,
			STORE_CARDS,
			STORE_LOGS,
			STORE_CARD_IMAGES,
			STORE_STUDY_NOTEBOOKS,
			STORE_STUDY_NOTE_FOLDERS,
			STORE_STUDY_NOTES,
			STORE_NOTE_MEDIA_META,
			STORE_NOTE_MEDIA
		];
		const tx = db.transaction(storeNames, "readwrite");
		const bookStore = tx.objectStore(STORE_BOOKS);
		bookStore.clear();
		for (const book of snapshot.books) bookStore.put(book);
		const annStore = tx.objectStore(STORE_ANNOTATIONS);
		annStore.clear();
		for (const ann of snapshot.annotations) annStore.put(ann);
		const cardStore = tx.objectStore(STORE_CARDS);
		cardStore.clear();
		for (const card of snapshot.cards) cardStore.put(card);
		const logStore = tx.objectStore(STORE_LOGS);
		logStore.clear();
		for (const log of snapshot.logs) logStore.put(log);
		const notebookStore = tx.objectStore(STORE_STUDY_NOTEBOOKS);
		notebookStore.clear();
		for (const nb of snapshot.studyNotebooks ?? []) notebookStore.put(nb);
		const folderStore = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
		folderStore.clear();
		for (const folder of snapshot.studyNoteFolders ?? []) folderStore.put(folder);
		const noteStore = tx.objectStore(STORE_STUDY_NOTES);
		noteStore.clear();
		for (const note of snapshot.studyNotes ?? []) noteStore.put(note);
		const imgStore = tx.objectStore(STORE_CARD_IMAGES);
		if (snapshot.replaceCardImages) imgStore.clear();
		if (snapshot.cardImageBlobs) for (const [id, blob] of Object.entries(snapshot.cardImageBlobs)) imgStore.put(blob, id);
		const mediaMetaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
		const mediaBlobStore = tx.objectStore(STORE_NOTE_MEDIA);
		if (snapshot.replaceNoteMedia) {
			mediaMetaStore.clear();
			mediaBlobStore.clear();
		}
		if (snapshot.noteMediaMeta) for (const meta of snapshot.noteMediaMeta) mediaMetaStore.put(meta);
		if (snapshot.noteMediaBlobs) for (const [id, blob] of Object.entries(snapshot.noteMediaBlobs)) mediaBlobStore.put(blob, id);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Workspace restore aborted"));
	});
}
var pendingStudyNoteWrites = /* @__PURE__ */ new Map();
var pendingStudyNoteTimers = /* @__PURE__ */ new Map();
async function getAllStudyNotebooks() {
	return (await txPromise(STORE_STUDY_NOTEBOOKS, "readonly", (store) => store.getAll())).sort((a, b) => a.createdAt - b.createdAt);
}
async function saveStudyNotebook(notebook) {
	await txPromise(STORE_STUDY_NOTEBOOKS, "readwrite", (store) => store.put(notebook));
}
async function saveStudyNotebooksBatch(notebooks) {
	if (notebooks.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTEBOOKS, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTEBOOKS);
		for (const notebook of notebooks) store.put(notebook);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Study notebooks batch save aborted"));
	});
}
async function deleteStudyNotebook(id) {
	await txPromise(STORE_STUDY_NOTEBOOKS, "readwrite", (store) => store.delete(id));
}
async function getAllStudyNoteFolders() {
	return (await txPromise(STORE_STUDY_NOTE_FOLDERS, "readonly", (store) => store.getAll())).sort((a, b) => a.name.localeCompare(b.name));
}
async function saveStudyNoteFolder(folder) {
	await txPromise(STORE_STUDY_NOTE_FOLDERS, "readwrite", (store) => store.put(folder));
}
async function saveStudyNoteFoldersBatch(folders) {
	if (folders.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTE_FOLDERS, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
		for (const folder of folders) store.put(folder);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Folder batch save aborted"));
	});
}
async function deleteStudyNoteFoldersBatch(folderIds) {
	if (folderIds.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTE_FOLDERS, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTE_FOLDERS);
		for (const id of folderIds) store.delete(id);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Folder batch delete aborted"));
	});
}
async function getAllStudyNotes() {
	return (await txPromise(STORE_STUDY_NOTES, "readonly", (store) => store.getAll())).sort((a, b) => b.updatedAt - a.updatedAt);
}
async function saveStudyNote(note) {
	pendingStudyNoteWrites.delete(note.id);
	const timer = pendingStudyNoteTimers.get(note.id);
	if (timer !== void 0) {
		clearTimeout(timer);
		pendingStudyNoteTimers.delete(note.id);
	}
	await txPromise(STORE_STUDY_NOTES, "readwrite", (store) => store.put(note));
}
async function saveStudyNotesBatch(notes) {
	if (notes.length === 0) return;
	for (const n of notes) {
		pendingStudyNoteWrites.delete(n.id);
		const timer = pendingStudyNoteTimers.get(n.id);
		if (timer !== void 0) {
			clearTimeout(timer);
			pendingStudyNoteTimers.delete(n.id);
		}
	}
	const db = await openDb();
	const CHUNK_SIZE = 75;
	for (let start = 0; start < notes.length; start += CHUNK_SIZE) {
		const chunk = notes.slice(start, start + CHUNK_SIZE);
		await new Promise((resolve, reject) => {
			const tx = db.transaction(STORE_STUDY_NOTES, "readwrite");
			const store = tx.objectStore(STORE_STUDY_NOTES);
			for (const note of chunk) store.put(note);
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Study notes batch save aborted"));
		});
		if (start + CHUNK_SIZE < notes.length) await new Promise((resolve) => setTimeout(resolve, 0));
	}
}
function scheduleCoalescedStudyNoteSave(note, delayMs = 450) {
	pendingStudyNoteWrites.set(note.id, note);
	const existingTimer = pendingStudyNoteTimers.get(note.id);
	if (existingTimer !== void 0) clearTimeout(existingTimer);
	const timer = setTimeout(() => {
		pendingStudyNoteTimers.delete(note.id);
		const latest = pendingStudyNoteWrites.get(note.id);
		if (!latest) return;
		pendingStudyNoteWrites.delete(note.id);
		txPromise(STORE_STUDY_NOTES, "readwrite", (store) => store.put(latest)).catch(() => {});
	}, Math.max(0, delayMs));
	pendingStudyNoteTimers.set(note.id, timer);
}
function cancelCoalescedStudyNoteSave(noteId) {
	pendingStudyNoteWrites.delete(noteId);
	const timer = pendingStudyNoteTimers.get(noteId);
	if (timer !== void 0) {
		clearTimeout(timer);
		pendingStudyNoteTimers.delete(noteId);
	}
}
async function flushCoalescedStudyNoteSaves(noteId) {
	const entries = [];
	if (noteId) {
		const timer = pendingStudyNoteTimers.get(noteId);
		if (timer !== void 0) {
			clearTimeout(timer);
			pendingStudyNoteTimers.delete(noteId);
		}
		const pending = pendingStudyNoteWrites.get(noteId);
		if (pending) {
			pendingStudyNoteWrites.delete(noteId);
			entries.push(pending);
		}
	} else {
		for (const timer of pendingStudyNoteTimers.values()) clearTimeout(timer);
		pendingStudyNoteTimers.clear();
		for (const pending of pendingStudyNoteWrites.values()) entries.push(pending);
		pendingStudyNoteWrites.clear();
	}
	if (entries.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_STUDY_NOTES, "readwrite");
		const store = tx.objectStore(STORE_STUDY_NOTES);
		for (const note of entries) store.put(note);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Coalesced study note save flush aborted"));
	});
}
async function deleteStudyNote(id) {
	cancelCoalescedStudyNoteSave(id);
	await txPromise(STORE_STUDY_NOTES, "readwrite", (store) => store.delete(id));
}
async function saveNoteMediaAsset(meta, blob) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction([STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], "readwrite");
		tx.objectStore(STORE_NOTE_MEDIA_META).put(meta);
		tx.objectStore(STORE_NOTE_MEDIA).put(blob, meta.id);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Note media asset save aborted"));
	});
}
async function saveNoteMediaAssetsBatch(items) {
	if (items.length === 0) return;
	const db = await openDb();
	const CHUNK_SIZE = 20;
	for (let start = 0; start < items.length; start += CHUNK_SIZE) {
		const chunk = items.slice(start, start + CHUNK_SIZE);
		await new Promise((resolve, reject) => {
			const tx = db.transaction([STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], "readwrite");
			const metaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
			const blobStore = tx.objectStore(STORE_NOTE_MEDIA);
			for (const item of chunk) {
				metaStore.put(item.meta);
				blobStore.put(item.blob, item.meta.id);
			}
			tx.oncomplete = () => resolve();
			tx.onerror = () => reject(tx.error);
			tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Note media batch save aborted"));
		});
		if (start + CHUNK_SIZE < items.length) await new Promise((resolve) => setTimeout(resolve, 0));
	}
}
async function getAllNoteMediaMeta() {
	return (await txPromise(STORE_NOTE_MEDIA_META, "readonly", (store) => store.getAll())).sort((a, b) => b.createdAt - a.createdAt);
}
async function getNoteMediaBlob(mediaId) {
	return txPromise(STORE_NOTE_MEDIA, "readonly", (store) => store.get(mediaId));
}
async function getNoteMediaBlobsByIds(mediaIds) {
	if (mediaIds.length === 0) return {};
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const out = {};
		const tx = db.transaction(STORE_NOTE_MEDIA, "readonly");
		const store = tx.objectStore(STORE_NOTE_MEDIA);
		for (const id of mediaIds) {
			const req = store.get(id);
			req.onsuccess = () => {
				if (req.result instanceof Blob) out[id] = req.result;
			};
		}
		tx.oncomplete = () => resolve(out);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Note media targeted read aborted"));
	});
}
async function getAllNoteMediaBlobs() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const out = {};
		const tx = db.transaction(STORE_NOTE_MEDIA, "readonly");
		const req = tx.objectStore(STORE_NOTE_MEDIA).openCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				if (typeof cursor.key === "string" && cursor.value instanceof Blob) out[cursor.key] = cursor.value;
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(out);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Note media cursor read aborted"));
	});
}
async function purgeOrphanedNoteMediaAssets(keptIdsOverride) {
	const mediaMeta = await getAllNoteMediaMeta();
	let referenced = keptIdsOverride;
	if (!referenced) {
		const notes = await getAllStudyNotes();
		referenced = collectReferencedNoteMediaIds(notes, mediaMeta);
	}
	const orphans = mediaMeta.filter((m) => !referenced.has(m.id));
	if (orphans.length === 0) return {
		purgedCount: 0,
		freedBytes: 0
	};
	const freedBytes = orphans.reduce((sum, m) => sum + (m.sizeBytes || 0), 0);
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction([STORE_NOTE_MEDIA_META, STORE_NOTE_MEDIA], "readwrite");
		const metaStore = tx.objectStore(STORE_NOTE_MEDIA_META);
		const blobStore = tx.objectStore(STORE_NOTE_MEDIA);
		for (const o of orphans) {
			metaStore.delete(o.id);
			blobStore.delete(o.id);
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Orphaned note media purge aborted"));
	});
	return {
		purgedCount: orphans.length,
		freedBytes
	};
}
async function savePageTextEntries(entries) {
	if (entries.length === 0) return;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PAGE_TEXT, "readwrite");
		const store = tx.objectStore(STORE_PAGE_TEXT);
		for (const entry of entries) store.put(entry);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text index save aborted"));
	});
}
async function savePageTextEntriesChunked(entries, chunkSize = 400, onProgress) {
	if (entries.length === 0) return;
	const step = Math.max(50, chunkSize);
	let saved = 0;
	for (let i = 0; i < entries.length; i += step) {
		const slice = entries.slice(i, i + step);
		await savePageTextEntries(slice);
		saved += slice.length;
		onProgress?.(saved, entries.length);
		if (i + step < entries.length) await new Promise((r) => setTimeout(r, 0));
	}
}
async function getIndexedPageEntry(bookId, pageNumber) {
	const id = `${bookId}::${pageNumber}`;
	return txPromise(STORE_PAGE_TEXT, "readonly", (store) => store.get(id));
}
async function getIndexedPagesForBook(bookId) {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
		const store = tx.objectStore(STORE_PAGE_TEXT);
		const req = store.index("by_book").getAll(IDBKeyRange.only(bookId));
		req.onsuccess = () => {
			const byIndex = req.result ?? [];
			if (byIndex.length > 0) {
				resolve(byIndex);
				return;
			}
			const keyReq = store.getAll(IDBKeyRange.bound(`${bookId}::`, `${bookId}::\uffff`));
			keyReq.onsuccess = () => resolve(keyReq.result ?? []);
			keyReq.onerror = () => resolve([]);
		};
		req.onerror = () => reject(req.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text index read aborted"));
	});
}
async function getBookIndexStatsByBook() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const stats = {};
		const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
		const req = tx.objectStore(STORE_PAGE_TEXT).openCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				const entry = cursor.value;
				if (entry && entry.bookId) {
					const cur = stats[entry.bookId] ?? {
						total: 0,
						v2: 0,
						legacy: 0,
						bytes: 0
					};
					cur.total += 1;
					if ((entry.indexVersion ?? 1) >= 2) cur.v2 += 1;
					else cur.legacy += 1;
					cur.bytes += (entry.text?.length ?? 0) + 28;
					stats[entry.bookId] = cur;
				}
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(stats);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text stats scan aborted"));
	});
}
async function getAllIndexedPageCountsByBook() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const counts = {};
		const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
		const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openKeyCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				const bookId = String(cursor.key);
				counts[bookId] = (counts[bookId] ?? 0) + 1;
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(counts);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text count aborted"));
	});
}
/**
* Scans ONLY primary keys (`${bookId}::${pageNumber}`) via openKeyCursor() without
* reading any page text strings into memory — safe for 30,000+ indexed pages on mobile.
*/
async function getIndexedPageNumbersByBook() {
	const db = await openDb();
	return new Promise((resolve, reject) => {
		const byBook = {};
		const tx = db.transaction(STORE_PAGE_TEXT, "readonly");
		const req = tx.objectStore(STORE_PAGE_TEXT).openKeyCursor();
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				const key = String(cursor.key);
				const sepIdx = key.lastIndexOf("::");
				if (sepIdx > 0) {
					const bookId = key.slice(0, sepIdx);
					const pageNum = Number(key.slice(sepIdx + 2));
					if (Number.isInteger(pageNum) && pageNum >= 1) {
						let set = byBook[bookId];
						if (!set) {
							set = /* @__PURE__ */ new Set();
							byBook[bookId] = set;
						}
						set.add(pageNum);
					}
				}
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve(byBook);
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Indexed page number scan aborted"));
	});
}
async function deletePageTextIndexForBook(bookId) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_PAGE_TEXT, "readwrite");
		const req = tx.objectStore(STORE_PAGE_TEXT).index("by_book").openCursor(IDBKeyRange.only(bookId));
		req.onsuccess = () => {
			const cursor = req.result;
			if (cursor) {
				cursor.delete();
				cursor.continue();
			}
		};
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Page text index deletion aborted"));
	});
}
async function getStudyVaultSlotMap() {
	return await txPromise("index_meta", "readonly", (store) => store.get("study_vault_slots")) ?? null;
}
async function applyStudyVaultIndexEntries(plan) {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction([STORE_PAGE_TEXT, STORE_INDEX_META], "readwrite");
		const pageStore = tx.objectStore(STORE_PAGE_TEXT);
		const metaStore = tx.objectStore(STORE_INDEX_META);
		for (const entry of plan.changedEntries) pageStore.put(entry);
		for (const slotPage of plan.deletedSlotPages) pageStore.delete(buildPageTextEntryId(STUDY_VAULT_BOOK_ID, slotPage));
		metaStore.put(plan.nextMap);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Study vault index transaction aborted"));
	});
}
async function clearAllPageTextIndexes() {
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction([STORE_PAGE_TEXT, STORE_INDEX_META], "readwrite");
		tx.objectStore(STORE_PAGE_TEXT).clear();
		tx.objectStore(STORE_INDEX_META).delete(STUDY_VAULT_SLOTS_META_ID);
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Clear search index aborted"));
	});
}
/**
* Deletes any diagram image blobs in `card_images` that are no longer referenced by any StudyCard.
*/
async function purgeOrphanedCardImages() {
	const [cards, imageKeys] = await Promise.all([getAllCards(), getAllCardImageKeys()]);
	const orphanIds = findOrphanedCardImageIds(imageKeys, cards);
	if (orphanIds.length === 0) return {
		purgedCount: 0,
		freedBytes: 0
	};
	let freedBytes = 0;
	const db = await openDb();
	await new Promise((resolve, reject) => {
		const tx = db.transaction(STORE_CARD_IMAGES, "readwrite");
		const store = tx.objectStore(STORE_CARD_IMAGES);
		for (const id of orphanIds) {
			const getReq = store.get(id);
			getReq.onsuccess = () => {
				const val = getReq.result;
				if (val instanceof Blob) freedBytes += val.size;
				store.delete(id);
			};
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error);
		tx.onabort = () => reject(tx.error ?? /* @__PURE__ */ new Error("Orphaned image cleanup aborted"));
	});
	return {
		purgedCount: orphanIds.length,
		freedBytes
	};
}
/**
* Computes offline Storage Health & Hygiene diagnostics.
* - Default (`deep: false`): key-only IndexedDB cursors (`getAllIndexedPageCountsByBook`,
*   `getAllCardImageKeys`) so startup, imports, indexing batches, and live scans never
*   deserialize tens of megabytes of stored page text or diagram image blobs.
* - Deep (`deep: true`): reserved for the Storage Health tab inside BackupRestoreModal,
*   computing exact v2/legacy page counts, raw index byte size, and orphaned diagram blob bytes.
*/
async function getStorageHealthDiagnostics(accessibleSafUris, options) {
	const deep = Boolean(options?.deep);
	const preloaded = options?.preloaded;
	if (!deep) {
		const [storage, books, existingBlobBookIds, annotations, cards, imageKeys, indexedCounts] = await Promise.all([
			preloaded?.storage ? Promise.resolve(preloaded.storage) : requestPersistentStorage(),
			preloaded?.books ? Promise.resolve(preloaded.books) : getAllBooks(),
			getExistingPdfBlobBookIds(),
			preloaded?.annotations ? Promise.resolve(preloaded.annotations) : getAllAnnotations(),
			preloaded?.cards ? Promise.resolve(preloaded.cards) : getAllCards(),
			getAllCardImageKeys(),
			getAllIndexedPageCountsByBook()
		]);
		const storedCardImages = imageKeys.map((id) => ({
			id,
			sizeBytes: 0
		}));
		return buildStorageHealthSummary({
			persisted: storage.persisted,
			usageBytes: storage.usageBytes,
			quotaBytes: storage.quotaBytes,
			books,
			existingBlobBookIds,
			accessibleSafUris,
			annotations,
			cards,
			storedCardImages,
			indexedPageCountsByBook: indexedCounts,
			hasDeepStats: false
		});
	}
	const [storage, books, existingBlobBookIds, annotations, cards, blobsMap, indexedCounts, indexStatsByBook] = await Promise.all([
		requestPersistentStorage(),
		getAllBooks(),
		getExistingPdfBlobBookIds(),
		getAllAnnotations(),
		getAllCards(),
		getAllCardImageBlobs(),
		getAllIndexedPageCountsByBook(),
		getBookIndexStatsByBook()
	]);
	const storedCardImages = Object.entries(blobsMap).map(([id, blob]) => ({
		id,
		sizeBytes: blob.size
	}));
	return buildStorageHealthSummary({
		persisted: storage.persisted,
		usageBytes: storage.usageBytes,
		quotaBytes: storage.quotaBytes,
		books,
		existingBlobBookIds,
		accessibleSafUris,
		annotations,
		cards,
		storedCardImages,
		indexedPageCountsByBook: indexedCounts,
		indexStatsByBook,
		hasDeepStats: true
	});
}
export { savePageTextEntriesChunked as $, getCardImageBlob as A, resolveNoteLinkGraph as At, purgeOrphanedNoteMediaAssets as B, getAllLogs as C, formatHighlightSnippetForNote as Ct, getAllStudyNotebooks as D, getFolderBreadcrumbPath as Dt, getAllStudyNoteFolders as E, getDescendantFolderIds as Et, getNoteMediaBlobsByIds as F, exportNotebookToMarkdown as Ft, saveBookMeta as G, restoreWorkspaceSnapshot as H, getPdfBlob as I, filterAndGroupNotebookEntries as It, saveCardsBatch as J, saveCard as K, getStorageHealthDiagnostics as L, getDefaultExpandedTopicGroupIds as Lt, getIndexedPageNumbersByBook as M, HIGHLIGHT_COLOR_LIST as Mt, getIndexedPagesForBook as N, HIGHLIGHT_SEMANTIC_META as Nt, getAllStudyNotes as O, mergeTagsWithInlineContent as Ot, getNoteMediaBlob as P, buildTextbookHighlightSummaries as Pt, savePageTextEntries as Q, getStudyVaultSlotMap as R, getAllIndexedPageCountsByBook as S, filterStudyNotes as St, getAllNoteMediaMeta as T, formatTextbookCitationMarkdown as Tt, saveAnnotation as U, requestPersistentStorage as V, saveAnnotationsBatch as W, saveNoteMediaAsset as X, saveLog as Y, saveNoteMediaAssetsBatch as Z, flushCoalescedStudyNoteSaves as _, collectStudyNoteTagStats as _t, VADE_DB_NAME as a, saveStudyNotebooksBatch as at, getAllCardImageBlobs as b, exportStudyNoteToMarkdown as bt, deleteAnnotation as c, scheduleCoalescedStudyNoteSave as ct, deletePageTextIndexForBook as d, STUDY_VAULT_BOOK_TITLE as dt, savePdfBlob as et, deletePdfBlob as f, buildStudyVaultIndexPlan as ft, flushCoalescedBookSaves as g, buildFolderTree as gt, deleteStudyNotebook as h, STUDY_NOTEBOOK_COLOR_META as ht, STORE_PAGE_TEXT as i, saveStudyNotebook as it, getIndexedPageEntry as j, toSafeMarkdownFileName as jt, getAnnotationsForBook as k, normalizeNoteTitleKey as kt, deleteBookWithOptions as l, computeBookDeleteImpact as lt, deleteStudyNoteFoldersBatch as m, NOTEBOOK_COLOR_ORDER as mt, STORE_INDEX_META as n, saveStudyNoteFolder as nt, applyStudyVaultIndexEntries as o, saveStudyNotesBatch as ot, deleteStudyNote as p, extractTagFilterFromQuery as pt, saveCardImageBlob as q, STORE_INVERTED_POSTINGS as r, saveStudyNoteFoldersBatch as rt, clearAllPageTextIndexes as s, scheduleCoalescedBookSave as st, STORE_CONCEPT_FACTS as t, saveStudyNote as tt, deleteCard as u, STUDY_VAULT_BOOK_ID as ut, getAllAnnotations as v, createVaultEntityId as vt, getAllNoteMediaBlobs as w, formatLocalDateIso as wt, getAllCards as x, exportStudyNotesCollectionToMarkdown as xt, getAllBooks as y, ensureDailyStudyLogNote as yt, purgeOrphanedCardImages as z };
