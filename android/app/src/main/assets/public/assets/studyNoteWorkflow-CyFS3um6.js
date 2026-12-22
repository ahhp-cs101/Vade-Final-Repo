import { n as OBSIDIAN_CALLOUT_TEMPLATE, t as MARKDOWN_TABLE_TEMPLATE } from "./markdownEngine-V6dI1S59.js";
// src/lib/markdownEditActions.ts
var MAX_EDIT_HISTORY_ENTRIES = 80;
var TYPING_COALESCE_WINDOW_MS = 650;
function createEditHistory(noteId, initialText, selStart = initialText.length, selEnd = initialText.length) {
	return {
		noteId,
		entries: [{
			text: initialText,
			selStart,
			selEnd,
			timestampMs: Date.now(),
			source: "init"
		}],
		index: 0
	};
}
function pushEditHistory(stack, snapshot) {
	const ts = snapshot.timestampMs ?? Date.now();
	const current = stack.entries[stack.index];
	if (current && current.text === snapshot.text) {
		const updated = stack.entries.slice();
		updated[stack.index] = {
			...current,
			selStart: snapshot.selStart,
			selEnd: snapshot.selEnd
		};
		return {
			...stack,
			entries: updated
		};
	}
	const nextEntry = {
		text: snapshot.text,
		selStart: snapshot.selStart,
		selEnd: snapshot.selEnd,
		timestampMs: ts,
		source: snapshot.source
	};
	if (current && stack.index === stack.entries.length - 1 && current.source === "typing" && snapshot.source === "typing" && ts - current.timestampMs <= TYPING_COALESCE_WINDOW_MS && Math.abs(snapshot.text.length - current.text.length) <= 4 && !snapshot.text.slice(Math.max(0, snapshot.selStart - 1), snapshot.selStart).includes("\n")) {
		const updated = stack.entries.slice();
		updated[stack.index] = nextEntry;
		return {
			...stack,
			entries: updated
		};
	}
	const truncated = stack.entries.slice(0, stack.index + 1);
	truncated.push(nextEntry);
	if (truncated.length > MAX_EDIT_HISTORY_ENTRIES) {
		const excess = truncated.length - MAX_EDIT_HISTORY_ENTRIES;
		const trimmed = truncated.slice(excess);
		return {
			...stack,
			entries: trimmed,
			index: trimmed.length - 1
		};
	}
	return {
		...stack,
		entries: truncated,
		index: truncated.length - 1
	};
}
function canUndoEditHistory(stack) {
	return stack.index > 0;
}
function canRedoEditHistory(stack) {
	return stack.index >= 0 && stack.index < stack.entries.length - 1;
}
function undoEditHistory(stack) {
	if (!canUndoEditHistory(stack)) return {
		nextStack: stack,
		snapshot: null
	};
	const nextIndex = stack.index - 1;
	return {
		nextStack: {
			...stack,
			index: nextIndex
		},
		snapshot: stack.entries[nextIndex] ?? null
	};
}
function redoEditHistory(stack) {
	if (!canRedoEditHistory(stack)) return {
		nextStack: stack,
		snapshot: null
	};
	const nextIndex = stack.index + 1;
	return {
		nextStack: {
			...stack,
			index: nextIndex
		},
		snapshot: stack.entries[nextIndex] ?? null
	};
}
function toggleInlineDelimiter(value, selStart, selEnd, delimiter, placeholder) {
	const dLen = delimiter.length;
	const before = value.slice(0, selStart);
	const selected = value.slice(selStart, selEnd);
	const after = value.slice(selEnd);
	if (selected.length >= dLen * 2 && selected.startsWith(delimiter) && selected.endsWith(delimiter) && !(delimiter === "*" && selected.startsWith("**") && selected.endsWith("**"))) {
		const unwrapped = selected.slice(dLen, selected.length - dLen);
		return {
			nextValue: before + unwrapped + after,
			nextCursorStart: selStart,
			nextCursorEnd: selStart + unwrapped.length
		};
	}
	if (before.endsWith(delimiter) && after.startsWith(delimiter) && !(delimiter === "*" && before.endsWith("**") && after.startsWith("**"))) return {
		nextValue: before.slice(0, before.length - dLen) + selected + after.slice(dLen),
		nextCursorStart: selStart - dLen,
		nextCursorEnd: selEnd - dLen
	};
	const inner = selected || placeholder;
	return {
		nextValue: before + `${delimiter}${inner}${delimiter}` + after,
		nextCursorStart: selStart + dLen,
		nextCursorEnd: selStart + dLen + inner.length
	};
}
function getLineRangeBounds(value, selStart, selEnd) {
	const blockStart = value.lastIndexOf("\n", Math.max(0, selStart - 1)) + 1;
	const adjustedEnd = selEnd > selStart && value[selEnd - 1] === "\n" ? selEnd - 1 : selEnd;
	const nextNewline = value.indexOf("\n", adjustedEnd);
	const blockEnd = nextNewline === -1 ? value.length : nextNewline;
	return {
		blockStart,
		blockEnd,
		lines: value.slice(blockStart, blockEnd).split("\n")
	};
}
function applyHeadingTransform(value, selStart, selEnd, targetLevel) {
	const { blockStart, blockEnd, lines } = getLineRangeBounds(value, selStart, selEnd);
	const line = lines[0] ?? "";
	const match = line.match(/^(\s*)(#{1,6})\s+(.*)$/);
	const leading = match ? match[1] : line.match(/^(\s*)/)?.[1] ?? "";
	const currentLevel = match ? match[2].length : 0;
	const rest = match ? match[3] : line.slice(leading.length);
	let nextLevel;
	if (targetLevel === "cycle") {
		if (currentLevel === 0) nextLevel = 1;
		else if (currentLevel === 1) nextLevel = 2;
		else if (currentLevel === 2) nextLevel = 3;
		else nextLevel = 0;
	} else nextLevel = currentLevel === targetLevel ? 0 : targetLevel;
	const prefix = nextLevel > 0 ? `${"#".repeat(nextLevel)} ` : "";
	const updatedFirstLine = `${leading}${prefix}${rest}`;
	const updatedBlock = [updatedFirstLine, ...lines.slice(1)].join("\n");
	const nextValue = value.slice(0, blockStart) + updatedBlock + value.slice(blockEnd);
	const oldPrefixLen = match ? leading.length + match[2].length + 1 : leading.length;
	const newPrefixLen = leading.length + prefix.length;
	const delta = newPrefixLen - oldPrefixLen;
	const cursorBase = Math.max(blockStart + newPrefixLen, selStart + delta);
	return {
		nextValue,
		nextCursorStart: cursorBase,
		nextCursorEnd: selEnd === selStart ? cursorBase : Math.max(cursorBase, Math.min(blockStart + updatedFirstLine.length, selEnd + delta))
	};
}
function transformSelectedLines(value, selStart, selEnd, mapper) {
	const { blockStart, blockEnd, lines } = getLineRangeBounds(value, selStart, selEnd);
	const { nextLines, firstLineDelta, totalDelta } = mapper(lines);
	const nextBlock = nextLines.join("\n");
	const nextValue = value.slice(0, blockStart) + nextBlock + value.slice(blockEnd);
	const nextCursorStart = Math.max(blockStart, selStart + firstLineDelta);
	return {
		nextValue,
		nextCursorStart,
		nextCursorEnd: selStart === selEnd ? Math.max(nextCursorStart, selEnd + totalDelta) : Math.max(nextCursorStart, Math.min(blockStart + nextBlock.length, selEnd + totalDelta))
	};
}
function applyMarkdownEditAction(value, kind, selStart, selEnd) {
	const start = Math.max(0, Math.min(value.length, selStart));
	const end = Math.max(start, Math.min(value.length, selEnd));
	const selected = value.slice(start, end);
	switch (kind) {
		case "bold": return toggleInlineDelimiter(value, start, end, "**", "key term");
		case "italic": return toggleInlineDelimiter(value, start, end, "*", "emphasis");
		case "strike": return toggleInlineDelimiter(value, start, end, "~~", "strikethrough");
		case "highlight": return toggleInlineDelimiter(value, start, end, "==", "key point");
		case "code":
			if (selected.includes("\n")) {
				const before = value.slice(0, start);
				const after = value.slice(end);
				const needTop = before.length > 0 && !before.endsWith("\n") ? "\n" : "";
				const fenced = `${needTop}\`\`\`\n${selected}\n\`\`\`${after.length > 0 && !after.startsWith("\n") ? "\n" : ""}`;
				const codeStart = before.length + needTop.length + 4;
				return {
					nextValue: before + fenced + after,
					nextCursorStart: codeStart,
					nextCursorEnd: codeStart + selected.length
				};
			}
			return toggleInlineDelimiter(value, start, end, "`", "code");
		case "math":
			if (selected.includes("\n")) {
				const before = value.slice(0, start);
				const after = value.slice(end);
				const needTop = before.length > 0 && !before.endsWith("\n") ? "\n" : "";
				const fenced = `${needTop}$$\n${selected}\n$$${after.length > 0 && !after.startsWith("\n") ? "\n" : ""}`;
				const mathStart = before.length + needTop.length + 3;
				return {
					nextValue: before + fenced + after,
					nextCursorStart: mathStart,
					nextCursorEnd: mathStart + selected.length
				};
			}
			return toggleInlineDelimiter(value, start, end, "$", "x^2");
		case "h1": return applyHeadingTransform(value, start, end, 1);
		case "h2": return applyHeadingTransform(value, start, end, 2);
		case "h3": return applyHeadingTransform(value, start, end, 3);
		case "heading": return applyHeadingTransform(value, start, end, "cycle");
		case "checklist": return transformSelectedLines(value, start, end, (lines) => {
			const nonEmpty = lines.filter((l) => l.trim().length > 0);
			const allAreChecklist = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(l));
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					let nextLine = line;
					if (allAreChecklist) nextLine = line.replace(/^(\s*)[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/, "$1");
					else if (/^\s*[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(line)) nextLine = line;
					else if (/^\s*[-*+]\s+/.test(line)) nextLine = line.replace(/^(\s*)[-*+]\s+/, "$1- [ ] ");
					else {
						const lead = line.match(/^(\s*)/)?.[1] ?? "";
						nextLine = `${lead}- [ ] ${line.slice(lead.length)}`;
					}
					const delta = nextLine.length - line.length;
					if (i === 0) firstDelta = delta;
					totalDelta += delta;
					return nextLine;
				}),
				firstLineDelta: firstDelta,
				totalDelta
			};
		});
		case "blockquote": return transformSelectedLines(value, start, end, (lines) => {
			const nonEmpty = lines.filter((l) => l.trim().length > 0);
			const allQuoted = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*>/.test(l));
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					const nextLine = allQuoted ? line.replace(/^(\s*)>\s?/, "$1") : line.trim().length === 0 && lines.length > 1 ? line : `> ${line}`;
					const delta = nextLine.length - line.length;
					if (i === 0) firstDelta = delta;
					totalDelta += delta;
					return nextLine;
				}),
				firstLineDelta: firstDelta,
				totalDelta
			};
		});
		case "callout": {
			if (selected.trim().length > 0) {
				const quotedBody = selected.split("\n").map((line) => `> ${line}`).join("\n");
				const before = value.slice(0, start);
				const after = value.slice(end);
				const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
				const insertion = `${leading}> [!note] Clinical Pearl\n${quotedBody}${after.length === 0 || after.startsWith("\n") ? "" : "\n"}`;
				const titleStart = before.length + leading.length + 10;
				return {
					nextValue: before + insertion + after,
					nextCursorStart: titleStart,
					nextCursorEnd: titleStart + 14
				};
			}
			const before = value.slice(0, start);
			const after = value.slice(end);
			const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
			const trailing = after.length === 0 || after.startsWith("\n") ? "" : "\n";
			const insertion = `${leading}${OBSIDIAN_CALLOUT_TEMPLATE}${trailing}`;
			const titleStart = before.length + leading.length + 10;
			return {
				nextValue: before + insertion + after,
				nextCursorStart: titleStart,
				nextCursorEnd: titleStart + 14
			};
		}
		case "hr": {
			const before = value.slice(0, start);
			const after = value.slice(end);
			const insertion = `${before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n"}---${after.length === 0 ? "\n" : after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n"}`;
			const cursorPos = before.length + insertion.length;
			return {
				nextValue: before + insertion + after,
				nextCursorStart: cursorPos,
				nextCursorEnd: cursorPos
			};
		}
		case "indent": return transformSelectedLines(value, start, end, (lines) => {
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					const nextLine = `  ${line}`;
					if (i === 0) firstDelta = 2;
					totalDelta += 2;
					return nextLine;
				}),
				firstLineDelta: firstDelta,
				totalDelta
			};
		});
		case "outdent": return transformSelectedLines(value, start, end, (lines) => {
			let firstDelta = 0;
			let totalDelta = 0;
			return {
				nextLines: lines.map((line, i) => {
					let nextLine = line;
					if (line.startsWith("  ")) nextLine = line.slice(2);
					else if (line.startsWith("	")) nextLine = line.slice(1);
					else if (line.startsWith(" ")) nextLine = line.slice(1);
					const delta = nextLine.length - line.length;
					if (i === 0) firstDelta = delta;
					totalDelta += delta;
					return nextLine;
				}),
				firstLineDelta: firstDelta,
				totalDelta
			};
		});
		case "list": {
			if (selected.includes("\n")) return transformSelectedLines(value, start, end, (lines) => {
				const nonEmpty = lines.filter((l) => l.trim().length > 0);
				const allBullets = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*[-*+]\s+/.test(l));
				let firstDelta = 0;
				let totalDelta = 0;
				return {
					nextLines: lines.map((line, i) => {
						const nextLine = allBullets ? line.replace(/^(\s*)[-*+]\s+/, "$1") : line.trim().length === 0 ? line : /^\s*[-*+]\s+/.test(line) ? line : `- ${line}`;
						const delta = nextLine.length - line.length;
						if (i === 0) firstDelta = delta;
						totalDelta += delta;
						return nextLine;
					}),
					firstLineDelta: firstDelta,
					totalDelta
				};
			});
			const before = value.slice(0, start);
			const prefix = before.length > 0 && !before.endsWith("\n") ? "\n- " : "- ";
			const inner = selected || "Clinical point";
			return {
				nextValue: before + `${prefix}${inner}` + value.slice(end),
				nextCursorStart: before.length + prefix.length,
				nextCursorEnd: before.length + prefix.length + inner.length
			};
		}
		case "numbered_list": {
			if (selected.includes("\n")) return transformSelectedLines(value, start, end, (lines) => {
				const nonEmpty = lines.filter((l) => l.trim().length > 0);
				const allOrdered = nonEmpty.length > 0 && nonEmpty.every((l) => /^\s*\d+\.\s+/.test(l));
				let firstDelta = 0;
				let totalDelta = 0;
				let seq = 1;
				return {
					nextLines: lines.map((line, i) => {
						const nextLine = allOrdered ? line.replace(/^(\s*)\d+\.\s+/, "$1") : line.trim().length === 0 ? line : /^\s*\d+\.\s+/.test(line) ? line : `${seq++}. ${line}`;
						const delta = nextLine.length - line.length;
						if (i === 0) firstDelta = delta;
						totalDelta += delta;
						return nextLine;
					}),
					firstLineDelta: firstDelta,
					totalDelta
				};
			});
			const { blockStart, blockEnd, lines } = getLineRangeBounds(value, start, end);
			const line = lines[0] ?? "";
			if (/^\s*\d+\.\s+/.test(line)) {
				const nextLine = line.replace(/^(\s*)\d+\.\s+/, "$1");
				const delta = nextLine.length - line.length;
				return {
					nextValue: value.slice(0, blockStart) + nextLine + value.slice(blockEnd),
					nextCursorStart: Math.max(blockStart, start + delta),
					nextCursorEnd: Math.max(blockStart, end + delta)
				};
			}
			if (line.trim().length > 0 && start === end) {
				const nextLine = `1. ${line}`;
				return {
					nextValue: value.slice(0, blockStart) + nextLine + value.slice(blockEnd),
					nextCursorStart: start + 3,
					nextCursorEnd: end + 3
				};
			}
			const before = value.slice(0, start);
			const prefix = before.length > 0 && !before.endsWith("\n") ? "\n1. " : "1. ";
			const inner = selected || "Step one";
			return {
				nextValue: before + `${prefix}${inner}` + value.slice(end),
				nextCursorStart: before.length + prefix.length,
				nextCursorEnd: before.length + prefix.length + inner.length
			};
		}
		case "table": {
			const before = value.slice(0, start);
			const after = value.slice(end);
			const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
			const trailing = after.length === 0 || after.startsWith("\n") ? "" : "\n";
			const nextValue = before + `${leading}${MARKDOWN_TABLE_TEMPLATE}${trailing}` + after;
			const cursorPos = before.length + leading.length + 2;
			return {
				nextValue,
				nextCursorStart: cursorPos,
				nextCursorEnd: cursorPos + 7
			};
		}
	}
}
function detectActiveMarkdownFormats(value, selStart, selEnd) {
	const start = Math.max(0, Math.min(value.length, selStart));
	const end = Math.max(start, Math.min(value.length, selEnd));
	const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
	const lineEndRaw = value.indexOf("\n", start);
	const lineEnd = lineEndRaw === -1 ? value.length : lineEndRaw;
	const line = value.slice(lineStart, lineEnd);
	const before = value.slice(0, start);
	const selected = value.slice(start, end);
	const after = value.slice(end);
	const isWrappedWith = (delim) => {
		if (selected.startsWith(delim) && selected.endsWith(delim) && selected.length >= delim.length * 2) return true;
		if (before.endsWith(delim) && after.startsWith(delim)) return true;
		const beforeInLine = line.slice(0, Math.max(0, start - lineStart));
		const afterInLine = line.slice(Math.max(0, end - lineStart));
		const countToken = (s) => {
			let c = 0;
			let idx = 0;
			while ((idx = s.indexOf(delim, idx)) !== -1) {
				c++;
				idx += delim.length;
			}
			return c;
		};
		return countToken(beforeInLine) % 2 === 1 && countToken(afterInLine) % 2 === 1;
	};
	const trimmed = line.trimStart();
	const isChecklist = /^[-*+]\s+\[(?: |x|X|\/|-|>|<|!|\?|\*)\]\s*/.test(trimmed);
	const isBullet = !isChecklist && /^[-*+]\s+/.test(trimmed);
	const isNumbered = /^\d+\.\s+/.test(trimmed);
	const isCallout = /^>\s*\[![a-zA-Z0-9_-]+\]/.test(trimmed);
	const isBlockquote = !isCallout && /^>\s?/.test(trimmed);
	const isTable = trimmed.includes("|") && trimmed.startsWith("|");
	return {
		h1: /^#\s+/.test(trimmed),
		h2: /^##\s+/.test(trimmed),
		h3: /^###\s+/.test(trimmed),
		bold: isWrappedWith("**"),
		italic: !isWrappedWith("**") && (selected.startsWith("*") && selected.endsWith("*") && selected.length >= 2 || before.endsWith("*") && !before.endsWith("**") && after.startsWith("*") && !after.startsWith("**")),
		strike: isWrappedWith("~~"),
		highlight: isWrappedWith("=="),
		code: isWrappedWith("`"),
		math: isWrappedWith("$"),
		blockquote: isBlockquote,
		callout: isCallout,
		checklist: isChecklist,
		list: isBullet,
		numbered_list: isNumbered,
		table: isTable
	};
}
// src/lib/studyNoteWorkflow.ts
/**
* Computes the exact DOM heading ID used by `MarkdownRichText.tsx`
* so Outline clicks smooth-scroll reliably to the rendered heading element.
*/
function buildMarkdownHeadingDomId(plainHeadingText, blockId) {
	if (blockId) return `vade-block-${blockId}`;
	const slug = plainHeadingText.trim().toLowerCase().replace(/\s+/g, "-");
	return slug ? `vade-heading-${slug}` : "";
}
function stripInlineHeadingSyntax(raw) {
	return raw.replace(/\s+\^([a-zA-Z0-9_-]+)\s*$/, "").replace(/`([^`]*)`/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/==([^=]+)==/g, "$1").replace(/~~([^~]+)~~/g, "$1").replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").trim();
}
/**
* Extracts ATX headings (`#` .. `######`) from Markdown while skipping
* leading YAML frontmatter and fenced code blocks.
*/
function extractMarkdownOutline(markdown) {
	const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
	const headings = [];
	let lineStartOffset = 0;
	let idx = 0;
	if (lines.length >= 3 && lines[0].trim() === "---") {
		for (let j = 1; j < lines.length; j++) if (lines[j].trim() === "---") {
			for (let k = 0; k <= j; k++) lineStartOffset += lines[k].length + 1;
			idx = j + 1;
			break;
		}
	}
	let activeFence = null;
	for (; idx < lines.length; idx++) {
		const line = lines[idx];
		const trimmed = line.trim();
		if (trimmed.startsWith("```")) activeFence = activeFence === "```" ? null : activeFence ?? "```";
		else if (trimmed.startsWith("~~~")) activeFence = activeFence === "~~~" ? null : activeFence ?? "~~~";
		else if (!activeFence) {
			const m = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
			if (m) {
				const depth = Math.min(6, Math.max(1, m[1].length));
				const rawHeading = m[2];
				const blockId = rawHeading.match(/\s+\^([a-zA-Z0-9_-]+)\s*$/)?.[1];
				const cleanText = stripInlineHeadingSyntax(rawHeading);
				if (cleanText) {
					const domId = buildMarkdownHeadingDomId(cleanText, blockId);
					headings.push({
						id: `${idx}-${domId || cleanText}`,
						depth,
						text: cleanText,
						domId,
						lineIndex: idx,
						charOffset: lineStartOffset
					});
				}
			}
		}
		lineStartOffset += line.length + 1;
	}
	return headings;
}
/**
* Detects an active `[[wikilink` or inline `#tag` autocomplete trigger
* immediately preceding the caret.
*/
function detectEditorAutocompleteTrigger(text, cursorPos) {
	const safeCursor = Math.max(0, Math.min(text.length, cursorPos));
	const before = text.slice(0, safeCursor);
	const openWikiIdx = before.lastIndexOf("[[");
	if (openWikiIdx >= 0) {
		const segment = before.slice(openWikiIdx + 2);
		if (!segment.includes("]]") && !segment.includes("\n")) return {
			kind: "wikilink",
			startIdx: openWikiIdx,
			endIdx: safeCursor,
			query: segment
		};
	}
	const lastNewline = before.lastIndexOf("\n");
	const currentLineBefore = before.slice(lastNewline + 1);
	const tagMatch = currentLineBefore.match(/(?:^|[\s(])#([a-zA-Z0-9_/-]{0,40})$/);
	if (tagMatch) {
		const query = tagMatch[1] ?? "";
		const hashPosInLine = currentLineBefore.length - query.length - 1;
		if (!currentLineBefore.slice(hashPosInLine + 1).startsWith("#")) return {
			kind: "tag",
			startIdx: lastNewline + 1 + hashPosInLine,
			endIdx: safeCursor,
			query
		};
	}
	return null;
}
function findNoteTextMatches(content, query) {
	const clean = query.trim();
	if (!clean) return [];
	const haystack = content.toLowerCase();
	const needle = clean.toLowerCase();
	const matches = [];
	let cursor = 0;
	while (cursor <= haystack.length - needle.length) {
		const hit = haystack.indexOf(needle, cursor);
		if (hit === -1) break;
		matches.push({
			start: hit,
			end: hit + needle.length
		});
		cursor = hit + Math.max(1, needle.length);
	}
	return matches;
}
function pushNoteNavigationHistory(history, currentNoteId, targetNoteId, maxLength = 16) {
	if (!currentNoteId || currentNoteId === targetNoteId) return history;
	if (history[history.length - 1] === currentNoteId) return history;
	return [...history.slice(-(maxLength - 1)), currentNoteId];
}
function popNoteNavigationHistory(history) {
	if (history.length === 0) return {
		previousNoteId: null,
		nextHistory: []
	};
	return {
		previousNoteId: history[history.length - 1],
		nextHistory: history.slice(0, -1)
	};
}
export { pushNoteNavigationHistory as a, canUndoEditHistory as c, pushEditHistory as d, redoEditHistory as f, popNoteNavigationHistory as i, createEditHistory as l, extractMarkdownOutline as n, applyMarkdownEditAction as o, undoEditHistory as p, findNoteTextMatches as r, canRedoEditHistory as s, detectEditorAutocompleteTrigger as t, detectActiveMarkdownFormats as u };
