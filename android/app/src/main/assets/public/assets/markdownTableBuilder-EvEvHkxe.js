import { d as serializeTableSizingComment, i as clampTableRowHeight, l as parseTableSizingCommentLine, r as clampTableColWidth } from "./markdownEngine-V6dI1S59.js";
// src/lib/markdownTableBuilder.ts
function createEmptyTableDraft(cols = 3, rows = 2) {
	const safeCols = Math.max(1, Math.min(8, Math.floor(cols)));
	const safeRows = Math.max(1, Math.min(12, Math.floor(rows)));
	return {
		headers: Array.from({ length: safeCols }, (_, idx) => `Column ${idx + 1}`),
		alignments: Array.from({ length: safeCols }, () => "left"),
		rows: Array.from({ length: safeRows }, () => Array.from({ length: safeCols }, () => ""))
	};
}
function splitPipeRowCells(line) {
	const trimmed = line.trim();
	if (!trimmed.includes("|")) return null;
	let body = trimmed;
	if (body.startsWith("|")) body = body.slice(1);
	if (body.endsWith("|")) body = body.slice(0, -1);
	const cells = [];
	let current = "";
	for (let i = 0; i < body.length; i++) {
		const ch = body[i];
		if (ch === "\\" && body[i + 1] === "|") {
			current += "\\|";
			i++;
			continue;
		}
		if (ch === "|") {
			cells.push(current.trim());
			current = "";
			continue;
		}
		current += ch;
	}
	cells.push(current.trim());
	return cells.length >= 1 ? cells : null;
}
function parseTableDelimiterCells(line) {
	const cells = splitPipeRowCells(line);
	if (!cells || cells.length === 0) return null;
	const alignments = [];
	for (const rawCell of cells) {
		const token = rawCell.trim();
		if (!/^:?-{2,}:?$/.test(token)) return null;
		const left = token.startsWith(":");
		const right = token.endsWith(":");
		if (left && right) alignments.push("center");
		else if (right) alignments.push("right");
		else alignments.push("left");
	}
	return alignments;
}
function escapeCellText(raw) {
	return raw.replace(/\r?\n/g, " ").replace(new RegExp("(?<!\\\\)\\|", "g"), "\\|").trim();
}
function serializeTableDraftToMarkdown(draft) {
	const colCount = Math.max(1, draft.headers.length);
	const normalizedHeaders = Array.from({ length: colCount }, (_, c) => escapeCellText(draft.headers[c] ?? "") || `Col ${c + 1}`);
	const normalizedAligns = Array.from({ length: colCount }, (_, c) => draft.alignments[c] ?? "left");
	const normalizedRows = (draft.rows.length > 0 ? draft.rows : [Array(colCount).fill("")]).map((row) => Array.from({ length: colCount }, (_, c) => escapeCellText(row[c] ?? "")));
	const normColWidths = Array.from({ length: colCount }, (_, c) => clampTableColWidth(draft.colWidths?.[c]));
	const normRowHeights = Array.from({ length: 1 + normalizedRows.length }, (_, r) => clampTableRowHeight(draft.rowHeights?.[r]));
	const sizingLine = serializeTableSizingComment(normColWidths, normRowHeights);
	const headerLine = `| ${normalizedHeaders.join(" | ")} |`;
	const delimLine = `| ${normalizedAligns.map((align) => align === "center" ? ":---:" : align === "right" ? "---:" : ":---").join(" | ")} |`;
	const rowLines = normalizedRows.map((row) => `| ${row.join(" | ")} |`);
	return sizingLine ? [
		sizingLine,
		headerLine,
		delimLine,
		...rowLines
	].join("\n") : [
		headerLine,
		delimLine,
		...rowLines
	].join("\n");
}
function detectMarkdownTableAtCursor(value, cursorPos) {
	if (!value) return null;
	const safeCursor = Math.max(0, Math.min(value.length, cursorPos));
	const lines = value.split("\n");
	const lineBounds = [];
	let offset = 0;
	for (let i = 0; i < lines.length; i++) {
		const text = lines[i];
		lineBounds.push({
			start: offset,
			end: offset + text.length,
			text
		});
		offset += text.length + 1;
	}
	let cursorLineIdx = lineBounds.findIndex((b, idx) => safeCursor >= b.start && (safeCursor <= b.end || idx === lineBounds.length - 1));
	if (cursorLineIdx === -1) return null;
	if (parseTableSizingCommentLine(lineBounds[cursorLineIdx].text) && cursorLineIdx + 1 < lineBounds.length && lineBounds[cursorLineIdx + 1].text.includes("|")) cursorLineIdx += 1;
	if (!lineBounds[cursorLineIdx].text.includes("|")) return null;
	let startLine = cursorLineIdx;
	while (startLine > 0 && lineBounds[startLine - 1].text.includes("|")) startLine--;
	let endLine = cursorLineIdx;
	while (endLine < lineBounds.length - 1 && lineBounds[endLine + 1].text.includes("|")) endLine++;
	if (endLine - startLine < 1) return null;
	const headerCells = splitPipeRowCells(lineBounds[startLine].text);
	const alignments = parseTableDelimiterCells(lineBounds[startLine + 1].text);
	if (!headerCells || !alignments || headerCells.length !== alignments.length) return null;
	const colCount = headerCells.length;
	const rows = [];
	for (let i = startLine + 2; i <= endLine; i++) {
		const rowCells = splitPipeRowCells(lineBounds[i].text);
		if (!rowCells) break;
		rows.push(Array.from({ length: colCount }, (_, c) => (rowCells[c] ?? "").replace(/\\\|/g, "|")));
	}
	if (rows.length === 0) rows.push(Array.from({ length: colCount }, () => ""));
	const sizing = startLine > 0 ? parseTableSizingCommentLine(lineBounds[startLine - 1].text) : null;
	const startOffset = sizing ? lineBounds[startLine - 1].start : lineBounds[startLine].start;
	const colWidths = sizing ? Array.from({ length: colCount }, (_, c) => sizing.colWidths[c] ?? null) : void 0;
	const rowHeights = sizing ? Array.from({ length: 1 + rows.length }, (_, r) => sizing.rowHeights[r] ?? null) : void 0;
	return {
		startOffset,
		endOffset: lineBounds[endLine].end,
		draft: {
			headers: headerCells.map((h) => h.replace(/\\\|/g, "|")),
			alignments,
			rows,
			...colWidths?.some((v) => v !== null) ? { colWidths } : {},
			...rowHeights?.some((v) => v !== null) ? { rowHeights } : {}
		}
	};
}
function applyTableDraftToText(value, draft, selection) {
	const tableMd = serializeTableDraftToMarkdown(draft);
	if (selection.existingRange) {
		const before = value.slice(0, selection.existingRange.startOffset);
		const after = value.slice(selection.existingRange.endOffset);
		const nextValue = before + tableMd + after;
		const cursorPos = before.length + tableMd.length;
		return {
			nextValue,
			nextCursorStart: cursorPos,
			nextCursorEnd: cursorPos
		};
	}
	const start = Math.max(0, Math.min(value.length, selection.start));
	const end = Math.max(start, Math.min(value.length, selection.end));
	const before = value.slice(0, start);
	const after = value.slice(end);
	const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
	const nextValue = before + `${leading}${tableMd}${after.length === 0 || after.startsWith("\n") ? "" : "\n"}` + after;
	const firstHeaderStart = before.length + leading.length + 2;
	return {
		nextValue,
		nextCursorStart: firstHeaderStart,
		nextCursorEnd: firstHeaderStart + ((draft.headers[0] ?? "Column 1").trim().length || 8)
	};
}
function stripQuotePrefix(line) {
	const m = line.match(/^((?:\s*>\s?)+)(.*)$/);
	if (m) return {
		prefix: m[1],
		content: m[2]
	};
	return {
		prefix: "",
		content: line
	};
}
function looksLikePipeTableRow(content) {
	const trimmed = content.trim();
	if (!trimmed.includes("|")) return false;
	if (/^\s*%%/.test(trimmed)) return false;
	return splitPipeRowCells(trimmed) !== null;
}
/**
* Updates (inserts, replaces, or removes) the `%%vade-table:{...}%%` metadata line
* immediately preceding the Nth GFM pipe table (`targetTableIndex`, 0-based) in Markdown text.
*/
function updateNthMarkdownTableSizing(markdown, targetTableIndex, colWidths, rowHeights) {
	if (!markdown || targetTableIndex < 0) return markdown;
	const usesCrlf = markdown.includes("\r\n");
	const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
	let startLineIdx = 0;
	if (lines[0]?.replace(/^\uFEFF/, "") === "---") {
		for (let i = 1; i < lines.length; i++) if (lines[i] === "---" || lines[i] === "...") {
			startLineIdx = i + 1;
			break;
		}
	}
	let tableCount = 0;
	let inFence = false;
	let i = startLineIdx;
	while (i < lines.length) {
		const { prefix, content } = stripQuotePrefix(lines[i]);
		const trimmedContent = content.trim();
		if (/^```/.test(trimmedContent)) {
			inFence = !inFence;
			i += 1;
			continue;
		}
		if (inFence) {
			i += 1;
			continue;
		}
		if (i + 1 < lines.length && looksLikePipeTableRow(content)) {
			const delimAligns = parseTableDelimiterCells(stripQuotePrefix(lines[i + 1]).content);
			if (delimAligns && delimAligns.length > 0) {
				if (tableCount === targetTableIndex) {
					const commentText = serializeTableSizingComment(colWidths, rowHeights);
					const formattedComment = commentText ? `${prefix}${commentText}` : null;
					const prevIdx = i - 1;
					const hasPrevSizing = prevIdx >= startLineIdx && parseTableSizingCommentLine(stripQuotePrefix(lines[prevIdx]).content) !== null;
					const nextLines = [...lines];
					if (formattedComment) {
						if (hasPrevSizing) nextLines[prevIdx] = formattedComment;
						else nextLines.splice(i, 0, formattedComment);
					} else if (hasPrevSizing) nextLines.splice(prevIdx, 1);
					return nextLines.join(usesCrlf ? "\r\n" : "\n");
				}
				tableCount += 1;
				i += 2;
				while (i < lines.length) {
					if (!looksLikePipeTableRow(stripQuotePrefix(lines[i]).content)) break;
					i += 1;
				}
				continue;
			}
		}
		i += 1;
	}
	return markdown;
}
export { updateNthMarkdownTableSizing as i, createEmptyTableDraft as n, detectMarkdownTableAtCursor as r, applyTableDraftToText as t };
