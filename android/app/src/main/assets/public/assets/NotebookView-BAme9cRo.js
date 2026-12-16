import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { i as require_react, r as require_react_dom, t as require_jsx_runtime } from "./react-vendor-CWbqSnoh.js";
import { B as Plus, C as Sparkles, Ct as Highlighter, Dt as Hash, E as Sigma, En as ArrowUpRight, Et as Heading1, Ft as FolderPlus, G as Pencil, H as Pin, Ht as Eye, It as FolderOpen, J as Paperclip, Kt as Ellipsis, Mn as Archive, Mt as Folder, P as Ruler, R as Redo2, S as Square, Sn as Bold, Tt as Heading2, U as PinOff, V as Play, Y as Palette, Z as NotebookPen, Zt as Copy, _ as Table2, b as Strikethrough, bn as BookOpen, bt as Italic, c as Undo2, ct as List, dn as ChevronRight, dt as ListOrdered, en as Columns2, et as Minus, f as Trash2, ft as ListIndentIncrease, gn as CalendarDays, ht as Link2, it as Maximize2, k as Search, kn as ArrowLeft, lt as ListTree, mn as Check, mt as ListChecks, nt as MessageSquareQuote, o as Volume2, on as CircleCheck, pn as ChevronDown, pt as ListIndentDecrease, q as Pause, qt as Download, r as X, s as Upload, sn as CircleAlert, tn as CodeXml, un as ChevronUp, vt as LayoutTemplate, w as SlidersHorizontal, wn as AudioLines, wt as Heading3, yt as Layers, z as Quote, zt as FileText } from "./ui-vendor-Bm-vUtlk.js";
import { At as resolveNoteLinkGraph, Ct as formatHighlightSnippetForNote, Dt as getFolderBreadcrumbPath, F as getNoteMediaBlobsByIds, Ft as exportNotebookToMarkdown, It as filterAndGroupNotebookEntries, Lt as getDefaultExpandedTopicGroupIds, Mt as HIGHLIGHT_COLOR_LIST, Nt as HIGHLIGHT_SEMANTIC_META, Ot as mergeTagsWithInlineContent, Pt as buildTextbookHighlightSummaries, St as filterStudyNotes, Tt as formatTextbookCitationMarkdown, _t as collectStudyNoteTagStats, bt as exportStudyNoteToMarkdown, gt as buildFolderTree, ht as STUDY_NOTEBOOK_COLOR_META, jt as toSafeMarkdownFileName, kt as normalizeNoteTitleKey, mt as NOTEBOOK_COLOR_ORDER, vt as createVaultEntityId, wt as formatLocalDateIso, xt as exportStudyNotesCollectionToMarkdown, yt as ensureDailyStudyLogNote } from "./vadeStorage-DCEVdsW2.js";
import { F as classifyNoteMediaFile, G as parseObsidianEmbedDimensions, H as formatNoteMediaMarkdown, I as collectReferencedNoteMediaIds, J as rewriteMarkdownMediaForArchiveExport, K as parseVadeMediaUrl, L as createNoteMediaId, M as MAX_NOTE_MEDIA_FILE_BYTES, N as MAX_OBSIDIAN_ZIP_WITH_MEDIA_BYTES, W as normalizeAttachmentLookupPath, Y as sanitizeNoteMediaFileName, b as saveTextFileWithAndroidSafFallback, d as pickObsidianMarkdownFilesViaNativeSaf, f as pickObsidianVaultFolderViaNativeSaf, o as isNativeAndroid, q as resolveAttachmentTarget, s as isUserCancelledSafError, v as saveBinaryFileWithAndroidSafFallback, z as extractTargetPathAndPage } from "./nativeSafBridge-Bu-O9h3X.js";
import { t as copyTextWithFallback } from "./clipboard-ZbRLLtnZ.js";
import { r as useScrollLock, t as useBackHandler } from "./backNavigation-ClvomH0w.js";
import { C as detectActiveMarkdownFormats, D as MarkdownRichText, E as undoEditHistory, S as createEditHistory, T as redoEditHistory, _ as detectMarkdownTableAtCursor, a as CALLOUT_PRESETS, b as canRedoEditHistory, c as applyTemplateToNoteContent, d as detectEditorAutocompleteTrigger, f as extractMarkdownOutline, g as applyTableDraftToText, h as pushNoteNavigationHistory, i as TableBuilderPopover, l as detectSlashCommandTrigger, m as popNoteNavigationHistory, n as NoteAppearancePopover, o as CLINICAL_NOTE_TEMPLATES, p as findNoteTextMatches, r as CalloutPickerPopover, s as applySlashCommandInsertion, t as NoteStyledCanvas, u as filterSlashCommands, v as updateNthMarkdownTableSizing, w as pushEditHistory, x as canUndoEditHistory, y as applyMarkdownEditAction } from "./NoteStyledCanvas-CMYA1ccw.js";
import { i as getNotebookViewSession, s as updateNotebookViewSession, t as attachWindowScrollPreservation } from "./viewSessionState-4aoJXk_n.js";
import { _ as resolveReadableWordRange, a as computePacerChunkDwellMs, c as findLastReadableChunkStartIndex, d as findNextSentenceStartWordIndex, g as loadWordPacerConfig, h as loadBionicConfig, s as findFirstReadableWordIndex, u as findNextReadableWordIndex, v as saveBionicConfig, y as saveWordPacerConfig } from "./bionicReading-BHPj6982.js";
import { a as loadReadingRulerConfig, n as ReaderFocusRuler, o as saveReadingRulerConfig, s as createPacerCursorStore, t as ReaderWordPacerDock } from "./ReaderWordPacerDock-BqBvqUN8.js";
import { a as startHybridSpeechSession, l as buildPageSpeechChunks, o as stopAllActiveVadeSpeech, r as openAndroidTtsSettings } from "./hybridSpeechEngine-BoSowkPn.js";
import { l as clampSpeechRate, m as saveSpeechPreferences, t as DEFAULT_SPEECH_PREFERENCES } from "./speechPreferences-Tyo4beRP.js";
import { n as useKeyboardViewport, t as PROSE_IME_PROPS } from "./keyboardViewport-P65RSyUK.js";
import { a as countStudyNoteWords, h as toggleMarkdownChecklistLine, m as stripObsidianMarkdownForPreview } from "./markdownEngine-2-irQ3tz.js";
import { d as loadWorkspaceNoteAppearance, m as saveWorkspaceNoteAppearance, p as resolveEffectiveNoteAppearance, t as CALLOUT_VISUAL_PRESETS } from "./noteAppearance-B46F5IEj.js";
import { t as useDialogFocus } from "./focusManagement-BWsW1hTO.js";
// node_modules/fflate/esm/browser.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var u8 = Uint8Array;
var u16 = Uint16Array;
var i32 = Int32Array;
var fleb = new u8([
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	1,
	1,
	1,
	1,
	2,
	2,
	2,
	2,
	3,
	3,
	3,
	3,
	4,
	4,
	4,
	4,
	5,
	5,
	5,
	5,
	0,
	0,
	0,
	0
]);
var fdeb = new u8([
	0,
	0,
	0,
	0,
	1,
	1,
	2,
	2,
	3,
	3,
	4,
	4,
	5,
	5,
	6,
	6,
	7,
	7,
	8,
	8,
	9,
	9,
	10,
	10,
	11,
	11,
	12,
	12,
	13,
	13,
	0,
	0
]);
var clim = new u8([
	16,
	17,
	18,
	0,
	8,
	7,
	9,
	6,
	10,
	5,
	11,
	4,
	12,
	3,
	13,
	2,
	14,
	1,
	15
]);
var freb = function(eb, start) {
	var b = new u16(31);
	for (var i = 0; i < 31; ++i) b[i] = start += 1 << eb[i - 1];
	var r = new i32(b[30]);
	for (var i = 1; i < 30; ++i) for (var j = b[i]; j < b[i + 1]; ++j) r[j] = j - b[i] << 5 | i;
	return {
		b,
		r
	};
};
var _a = freb(fleb, 2);
var fl = _a.b;
var revfl = _a.r;
fl[28] = 258, revfl[258] = 28;
var _b = freb(fdeb, 0);
var fd = _b.b;
var revfd = _b.r;
var rev = new u16(32768);
for (var i = 0; i < 32768; ++i) {
	var x = (i & 43690) >> 1 | (i & 21845) << 1;
	x = (x & 52428) >> 2 | (x & 13107) << 2;
	x = (x & 61680) >> 4 | (x & 3855) << 4;
	rev[i] = ((x & 65280) >> 8 | (x & 255) << 8) >> 1;
}
var hMap = (function(cd, mb, r) {
	var s = cd.length;
	var i = 0;
	var l = new u16(mb);
	for (; i < s; ++i) if (cd[i]) ++l[cd[i] - 1];
	var le = new u16(mb);
	for (i = 1; i < mb; ++i) le[i] = le[i - 1] + l[i - 1] << 1;
	var co;
	if (r) {
		co = new u16(1 << mb);
		var rvb = 15 - mb;
		for (i = 0; i < s; ++i) if (cd[i]) {
			var sv = i << 4 | cd[i];
			var r_1 = mb - cd[i];
			var v = le[cd[i] - 1]++ << r_1;
			for (var m = v | (1 << r_1) - 1; v <= m; ++v) co[rev[v] >> rvb] = sv;
		}
	} else {
		co = new u16(s);
		for (i = 0; i < s; ++i) if (cd[i]) co[i] = rev[le[cd[i] - 1]++] >> 15 - cd[i];
	}
	return co;
});
var flt = new u8(288);
for (var i = 0; i < 144; ++i) flt[i] = 8;
for (var i = 144; i < 256; ++i) flt[i] = 9;
for (var i = 256; i < 280; ++i) flt[i] = 7;
for (var i = 280; i < 288; ++i) flt[i] = 8;
var fdt = new u8(32);
for (var i = 0; i < 32; ++i) fdt[i] = 5;
var flm = /*#__PURE__*/ hMap(flt, 9, 0);
var flrm = /*#__PURE__*/ hMap(flt, 9, 1);
var fdm = /*#__PURE__*/ hMap(fdt, 5, 0);
var fdrm = /*#__PURE__*/ hMap(fdt, 5, 1);
var max = function(a) {
	var m = a[0];
	for (var i = 1; i < a.length; ++i) if (a[i] > m) m = a[i];
	return m;
};
var bits = function(d, p, m) {
	var o = p / 8 | 0;
	return (d[o] | d[o + 1] << 8) >> (p & 7) & m;
};
var bits16 = function(d, p) {
	var o = p / 8 | 0;
	return (d[o] | d[o + 1] << 8 | d[o + 2] << 16) >> (p & 7);
};
var shft = function(p) {
	return (p + 7) / 8 | 0;
};
var slc = function(v, s, e) {
	if (s == null || s < 0) s = 0;
	if (e == null || e > v.length) e = v.length;
	return new u8(v.subarray(s, e));
};
var ec = [
	"unexpected EOF",
	"invalid block type",
	"invalid length/literal",
	"invalid distance",
	"stream finished",
	"no stream handler",
	,
	"no callback",
	"invalid UTF-8 data",
	"invalid extra field",
	"date not in range 1980-2099",
	"filename too long",
	"stream finishing",
	"invalid zip data",
	"comment too long"
];
var err = function(ind, msg, nt) {
	var e = new Error(msg || ec[ind]);
	e.code = ind;
	if (Error.captureStackTrace) Error.captureStackTrace(e, err);
	if (!nt) throw e;
	return e;
};
var inflt = function(dat, st, buf, dict) {
	var sl = dat.length, dl = dict ? dict.length : 0, tbts = sl * 8;
	var noBuf = !buf, fst = st.i;
	var resize = noBuf || fst != 2;
	var final = st.f || 0, pos = st.p || 0, bt = st.b || 0, lm = st.l, dm = st.d, lbt = st.m, dbt = st.n;
	if (!sl || final && !lm) return noBuf ? new u8(0) : buf.subarray(0, st.b || 0);
	if (noBuf) buf = new u8(sl * 3);
	var cbuf = function(l) {
		var bl = buf.length;
		if (l > bl) {
			var nbuf = new u8(Math.max(bl * 2, l));
			nbuf.set(buf);
			buf = nbuf;
		}
	};
	do {
		if (!lm) {
			final = bits(dat, pos, 1);
			var type = bits(dat, pos + 1, 3);
			pos += 3;
			if (!type) {
				var s = shft(pos) + 4, l = dat[s - 4] | dat[s - 3] << 8, t = s + l;
				if (t > sl) {
					if (fst) err(0);
					break;
				}
				if (resize) cbuf(bt + l);
				buf.set(dat.subarray(s, Math.min(t, s + buf.length - bt)), bt);
				st.b = bt += l, st.p = pos = t * 8, st.f = final;
				continue;
			} else if (type == 1) lm = flrm, dm = fdrm, lbt = 9, dbt = 5;
			else if (type == 2) {
				var hLit = bits(dat, pos, 31) + 257, hcLen = bits(dat, pos + 10, 15) + 4;
				var tl = hLit + bits(dat, pos + 5, 31) + 1;
				pos += 14;
				var ldt = new u8(tl);
				var clt = new u8(19);
				for (var i = 0; i < hcLen; ++i) clt[clim[i]] = bits(dat, pos + i * 3, 7);
				pos += hcLen * 3;
				var clb = max(clt), clbmsk = (1 << clb) - 1;
				var clm = hMap(clt, clb, 1);
				for (var i = 0; i < tl;) {
					var r = clm[bits(dat, pos, clbmsk)];
					pos += r & 15;
					var s = r >> 4;
					if (s < 16) ldt[i++] = s;
					else {
						var c = 0, n = 0;
						if (s == 16) n = 3 + bits(dat, pos, 3), pos += 2, c = ldt[i - 1];
						else if (s == 17) n = 3 + bits(dat, pos, 7), pos += 3;
						else if (s == 18) n = 11 + bits(dat, pos, 127), pos += 7;
						while (n--) ldt[i++] = c;
					}
				}
				var lt = ldt.subarray(0, hLit), dt = ldt.subarray(hLit);
				lbt = max(lt);
				dbt = max(dt);
				lm = hMap(lt, lbt, 1);
				dm = hMap(dt, dbt, 1);
			} else err(1);
			if (pos > tbts) {
				if (fst) err(0);
				break;
			}
		}
		if (resize) cbuf(bt + 131072);
		var lms = (1 << lbt) - 1, dms = (1 << dbt) - 1;
		var lpos = pos;
		for (;; lpos = pos) {
			var c = lm[bits16(dat, pos) & lms], sym = c >> 4;
			pos += c & 15;
			if (pos > tbts) {
				if (fst) err(0);
				break;
			}
			if (!c) err(2);
			if (sym < 256) buf[bt++] = sym;
			else if (sym == 256) {
				lpos = pos, lm = null;
				break;
			} else {
				var add = sym - 254;
				if (sym > 264) {
					var i = sym - 257, b = fleb[i];
					add = bits(dat, pos, (1 << b) - 1) + fl[i];
					pos += b;
				}
				var d = dm[bits16(dat, pos) & dms], dsym = d >> 4;
				if (!d) err(3);
				pos += d & 15;
				var dt = fd[dsym];
				if (dsym > 3) {
					var b = fdeb[dsym];
					dt += bits16(dat, pos) & (1 << b) - 1, pos += b;
				}
				if (pos > tbts) {
					if (fst) err(0);
					break;
				}
				if (resize) cbuf(bt + 131072);
				var end = bt + add;
				if (bt < dt) {
					var shift = dl - dt, dend = Math.min(dt, end);
					if (shift + bt < 0) err(3);
					for (; bt < dend; ++bt) buf[bt] = dict[shift + bt];
				}
				for (; bt < end; ++bt) buf[bt] = buf[bt - dt];
			}
		}
		st.l = lm, st.p = lpos, st.b = bt, st.f = final;
		if (lm) final = 1, st.m = lbt, st.d = dm, st.n = dbt;
	} while (!final && (resize || bt < buf.length));
	return bt != buf.length && noBuf ? slc(buf, 0, bt) : buf.subarray(0, bt);
};
var wbits = function(d, p, v) {
	v <<= p & 7;
	var o = p / 8 | 0;
	d[o] |= v;
	d[o + 1] |= v >> 8;
};
var wbits16 = function(d, p, v) {
	v <<= p & 7;
	var o = p / 8 | 0;
	d[o] |= v;
	d[o + 1] |= v >> 8;
	d[o + 2] |= v >> 16;
};
var hTree = function(d, mb) {
	var t = [];
	for (var i = 0; i < d.length; ++i) if (d[i]) t.push({
		s: i,
		f: d[i]
	});
	var s = t.length;
	var t2 = t.slice();
	if (s <= 1) {
		var c = s && t[0].s;
		var v = new u8(c + 1);
		v[c] = 1;
		return {
			t: v,
			l: 1
		};
	}
	t.sort(function(a, b) {
		return a.f - b.f;
	});
	t.push({
		s: -1,
		f: 25001
	});
	var l = t[0], r = t[1], i0 = 0, i1 = 1, i2 = 2;
	t[0] = {
		s: -1,
		f: l.f + r.f,
		l,
		r
	};
	while (i1 != s - 1) {
		l = t[t[i0].f < t[i2].f ? i0++ : i2++];
		r = t[i0 != i1 && t[i0].f < t[i2].f ? i0++ : i2++];
		t[i1++] = {
			s: -1,
			f: l.f + r.f,
			l,
			r
		};
	}
	var maxSym = t2[0].s;
	for (var i = 1; i < s; ++i) if (t2[i].s > maxSym) maxSym = t2[i].s;
	var tr = new u16(maxSym + 1);
	var mbt = ln(t[i1 - 1], tr, 0);
	if (mbt > mb) {
		var i = 0, dt = 0;
		var lft = mbt - mb, cst = 1 << lft;
		t2.sort(function(a, b) {
			return tr[b.s] - tr[a.s] || a.f - b.f;
		});
		for (; i < s; ++i) {
			var i2_1 = t2[i].s;
			if (tr[i2_1] > mb) {
				dt += cst - (1 << mbt - tr[i2_1]);
				tr[i2_1] = mb;
			} else break;
		}
		dt >>= lft;
		while (dt > 0) {
			var i2_2 = t2[i].s;
			if (tr[i2_2] < mb) dt -= 1 << mb - tr[i2_2]++ - 1;
			else ++i;
		}
		for (; i >= 0 && dt; --i) {
			var i2_3 = t2[i].s;
			if (tr[i2_3] == mb) {
				--tr[i2_3];
				++dt;
			}
		}
		mbt = mb;
	}
	return {
		t: new u8(tr),
		l: mbt
	};
};
var ln = function(n, l, d) {
	return n.s == -1 ? Math.max(ln(n.l, l, d + 1), ln(n.r, l, d + 1)) : l[n.s] = d;
};
var lc = function(c) {
	var s = c.length;
	while (s && !c[--s]);
	var cl = new u16(++s);
	var cli = 0, cln = c[0], cls = 1;
	var w = function(v) {
		cl[cli++] = v;
	};
	for (var i = 1; i <= s; ++i) if (c[i] == cln && i != s) ++cls;
	else {
		if (!cln && cls > 2) {
			for (; cls > 138; cls -= 138) w(32754);
			if (cls > 2) {
				w(cls > 10 ? cls - 11 << 5 | 28690 : cls - 3 << 5 | 12305);
				cls = 0;
			}
		} else if (cls > 3) {
			w(cln), --cls;
			for (; cls > 6; cls -= 6) w(8304);
			if (cls > 2) w(cls - 3 << 5 | 8208), cls = 0;
		}
		while (cls--) w(cln);
		cls = 1;
		cln = c[i];
	}
	return {
		c: cl.subarray(0, cli),
		n: s
	};
};
var clen = function(cf, cl) {
	var l = 0;
	for (var i = 0; i < cl.length; ++i) l += cf[i] * cl[i];
	return l;
};
var wfblk = function(out, pos, dat) {
	var s = dat.length;
	var o = shft(pos + 2);
	out[o] = s;
	out[o + 1] = s >> 8;
	out[o + 2] = out[o] ^ 255;
	out[o + 3] = out[o + 1] ^ 255;
	for (var i = 0; i < s; ++i) out[o + i + 4] = dat[i];
	return (o + 4 + s) * 8;
};
var wblk = function(dat, out, final, syms, lf, df, eb, li, bs, bl, p) {
	wbits(out, p++, final);
	++lf[256];
	var _a = hTree(lf, 15), dlt = _a.t, mlb = _a.l;
	var _b = hTree(df, 15), ddt = _b.t, mdb = _b.l;
	var _c = lc(dlt), lclt = _c.c, nlc = _c.n;
	var _d = lc(ddt), lcdt = _d.c, ndc = _d.n;
	var lcfreq = new u16(19);
	for (var i = 0; i < lclt.length; ++i) ++lcfreq[lclt[i] & 31];
	for (var i = 0; i < lcdt.length; ++i) ++lcfreq[lcdt[i] & 31];
	var _e = hTree(lcfreq, 7), lct = _e.t, mlcb = _e.l;
	var nlcc = 19;
	for (; nlcc > 4 && !lct[clim[nlcc - 1]]; --nlcc);
	var flen = bl + 5 << 3;
	var ftlen = clen(lf, flt) + clen(df, fdt) + eb;
	var dtlen = clen(lf, dlt) + clen(df, ddt) + eb + 14 + 3 * nlcc + clen(lcfreq, lct) + 2 * lcfreq[16] + 3 * lcfreq[17] + 7 * lcfreq[18];
	if (bs >= 0 && flen <= ftlen && flen <= dtlen) return wfblk(out, p, dat.subarray(bs, bs + bl));
	var lm, ll, dm, dl;
	wbits(out, p, 1 + (dtlen < ftlen)), p += 2;
	if (dtlen < ftlen) {
		lm = hMap(dlt, mlb, 0), ll = dlt, dm = hMap(ddt, mdb, 0), dl = ddt;
		var llm = hMap(lct, mlcb, 0);
		wbits(out, p, nlc - 257);
		wbits(out, p + 5, ndc - 1);
		wbits(out, p + 10, nlcc - 4);
		p += 14;
		for (var i = 0; i < nlcc; ++i) wbits(out, p + 3 * i, lct[clim[i]]);
		p += 3 * nlcc;
		var lcts = [lclt, lcdt];
		for (var it = 0; it < 2; ++it) {
			var clct = lcts[it];
			for (var i = 0; i < clct.length; ++i) {
				var len = clct[i] & 31;
				wbits(out, p, llm[len]), p += lct[len];
				if (len > 15) wbits(out, p, clct[i] >> 5 & 127), p += clct[i] >> 12;
			}
		}
	} else lm = flm, ll = flt, dm = fdm, dl = fdt;
	for (var i = 0; i < li; ++i) {
		var sym = syms[i];
		if (sym > 255) {
			var len = sym >> 18 & 31;
			wbits16(out, p, lm[len + 257]), p += ll[len + 257];
			if (len > 7) wbits(out, p, sym >> 23 & 31), p += fleb[len];
			var dst = sym & 31;
			wbits16(out, p, dm[dst]), p += dl[dst];
			if (dst > 3) wbits16(out, p, sym >> 5 & 8191), p += fdeb[dst];
		} else wbits16(out, p, lm[sym]), p += ll[sym];
	}
	wbits16(out, p, lm[256]);
	return p + ll[256];
};
var deo = /*#__PURE__*/ new i32([
	65540,
	131080,
	131088,
	131104,
	262176,
	1048704,
	1048832,
	2114560,
	2117632
]);
var et = /*#__PURE__*/ new u8(0);
var dflt = function(dat, lvl, plvl, pre, post, st) {
	var s = st.z == null ? dat.length : st.z;
	var o = new u8(pre + s + 5 * (1 + Math.ceil(s / 7e3)) + post);
	var w = o.subarray(pre, o.length - post);
	var lst = st.l;
	var pos = (st.r || 0) & 7, wi = st.w || 0;
	if (lvl) {
		if (pos) w[0] = st.r >> 3;
		var opt = deo[lvl - 1];
		var n = opt >> 13, c = opt & 8191;
		var msk_1 = (1 << plvl) - 1;
		var prev = st.p || new u16(32768), head = st.h || new u16(msk_1 + 1);
		var bs1_1 = Math.ceil(plvl / 3), bs2_1 = 2 * bs1_1;
		var hsh = function(i) {
			return (dat[i] ^ dat[i + 1] << bs1_1 ^ dat[i + 2] << bs2_1) & msk_1;
		};
		var syms = new i32(25e3);
		var lf = new u16(288), df = new u16(32);
		var lc_1 = 0, eb = 0, i = st.i || 0, li = 0, bs = wi;
		for (; i + 2 < s; ++i) {
			var hv = hsh(i);
			var imod = i & 32767, pimod = head[hv];
			prev[imod] = pimod;
			head[hv] = imod;
			if (wi <= i) {
				var rem = s - i;
				if ((lc_1 > 7e3 || li > 24576) && (rem > 423 || !lst)) {
					pos = wblk(dat, w, 0, syms, lf, df, eb, li, bs, i - bs, pos);
					li = lc_1 = eb = 0, bs = i;
					for (var j = 0; j < 286; ++j) lf[j] = 0;
					for (var j = 0; j < 30; ++j) df[j] = 0;
				}
				var l = 2, d = 0, ch_1 = c, dif = imod - pimod & 32767;
				if (rem > 2 && hv == hsh(i - dif)) {
					var maxn = Math.min(n, rem) - 1;
					var maxd = Math.min(32767, i);
					var ml = Math.min(258, rem);
					while (dif <= maxd && --ch_1 && imod != pimod) {
						if (dat[i + l] == dat[i + l - dif]) {
							var nl = 0;
							for (; nl < ml && dat[i + nl] == dat[i + nl - dif]; ++nl);
							if (nl > l) {
								l = nl, d = dif;
								if (nl > maxn) break;
								var mmd = Math.min(dif, nl - 2);
								var md = 0;
								for (var j = 0; j < mmd; ++j) {
									var ti = i - dif + j & 32767;
									var cd = ti - prev[ti] & 32767;
									if (cd > md) md = cd, pimod = ti;
								}
							}
						}
						imod = pimod, pimod = prev[imod];
						dif += imod - pimod & 32767;
					}
				}
				if (d) {
					syms[li++] = 268435456 | revfl[l] << 18 | revfd[d];
					var lin = revfl[l] & 31, din = revfd[d] & 31;
					eb += fleb[lin] + fdeb[din];
					++lf[257 + lin];
					++df[din];
					wi = i + l;
					++lc_1;
				} else {
					syms[li++] = dat[i];
					++lf[dat[i]];
				}
			}
		}
		for (i = Math.max(i, wi); i < s; ++i) {
			syms[li++] = dat[i];
			++lf[dat[i]];
		}
		pos = wblk(dat, w, lst, syms, lf, df, eb, li, bs, i - bs, pos);
		if (!lst) {
			st.r = pos & 7 | w[pos / 8 | 0] << 3;
			pos -= 7;
			st.h = head, st.p = prev, st.i = i;
		}
	} else {
		var z = Math.max(s, wi + lst);
		for (var i = wi; i < z; i += 65535) {
			var e = i + 65535;
			if (e >= s) {
				w[pos / 8 | 0] = lst;
				e = s;
			}
			pos = wfblk(w, pos + 1, dat.subarray(i, e));
		}
		st.i = s;
	}
	return slc(o, 0, pre + shft(pos) + post);
};
var crct = /*#__PURE__*/ (function() {
	var t = /* @__PURE__ */ new Int32Array(256);
	for (var i = 0; i < 256; ++i) {
		var c = i, k = 9;
		while (--k) c = (c & 1 && -306674912) ^ c >>> 1;
		t[i] = c;
	}
	return t;
})();
var crc = function() {
	var c = -1;
	return {
		p: function(d) {
			var cr = c;
			for (var i = 0; i < d.length; ++i) cr = crct[cr & 255 ^ d[i]] ^ cr >>> 8;
			c = cr;
		},
		d: function() {
			return ~c;
		}
	};
};
var dopt = function(dat, opt, pre, post, st) {
	if (!st) {
		st = { l: 1 };
		if (opt.dictionary) {
			var dict = opt.dictionary.subarray(-32768);
			var newDat = new u8(dict.length + dat.length);
			newDat.set(dict);
			newDat.set(dat, dict.length);
			dat = newDat;
			st.w = dict.length;
		}
	}
	return dflt(dat, opt.level == null ? 6 : opt.level, opt.mem == null ? st.l ? Math.ceil(Math.max(8, Math.min(13, Math.log(dat.length))) * 1.5) : 20 : 12 + opt.mem, pre, post, st);
};
var mrg = function(a, b) {
	var o = {};
	for (var k in a) o[k] = a[k];
	for (var k in b) o[k] = b[k];
	return o;
};
var b2 = function(d, b) {
	return d[b] | d[b + 1] << 8;
};
var b4 = function(d, b) {
	return (d[b] | d[b + 1] << 8 | d[b + 2] << 16 | d[b + 3] << 24) >>> 0;
};
var b8 = function(d, b) {
	return b4(d, b) + b4(d, b + 4) * 4294967296;
};
var wbytes = function(d, b, v) {
	for (; v; ++b) d[b] = v, v >>>= 8;
};
var wbytes8 = function(d, b, v) {
	for (; v; ++b) v -= d[b] = v % 256, v /= 256;
};
/**
* Compresses data with DEFLATE without any wrapper
* @param data The data to compress
* @param opts The compression options
* @returns The deflated version of the data
*/
function deflateSync(data, opts) {
	return dopt(data, opts || {}, 0, 0);
}
function inflateSync(data, opts) {
	return inflt(data, { i: 2 }, opts && opts.out, opts && opts.dictionary);
}
var fltn = function(d, p, t, o) {
	for (var k in d) {
		var val = d[k], n = p + k, op = o;
		if (Array.isArray(val)) op = mrg(o, val[1]), val = val[0];
		if (ArrayBuffer.isView(val)) t[n] = [val, op];
		else {
			t[n += "/"] = [new u8(0), op];
			fltn(val, n, t, o);
		}
	}
};
var te = typeof TextEncoder != "undefined" && /*#__PURE__*/ new TextEncoder();
var td = typeof TextDecoder != "undefined" && /*#__PURE__*/ new TextDecoder();
try {
	td.decode(et, { stream: true });
} catch (e) {}
var dutf8 = function(d) {
	for (var r = "", i = 0;;) {
		var c = d[i++];
		var eb = (c > 127) + (c > 223) + (c > 239);
		if (i + eb > d.length) return {
			s: r,
			r: slc(d, i - 1)
		};
		if (!eb) r += String.fromCharCode(c);
		else if (eb == 3) c = ((c & 15) << 18 | (d[i++] & 63) << 12 | (d[i++] & 63) << 6 | d[i++] & 63) - 65536, r += String.fromCharCode(55296 | c >> 10, 56320 | c & 1023);
		else if (eb & 1) r += String.fromCharCode((c & 31) << 6 | d[i++] & 63);
		else r += String.fromCharCode((c & 15) << 12 | (d[i++] & 63) << 6 | d[i++] & 63);
	}
};
/**
* Converts a string into a Uint8Array for use with compression/decompression methods
* @param str The string to encode
* @param latin1 Whether or not to interpret the data as Latin-1. This should
*               not need to be true unless decoding a binary string.
* @returns The string encoded in UTF-8/Latin-1 binary
*/
function strToU8(str, latin1) {
	if (latin1) {
		var ar_1 = new u8(str.length);
		for (var i = 0; i < str.length; ++i) ar_1[i] = str.charCodeAt(i);
		return ar_1;
	}
	if (te) return te.encode(str);
	var l = str.length;
	var ar = new u8(str.length + (str.length >> 1));
	var ai = 0;
	var w = function(v) {
		ar[ai++] = v;
	};
	for (var i = 0; i < l; ++i) {
		if (ai + 5 > ar.length) {
			var n = new u8(ai + 8 + (l - i << 1));
			n.set(ar);
			ar = n;
		}
		var c = str.charCodeAt(i);
		if (c < 128 || latin1) w(c);
		else if (c < 2048) w(192 | c >> 6), w(128 | c & 63);
		else if (c > 55295 && c < 57344) c = 65536 + ((c & 1023) << 10) | str.charCodeAt(++i) & 1023, w(240 | c >> 18), w(128 | c >> 12 & 63), w(128 | c >> 6 & 63), w(128 | c & 63);
		else w(224 | c >> 12), w(128 | c >> 6 & 63), w(128 | c & 63);
	}
	return slc(ar, 0, ai);
}
/**
* Converts a Uint8Array to a string
* @param dat The data to decode to string
* @param latin1 Whether or not to interpret the data as Latin-1. This should
*               not need to be true unless encoding to binary string.
* @returns The original UTF-8/Latin-1 string
*/
function strFromU8(dat, latin1) {
	if (latin1) {
		var r = "";
		for (var i = 0; i < dat.length; i += 16384) r += String.fromCharCode.apply(null, dat.subarray(i, i + 16384));
		return r;
	} else if (td) return td.decode(dat);
	else {
		var _a = dutf8(dat), s = _a.s, r = _a.r;
		if (r.length) err(8);
		return s;
	}
}
var slzh = function(d, b) {
	return b + 30 + b2(d, b + 26) + b2(d, b + 28);
};
var dzs = function(d, u, c) {
	return u ? strFromU8(d) : c ? c(d) : strFromU8(d, true);
};
var rzd = function(e) {
	return new Date((e >> 25) + 1980, (e >> 21 & 15) - 1, e >> 16 & 31, e >> 11 & 31, e >> 5 & 63, (e & 31) << 1);
};
var zh = function(d, b, c) {
	var fnl = b2(d, b + 28), efl = b2(d, b + 30), fn = dzs(d.subarray(b + 46, b + 46 + fnl), b2(d, b + 8) & 2048, c), es = b + 46 + fnl;
	var _a = z64hs(d, es, efl, b4(d, b + 20), b4(d, b + 24), b4(d, b + 42)), sc = _a[0], su = _a[1], off = _a[2];
	return [
		b2(d, b + 10),
		rzd(b4(d, b + 12)),
		sc,
		su,
		fn,
		es + efl + b2(d, b + 32),
		b4(d, b + 38),
		off
	];
};
var z64hs = function(d, b, l, sc, su, off) {
	var nsc = sc == 0xffffffff, nsu = su == 0xffffffff, noff = off == 0xffffffff, e = b + l;
	if (nsc + nsu + noff) {
		for (; b + 4 < e; b += 4 + b2(d, b + 2)) if (b2(d, b) == 1) return [
			nsc ? b8(d, b + 4 + 8 * nsu) : sc,
			nsu ? b8(d, b + 4) : su,
			noff ? b8(d, b + 4 + 8 * (nsu + nsc)) : off,
			1
		];
	}
	return [
		sc,
		su,
		off,
		0
	];
};
var exfl = function(ex) {
	var le = 0;
	if (ex) for (var k in ex) {
		var l = ex[k].length;
		le += l + 4;
	}
	if (le > 65535) err(9);
	return le;
};
var z64es = function(su, sc, lh) {
	return Math.max(su, sc, lh) > 0xffffffff ? lh < 0 ? 20 : 28 : 0;
};
var wzh = function(d, b, f, fn, u, c, ce, co) {
	var fl = fn.length, col = co && co.length;
	var ex = f.extra, su = f.size;
	if (ex && ex[1]) err(9);
	wbytes(d, b, ce >= 0 ? 33639248 : 67324752), b += 4;
	if (ce >= 0) d[b++] = 20, d[b++] = f.os;
	d[b] = 20, b += 2;
	d[b++] = f.flag << 1 | (c < 0 && 8), d[b++] = u && 8;
	d[b++] = f.compression, d[b++] = f.compression >> 8;
	var dt = new Date(f.mtime == null ? Date.now() : f.mtime), y = dt.getFullYear() - 1980;
	if (y < 0 || y > 119) err(10);
	wbytes(d, b, y << 25 | dt.getMonth() + 1 << 21 | dt.getDate() << 16 | dt.getHours() << 11 | dt.getMinutes() << 5 | dt.getSeconds() >> 1), b += 4;
	if (c >= 0) {
		var z64s = z64es(su, c, ce);
		if (z64s) {
			var z64e = new u8(z64s - 4);
			ex = mrg(ex || {}, { 1: z64e });
			wbytes8(z64e, 0, su);
			wbytes8(z64e, 8, c);
			if (ce >= 0) {
				wbytes8(z64e, 16, ce);
				ce = 0xffffffff;
			}
			su = c = 0xffffffff;
		}
		wbytes(d, b, f.crc);
		wbytes(d, b + 4, c);
		wbytes(d, b + 8, su);
	}
	wbytes(d, b + 12, fl);
	wbytes(d, b + 14, exfl(ex)), b += 16;
	if (ce >= 0) {
		wbytes(d, b, col);
		wbytes(d, b + 6, f.attrs);
		wbytes(d, b + 10, ce), b += 14;
	}
	d.set(fn, b);
	b += fl;
	for (var k in ex) {
		var exf = ex[k], l = exf.length;
		wbytes(d, b, +k);
		wbytes(d, b + 2, l);
		d.set(exf, b + 4), b += 4 + l;
	}
	if (col) d.set(co, b), b += col;
	return b;
};
var zfl = function(c, e) {
	return c > 65535 || e > 0xffffffff ? 98 : 22;
};
var wzf = function(o, b, p, c, d, e) {
	if (c > 65535 || e > 0xffffffff) {
		wbytes(o, b, 0x6064b50);
		o[b + 4] = 44;
		o[b + 12] = o[b + 14] = 45;
		wbytes8(o, b + 24, c);
		wbytes8(o, b + 32, c);
		wbytes8(o, b + 40, d);
		wbytes8(o, b + 48, e);
		wbytes(o, b + 56, 0x7064b50);
		wbytes8(o, b + 64, b + p);
		o[b + 72] = 1;
		c = 65535, d = e = 0xffffffff, b += 76;
	}
	wbytes(o, b, 0x6054b50);
	wbytes(o, b + 8, c);
	wbytes(o, b + 10, c);
	wbytes(o, b + 12, d);
	wbytes(o, b + 16, e);
};
/**
* Synchronously creates a ZIP file. Prefer using `zip` for better performance
* with more than one file.
* @param data The directory structure for the ZIP archive
* @param opts The main options, merged with per-file options
* @returns The generated ZIP archive
*/
function zipSync(data, opts) {
	if (!opts) opts = {};
	var r = Object.create(null);
	var files = [];
	fltn(data, "", r, opts);
	var o = 0;
	var tot = 0;
	for (var fn in r) {
		var _a = r[fn], file = _a[0], p = _a[1];
		var compression = p.level == 0 ? 0 : 8;
		var f = strToU8(fn), s = f.length;
		var com = p.comment, m = com && strToU8(com), ms = m ? m.length : 0;
		var exl = exfl(p.extra);
		if (s > 65535) err(11);
		if (ms > 65535) err(15);
		var d = compression ? deflateSync(file, p) : file, l = d.length;
		var c = crc();
		c.p(file);
		files.push(mrg(p, {
			size: file.length,
			crc: c.d(),
			c: d,
			f,
			m,
			u: s != fn.length || m && com.length != ms,
			o,
			compression
		}));
		var linc = 30 + s + exl + z64es(file.length, l, -1) + l;
		tot += linc + 46 + s + exl + z64es(file.length, l, o) + ms;
		o += linc;
	}
	var out = new u8(tot + zfl(files.length, o)), oe = o, cdl = tot - o;
	for (var i = 0; i < files.length; ++i) {
		var f = files[i];
		out.set(f.c, wzh(out, f.o, f, f.f, f.u, f.c.length, -1));
		o = wzh(out, o, f, f.f, f.u, f.c.length, f.o, f.m);
	}
	wzf(out, o, 0, files.length, cdl, oe);
	return out;
}
/**
* Synchronously decompresses a ZIP archive. Prefer using `unzip` for better
* performance with more than one file.
* @param data The raw compressed ZIP file
* @param opts The ZIP extraction options
* @returns The decompressed files
*/
function unzipSync(data, opts) {
	var files = Object.create(null);
	var l = data.length;
	var e = l - 22;
	for (; b4(data, e) != 0x6054b50; --e) if (e < 0 || l - e > 65558) err(13);
	var c = b2(data, e + 8);
	var o = b4(data, e + 16);
	if (b4(data, e - 20) == 0x7064b50) {
		var ze = b8(data, e - 12);
		if (b4(data, ze) == 0x6064b50) {
			c = b4(data, ze + 32);
			o = b8(data, ze + 48);
		}
	}
	if (!c) return files;
	var fltr = opts && opts.filter;
	var fnd = opts && opts.filenameDecoder;
	for (var i = 0; i < c; ++i) {
		var _a = zh(data, o, fnd), c_1 = _a[0], mtm = _a[1], sc = _a[2], su = _a[3], fn = _a[4], no = _a[5], ea = _a[6], b = slzh(data, _a[7]);
		o = no;
		if (o > l || b + sc > l || c_1 == 8 && su > sc * 1032) err(13);
		if (!fltr || fltr({
			name: fn,
			compression: c_1,
			mtime: mtm,
			attrs: ea,
			size: sc,
			originalSize: su
		})) {
			if (!c_1) files[fn] = slc(data, b, b + sc);
			else if (c_1 == 8) files[fn] = inflateSync(data.subarray(b, b + sc), { out: new u8(su) });
			else err(14, "unknown compression type " + c_1);
		}
	}
	return files;
}
// src/lib/obsidianImporter.ts
var ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
function stripQuotes(raw) {
	const trimmed = raw.trim();
	if (trimmed.startsWith("\"") && trimmed.endsWith("\"") || trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed.slice(1, -1).trim();
	return trimmed;
}
function normalizeTagToken(raw) {
	return stripQuotes(raw).replace(/^#+/, "").trim().toLowerCase();
}
function parseYamlInlineList(rawValue, asTags = true) {
	const format = (part) => asTags ? normalizeTagToken(part) : stripQuotes(part);
	const trimmed = rawValue.trim();
	if (!trimmed) return [];
	if (trimmed.startsWith("[") && trimmed.endsWith("]")) return trimmed.slice(1, -1).split(",").map(format).filter(Boolean);
	if (trimmed.includes(",")) return trimmed.split(",").map(format).filter(Boolean);
	const single = format(trimmed);
	return single ? [single] : [];
}
/**
* Parses Obsidian-style YAML frontmatter (`--- ... ---`) at the very top of a Markdown file,
* supporting scalar `title`, `date`, `notebook`, `folder`, `pinned`, plus `tags` / `aliases`
* in both inline bracket arrays (`[a, b]`) and YAML bullet lists (`- a`).
*/
function parseObsidianFrontmatter(rawMarkdown) {
	const normalized = rawMarkdown.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
	const match = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
	if (!match) return {
		tags: [],
		aliases: [],
		body: normalized
	};
	const yamlBlock = match[1];
	const body = normalized.slice(match[0].length);
	const lines = yamlBlock.split("\n");
	let title;
	let dateIso;
	let notebookName;
	let folderPath;
	let pinned;
	const tags = [];
	const aliases = [];
	let activeListKey = null;
	for (const line of lines) {
		const bulletMatch = line.match(/^\s*-\s+(.+)$/);
		if (bulletMatch && activeListKey) {
			if (activeListKey === "tags") {
				const cleanTag = normalizeTagToken(bulletMatch[1]);
				if (cleanTag && !tags.includes(cleanTag)) tags.push(cleanTag);
			} else if (activeListKey === "aliases") {
				const cleanAlias = stripQuotes(bulletMatch[1]);
				if (cleanAlias && !aliases.includes(cleanAlias)) aliases.push(cleanAlias);
			}
			continue;
		}
		const kvMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
		if (!kvMatch) {
			if (line.trim() === "") activeListKey = null;
			continue;
		}
		const key = kvMatch[1].toLowerCase();
		const rawVal = kvMatch[2].trim();
		activeListKey = null;
		if (key === "title") {
			const val = stripQuotes(rawVal);
			if (val) title = val;
		} else if (key === "date" || key === "daily_date") {
			const val = stripQuotes(rawVal).slice(0, 10);
			if (ISO_DATE_RE.test(val)) dateIso = val;
		} else if (key === "notebook") {
			const val = stripQuotes(rawVal);
			if (val) notebookName = val;
		} else if (key === "folder") {
			const val = stripQuotes(rawVal);
			if (val) folderPath = val;
		} else if (key === "pinned") {
			const val = stripQuotes(rawVal).toLowerCase();
			if (val === "true" || val === "yes") pinned = true;
			else if (val === "false" || val === "no") pinned = false;
		} else if (key === "tags" || key === "tag") {
			if (!rawVal) activeListKey = "tags";
			else for (const t of parseYamlInlineList(rawVal, true)) if (!tags.includes(t)) tags.push(t);
		} else if (key === "aliases" || key === "alias") {
			if (!rawVal) activeListKey = "aliases";
			else for (const a of parseYamlInlineList(rawVal, false)) if (!aliases.includes(a)) aliases.push(a);
		}
	}
	return {
		...title ? { title } : {},
		tags,
		aliases,
		...dateIso ? { dateIso } : {},
		...notebookName ? { notebookName } : {},
		...folderPath ? { folderPath } : {},
		...pinned !== void 0 ? { pinned } : {},
		body
	};
}
function stripMarkdownExt(fileName) {
	return fileName.replace(/\.(?:md|markdown)$/i, "").trim() || "Untitled Note";
}
/**
* Determines whether folder-tree picking works on the current platform without silently doing nothing
* (mobile browsers ignore `<input webkitdirectory>`, and cross-origin iframes throw SecurityError).
*/
function getObsidianFolderPickerCapability(env) {
	if (env?.isNativeAndroid ?? false) return "native_saf";
	let hasDirPicker = env?.hasShowDirectoryPicker;
	let inEmbeddedFrame = env?.isCrossOriginIframe;
	let isMobile = env?.isMobileBrowser;
	let supportsWebkitDir = env?.supportsWebkitDirectory;
	if (typeof window !== "undefined") {
		if (hasDirPicker === void 0) hasDirPicker = typeof window.showDirectoryPicker === "function";
		if (inEmbeddedFrame === void 0) try {
			inEmbeddedFrame = window.self !== window.top;
		} catch {
			inEmbeddedFrame = true;
		}
		if (isMobile === void 0 && typeof navigator !== "undefined") {
			const ua = navigator.userAgent || "";
			const isIpadDesktopUa = navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua);
			const isWebView = /\bwv\b|; wv\)/i.test(ua);
			isMobile = /Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua) || isIpadDesktopUa || isWebView;
		}
	}
	if (supportsWebkitDir === void 0 && typeof document !== "undefined") supportsWebkitDir = "webkitdirectory" in document.createElement("input");
	if (inEmbeddedFrame) return "iframe_blocked";
	if (isMobile) return "unsupported_mobile_web";
	if (hasDirPicker) return "directory_picker";
	if (supportsWebkitDir) return "webkitdirectory";
	return "unsupported_mobile_web";
}
function isHiddenPath(relativePath) {
	return relativePath.replace(/\\/g, "/").split("/").filter(Boolean).some((part) => part.startsWith(".") || part === "node_modules" || part === "__MACOSX");
}
function isMarkdownFileCandidate(name, mimeType) {
	if (/\.(?:md|markdown)$/i.test(name)) return true;
	if (/\.[A-Za-z0-9]{1,10}$/.test(name.trim())) return false;
	if (mimeType) {
		if (mimeType.toLowerCase().includes("markdown")) return true;
	}
	return false;
}
function isMarkdownFileName(name) {
	return /\.(?:md|markdown)$/i.test(name);
}
function isZipFileCandidate(name, mimeType) {
	if (/\.zip$/i.test(name.trim())) return true;
	if (/\.[A-Za-z0-9]{1,10}$/.test(name.trim())) return false;
	if (mimeType) {
		const lowerMime = mimeType.toLowerCase();
		if (lowerMime === "application/zip" || lowerMime === "application/x-zip-compressed" || lowerMime === "multipart/x-zip") return true;
	}
	return false;
}
var MAX_OBSIDIAN_ZIP_FILE_BYTES = MAX_OBSIDIAN_ZIP_WITH_MEDIA_BYTES;
var MAX_OBSIDIAN_ZIP_IN_MEMORY_BYTES = 536870912;
async function readFileBlobSafely(file, mimeType, options) {
	const maxBytes = options?.maxBytes ?? 26214400;
	const timeoutMs = options?.timeoutMs ?? 15e3;
	if (options?.signal?.aborted) throw new Error("Import cancelled");
	if (typeof file.size === "number" && file.size > maxBytes) throw new Error(`Attachment exceeds ${(maxBytes / 1048576).toFixed(0)} MB limit`);
	let timer;
	let abortListener;
	try {
		const readViaReader = () => new Promise((resolve, reject) => {
			if (typeof FileReader === "undefined") {
				reject(/* @__PURE__ */ new Error("FileReader unavailable"));
				return;
			}
			const reader = new FileReader();
			reader.onload = () => {
				if (reader.result instanceof ArrayBuffer) resolve(reader.result);
				else reject(/* @__PURE__ */ new Error("Failed to read attachment bytes"));
			};
			reader.onerror = () => reject(reader.error ?? /* @__PURE__ */ new Error(`Failed to read ${file.name || "attachment"}`));
			reader.onabort = () => reject(/* @__PURE__ */ new Error("Import cancelled"));
			reader.readAsArrayBuffer(file);
		});
		const racers = [(async () => {
			if (typeof file.arrayBuffer === "function") try {
				return await file.arrayBuffer();
			} catch {
				return await readViaReader();
			}
			if (typeof FileReader !== "undefined") return await readViaReader();
			return await new Response(file).arrayBuffer();
		})(), new Promise((_, reject) => {
			timer = setTimeout(() => {
				reject(/* @__PURE__ */ new Error(`Timed out reading ${file.name || "attachment"}`));
			}, timeoutMs);
		})];
		if (options?.signal) {
			const sig = options.signal;
			racers.push(new Promise((_, reject) => {
				abortListener = () => reject(/* @__PURE__ */ new Error("Import cancelled"));
				if (sig.aborted) abortListener();
				else sig.addEventListener("abort", abortListener, { once: true });
			}));
		}
		const buf = await Promise.race(racers);
		if (buf.byteLength > maxBytes) throw new Error(`Attachment exceeds ${(maxBytes / 1048576).toFixed(0)} MB limit`);
		return new Blob([buf], { type: mimeType });
	} finally {
		if (timer !== void 0) clearTimeout(timer);
		if (options?.signal && abortListener) options.signal.removeEventListener("abort", abortListener);
	}
}
async function readViaFileReader(file) {
	return await new Promise((resolve, reject) => {
		if (typeof FileReader === "undefined") {
			reject(/* @__PURE__ */ new Error("FileReader unavailable"));
			return;
		}
		const reader = new FileReader();
		reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
		reader.onerror = () => reject(reader.error ?? /* @__PURE__ */ new Error(`Failed to read ${file.name || "file"}`));
		reader.onabort = () => reject(/* @__PURE__ */ new Error("File read aborted"));
		reader.readAsText(file, "utf-8");
	});
}
async function readFileTextSafely(file, options) {
	const maxBytes = options?.maxBytes ?? 2097152;
	const timeoutMs = options?.timeoutMs ?? 4e3;
	if (options?.signal?.aborted) throw new Error("Import cancelled");
	if (typeof file.size === "number" && file.size > maxBytes) throw new Error(`Markdown file exceeds ${(maxBytes / 1048576).toFixed(0)} MB limit`);
	let timer;
	let abortListener;
	try {
		const racers = [(async () => {
			if (typeof file.text === "function") try {
				return await file.text();
			} catch {
				return await readViaFileReader(file);
			}
			if (typeof FileReader !== "undefined") return await readViaFileReader(file);
			return await new Response(file).text();
		})(), new Promise((_, reject) => {
			timer = setTimeout(() => {
				reject(/* @__PURE__ */ new Error(`Timed out reading ${file.name || "file"}`));
			}, timeoutMs);
		})];
		if (options?.signal) {
			const sig = options.signal;
			racers.push(new Promise((_, reject) => {
				abortListener = () => reject(/* @__PURE__ */ new Error("Import cancelled"));
				if (sig.aborted) abortListener();
				else sig.addEventListener("abort", abortListener, { once: true });
			}));
		}
		const raw = await Promise.race(racers);
		return raw.startsWith("﻿") ? raw.slice(1) : raw;
	} finally {
		if (timer !== void 0) clearTimeout(timer);
		if (options?.signal && abortListener) options.signal.removeEventListener("abort", abortListener);
	}
}
/**
* Normalizes browser `FileList` (either from `<input webkitdirectory>` or multi-`.md` file picker)
* into clean Markdown entries while counting hidden (`.obsidian/`, `.trash/`) & binary files,
* and tolerating individual unreadable/stalled files without hanging the UI thread.
*/
async function readObsidianFilesFromFileList(fileList, options) {
	const rawFiles = Array.from(fileList);
	const candidateFiles = [];
	const markdownFiles = [];
	const mediaFiles = [];
	let skippedBinaryCount = 0;
	let skippedHiddenCount = 0;
	let skippedErrorCount = 0;
	let detectedVaultName = "";
	for (const file of rawFiles) {
		const segments = (file.webkitRelativePath || file.name).replace(/\\/g, "/").split("/").filter(Boolean);
		const vaultCandidate = segments.length > 1 ? segments[0] : "";
		if (!detectedVaultName && vaultCandidate) detectedVaultName = vaultCandidate;
		if (isHiddenPath(segments.length > 1 ? segments.slice(1).join("/") : file.name)) {
			skippedHiddenCount += 1;
			continue;
		}
		candidateFiles.push(file);
		if (candidateFiles.length >= 3e3) break;
	}
	const total = candidateFiles.length;
	const batchSize = Math.max(1, Math.min(8, options?.concurrency ?? 4));
	let processed = 0;
	for (let start = 0; start < total; start += batchSize) {
		if (options?.signal?.aborted) throw new Error("Import cancelled");
		const batch = candidateFiles.slice(start, Math.min(total, start + batchSize));
		const batchResults = await Promise.all(batch.map(async (file) => {
			const segments = (file.webkitRelativePath || file.name).replace(/\\/g, "/").split("/").filter(Boolean);
			const vaultCandidate = segments.length > 1 ? segments[0] : "";
			const innerPath = segments.length > 1 ? segments.slice(1).join("/") : file.name;
			if (!isMarkdownFileCandidate(file.name, file.type)) {
				const mediaClass = classifyNoteMediaFile(file.name, file.type);
				if (!mediaClass) return {
					kind: "binary",
					vaultCandidate
				};
				try {
					const blob = await readFileBlobSafely(file, mediaClass.mimeType, {
						timeoutMs: options?.timeoutMs ? Math.max(options.timeoutMs, 8e3) : void 0,
						maxBytes: MAX_NOTE_MEDIA_FILE_BYTES,
						signal: options?.signal
					});
					return {
						kind: "media",
						vaultCandidate,
						entry: {
							relativePath: innerPath,
							name: file.name,
							kind: mediaClass.kind,
							mimeType: mediaClass.mimeType,
							sizeBytes: blob.size,
							lastModified: file.lastModified || Date.now(),
							blob
						}
					};
				} catch {
					return {
						kind: "error",
						vaultCandidate
					};
				}
			}
			try {
				const content = await readFileTextSafely(file, {
					timeoutMs: options?.timeoutMs,
					maxBytes: options?.maxFileBytes,
					signal: options?.signal
				});
				const normalizedName = isMarkdownFileName(file.name) ? file.name : `${file.name || "Imported Note"}.md`;
				return {
					kind: "markdown",
					vaultCandidate,
					entry: {
						relativePath: isMarkdownFileName(innerPath) ? innerPath : `${innerPath || "Imported Note"}.md`,
						name: normalizedName,
						content,
						lastModified: file.lastModified || Date.now()
					}
				};
			} catch {
				return {
					kind: "error",
					vaultCandidate
				};
			}
		}));
		for (const item of batchResults) {
			if (!detectedVaultName && item.vaultCandidate) detectedVaultName = item.vaultCandidate;
			if (item.kind === "binary") skippedBinaryCount += 1;
			else if (item.kind === "error") skippedErrorCount += 1;
			else if (item.kind === "media") mediaFiles.push(item.entry);
			else markdownFiles.push(item.entry);
		}
		processed += batch.length;
		options?.onProgress?.(processed, total);
		if (processed < total) await new Promise((resolve) => setTimeout(resolve, 0));
	}
	return {
		vaultName: detectedVaultName || "Imported Obsidian Vault",
		markdownFiles,
		mediaFiles,
		skippedBinaryCount,
		skippedHiddenCount,
		skippedErrorCount
	};
}
/**
* Walks a picked `FileSystemDirectoryHandle` recursively (Chrome / Android Chromium / Edge),
* collecting Markdown notes and supported embedded media attachments while skipping `.obsidian`, `.trash`, `.git`.
*/
async function readObsidianDirectoryHandle(rootHandle, options) {
	const markdownFiles = [];
	const mediaFiles = [];
	let skippedBinaryCount = 0;
	let skippedHiddenCount = 0;
	let skippedErrorCount = 0;
	let visitedCount = 0;
	async function walk(dirHandle, prefix, depth) {
		if (depth > 12 || markdownFiles.length + mediaFiles.length >= 3e3) return;
		const iterable = dirHandle;
		for await (const entry of iterable.values()) {
			if (markdownFiles.length + mediaFiles.length >= 3e3) break;
			if (entry.name.startsWith(".")) {
				skippedHiddenCount += 1;
				continue;
			}
			const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
			if (entry.kind === "directory") await walk(entry, relPath, depth + 1);
			else if (entry.kind === "file") {
				if (!isMarkdownFileName(entry.name)) {
					const mediaClass = classifyNoteMediaFile(entry.name);
					if (!mediaClass) {
						skippedBinaryCount += 1;
						continue;
					}
					try {
						const file = await entry.getFile();
						const blob = await readFileBlobSafely(file, mediaClass.mimeType, {
							timeoutMs: options?.timeoutMs ? Math.max(options.timeoutMs, 8e3) : void 0,
							maxBytes: MAX_NOTE_MEDIA_FILE_BYTES
						});
						mediaFiles.push({
							relativePath: relPath,
							name: file.name,
							kind: mediaClass.kind,
							mimeType: mediaClass.mimeType,
							sizeBytes: blob.size,
							lastModified: file.lastModified || Date.now(),
							blob
						});
						visitedCount += 1;
						if (visitedCount % 12 === 0) {
							options?.onProgress?.(markdownFiles.length + mediaFiles.length);
							await new Promise((resolve) => setTimeout(resolve, 0));
						}
					} catch {
						skippedErrorCount += 1;
					}
					continue;
				}
				try {
					const file = await entry.getFile();
					const content = await readFileTextSafely(file, {
						timeoutMs: options?.timeoutMs,
						maxBytes: options?.maxFileBytes
					});
					markdownFiles.push({
						relativePath: relPath,
						name: file.name,
						content,
						lastModified: file.lastModified || Date.now()
					});
					visitedCount += 1;
					if (visitedCount % 12 === 0) {
						options?.onProgress?.(markdownFiles.length + mediaFiles.length);
						await new Promise((resolve) => setTimeout(resolve, 0));
					}
				} catch {
					skippedErrorCount += 1;
				}
			}
		}
	}
	await walk(rootHandle, "", 0);
	options?.onProgress?.(markdownFiles.length + mediaFiles.length);
	return {
		vaultName: rootHandle.name || "Imported Obsidian Vault",
		markdownFiles,
		mediaFiles,
		skippedBinaryCount,
		skippedHiddenCount,
		skippedErrorCount
	};
}
function rewriteImportedNoteMediaLinks(markdown, noteFolderSegments, mediaList) {
	if (!markdown || mediaList.length === 0) return markdown;
	let out = markdown.replace(/!\[\[([^[\]\n]+?)\]\]/g, (full, rawInner) => {
		const inner = rawInner.trim();
		if (!inner) return full;
		const pipeIdx = inner.indexOf("|");
		const rawTarget = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
		const tailRaw = pipeIdx >= 0 ? inner.slice(pipeIdx + 1).trim() : "";
		if (!rawTarget) return full;
		const resolved = resolveAttachmentTarget(rawTarget, mediaList, noteFolderSegments);
		if (!resolved) return full;
		const dims = tailRaw ? parseObsidianEmbedDimensions(tailRaw) : {};
		const sizeSuffix = dims.width ? dims.height ? `|${dims.width}x${dims.height}` : `|${dims.width}` : "";
		const safeLabel = `${dims.caption || resolved.meta.fileName}${sizeSuffix}`.replace(/[\[\]\r\n]/g, " ").trim();
		const pageFrag = resolved.meta.kind === "pdf" && resolved.pageNumber ? `#page=${resolved.pageNumber}` : "";
		return `![${safeLabel}](vade-media://${resolved.meta.id}${pageFrag})`;
	});
	out = out.replace(/!\[([^\]\n]*)\]\(([^)\n]+)\)/g, (full, alt, rawHref) => {
		const trimmedHref = rawHref.trim();
		if (/^vade-media:\/\//i.test(trimmedHref) || /^https?:\/\//i.test(trimmedHref)) return full;
		const resolved = resolveAttachmentTarget(trimmedHref, mediaList, noteFolderSegments);
		if (!resolved) return full;
		const pageFrag = resolved.meta.kind === "pdf" && resolved.pageNumber ? `#page=${resolved.pageNumber}` : "";
		return `![${alt.trim() || resolved.meta.fileName}](vade-media://${resolved.meta.id}${pageFrag})`;
	});
	return out;
}
/**
* Pure planner converting Obsidian Markdown vault entries and attachment media files into
* Vade notebooks, recursively nested folders, media assets, and study notes with duplicate resolution.
*/
function planObsidianVaultImport(params) {
	const nowMs = params.nowMs ?? Date.now();
	const duplicateMode = params.duplicateResolution ?? "skip";
	const structureMode = params.structureMode ?? "preserve_folders";
	const fallbackName = (params.fallbackNotebookName || "Imported Obsidian Vault").trim();
	const notebooksByName = /* @__PURE__ */ new Map();
	for (const nb of params.existingNotebooks) notebooksByName.set(nb.name.trim().toLowerCase(), nb);
	const notebooksToCreate = [];
	let colorCursor = params.existingNotebooks.length;
	const ensureNotebook = (rawName) => {
		const clean = rawName.trim() || fallbackName;
		const key = clean.toLowerCase();
		const existing = notebooksByName.get(key);
		if (existing) return existing;
		const created = {
			id: createVaultEntityId("nb"),
			name: clean,
			color: NOTEBOOK_COLOR_ORDER[colorCursor % NOTEBOOK_COLOR_ORDER.length],
			createdAt: nowMs,
			updatedAt: nowMs
		};
		colorCursor += 1;
		notebooksByName.set(key, created);
		notebooksToCreate.push(created);
		return created;
	};
	const folderByCompositeKey = /* @__PURE__ */ new Map();
	for (const folder of params.existingFolders) {
		const key = `${folder.notebookId ?? ""}::${folder.parentId ?? ""}::${folder.name.trim().toLowerCase()}`;
		folderByCompositeKey.set(key, folder);
	}
	const foldersToCreate = [];
	const ensureFolderChain = (notebookId, segments) => {
		let parentId;
		for (const seg of segments) {
			const cleanName = seg.trim();
			if (!cleanName) continue;
			const key = `${notebookId}::${parentId ?? ""}::${cleanName.toLowerCase()}`;
			let folder = folderByCompositeKey.get(key);
			if (!folder) {
				folder = {
					id: createVaultEntityId("fld"),
					name: cleanName,
					notebookId,
					...parentId ? { parentId } : {},
					createdAt: nowMs,
					updatedAt: nowMs
				};
				folderByCompositeKey.set(key, folder);
				foldersToCreate.push(folder);
			}
			parentId = folder.id;
		}
		return parentId;
	};
	const existingNoteByLocationAndTitle = /* @__PURE__ */ new Map();
	const existingNoteByScopedTitle = /* @__PURE__ */ new Map();
	const existingNoteByTitle = /* @__PURE__ */ new Map();
	for (const note of params.existingNotes) {
		const normTitle = normalizeNoteTitleKey(note.title);
		if (!normTitle) continue;
		existingNoteByLocationAndTitle.set(`${note.notebookId ?? ""}::${note.folderId ?? ""}::${normTitle}`, note);
		existingNoteByScopedTitle.set(`${note.notebookId ?? ""}::${normTitle}`, note);
		if (!existingNoteByTitle.has(normTitle)) existingNoteByTitle.set(normTitle, note);
	}
	const existingMedia = params.existingMedia ?? [];
	const existingMediaByVaultPath = /* @__PURE__ */ new Map();
	for (const m of existingMedia) if (m.vaultPath) existingMediaByVaultPath.set(normalizeAttachmentLookupPath(m.vaultPath), m);
	const mediaToSave = [];
	const importedMediaMetas = [];
	const replacedMediaIds = /* @__PURE__ */ new Set();
	for (const mf of params.mediaFiles ?? []) {
		if (isHiddenPath(mf.relativePath)) continue;
		const normVaultPath = normalizeAttachmentLookupPath(mf.relativePath);
		const incomingSize = mf.sizeBytes || mf.blob.size;
		const existingMatch = duplicateMode !== "copy" && normVaultPath ? existingMediaByVaultPath.get(normVaultPath) : void 0;
		if (existingMatch) {
			const sameSize = existingMatch.sizeBytes === incomingSize;
			const isSkip = duplicateMode === "skip";
			const isUnchangedUpdate = duplicateMode === "update_newer" && sameSize && (!mf.lastModified || mf.lastModified <= existingMatch.createdAt);
			if (isSkip || isUnchangedUpdate) continue;
			replacedMediaIds.add(existingMatch.id);
		}
		const meta = {
			id: existingMatch?.id || createNoteMediaId(),
			kind: mf.kind,
			fileName: sanitizeNoteMediaFileName(mf.name, mf.kind, mf.mimeType),
			mimeType: mf.mimeType,
			sizeBytes: incomingSize,
			createdAt: Number.isFinite(mf.lastModified) && mf.lastModified > 0 ? mf.lastModified : nowMs,
			vaultPath: mf.relativePath
		};
		mediaToSave.push({
			meta,
			blob: mf.blob
		});
		importedMediaMetas.push(meta);
	}
	const allAvailableMedia = [...importedMediaMetas, ...existingMedia.filter((m) => !replacedMediaIds.has(m.id))];
	const notesToCreate = [];
	const notesToUpdate = [];
	const updatedNoteIds = /* @__PURE__ */ new Set();
	const touchedNotebookNames = /* @__PURE__ */ new Set();
	let skippedDuplicateCount = 0;
	let skippedEmptyCount = 0;
	for (const entry of params.entries) {
		if (isHiddenPath(entry.relativePath) || !isMarkdownFileName(entry.name)) continue;
		const parsed = parseObsidianFrontmatter(entry.content);
		const bodyTrimmed = parsed.body.trim();
		const rawFileBase = stripMarkdownExt(entry.name);
		const title = (parsed.title || rawFileBase).trim();
		if (!title && !bodyTrimmed) {
			skippedEmptyCount += 1;
			continue;
		}
		const relParts = entry.relativePath.replace(/\\/g, "/").split("/").filter(Boolean);
		const dirParts = relParts.length > 1 ? relParts.slice(0, -1) : [];
		let targetNotebookName;
		let folderSegments = [];
		if (structureMode === "top_dir_as_notebook") {
			targetNotebookName = parsed.notebookName || dirParts[0] || fallbackName;
			if (parsed.folderPath) folderSegments = parsed.folderPath.split("/").map((s) => s.trim()).filter(Boolean);
			else if (!parsed.notebookName && dirParts.length > 1) folderSegments = dirParts.slice(1);
			else if (parsed.notebookName && dirParts.length > 0) folderSegments = dirParts;
		} else {
			targetNotebookName = parsed.notebookName || fallbackName;
			if (parsed.folderPath) folderSegments = parsed.folderPath.split("/").map((s) => s.trim()).filter(Boolean);
			else if (dirParts.length > 0) folderSegments = dirParts;
		}
		const notebook = ensureNotebook(targetNotebookName);
		touchedNotebookNames.add(notebook.name);
		const folderId = ensureFolderChain(notebook.id, folderSegments);
		const fileTimestamp = Number.isFinite(entry.lastModified) && entry.lastModified > 0 ? entry.lastModified : nowMs;
		const inferredDailyIso = parsed.dateIso ?? (ISO_DATE_RE.test(title) ? title : void 0);
		const isDailyNote = Boolean(inferredDailyIso);
		let finalContent = bodyTrimmed;
		const firstLineBreak = finalContent.indexOf("\n");
		const firstLine = (firstLineBreak >= 0 ? finalContent.slice(0, firstLineBreak) : finalContent).trim();
		if (firstLine.startsWith("# ") && normalizeNoteTitleKey(firstLine.slice(2)) === normalizeNoteTitleKey(title)) finalContent = (firstLineBreak >= 0 ? finalContent.slice(firstLineBreak + 1) : "").trimStart();
		if (allAvailableMedia.length > 0) finalContent = rewriteImportedNoteMediaLinks(finalContent, dirParts, allAvailableMedia);
		const mergedTags = mergeTagsWithInlineContent(parsed.tags, finalContent);
		const normTitle = normalizeNoteTitleKey(title);
		const existingMatch = existingNoteByLocationAndTitle.get(`${notebook.id}::${folderId ?? ""}::${normTitle}`) ?? (!folderId ? existingNoteByScopedTitle.get(`${notebook.id}::${normTitle}`) ?? existingNoteByTitle.get(normTitle) : void 0);
		if (existingMatch && duplicateMode === "skip") {
			skippedDuplicateCount += 1;
			continue;
		}
		if (existingMatch && duplicateMode === "update_newer") {
			if (fileTimestamp <= existingMatch.updatedAt) {
				skippedDuplicateCount += 1;
				continue;
			}
			if (!updatedNoteIds.has(existingMatch.id)) {
				const updated = {
					...existingMatch,
					title,
					content: finalContent,
					notebookId: existingMatch.notebookId ?? notebook.id,
					...folderId ? { folderId } : existingMatch.folderId ? { folderId: existingMatch.folderId } : {},
					tags: Array.from(/* @__PURE__ */ new Set([...existingMatch.tags, ...mergedTags])),
					...parsed.pinned !== void 0 ? { pinned: parsed.pinned } : {},
					...inferredDailyIso ? {
						isDailyNote: true,
						dailyDateIso: inferredDailyIso
					} : {},
					updatedAt: Math.max(fileTimestamp, nowMs)
				};
				notesToUpdate.push(updated);
				updatedNoteIds.add(existingMatch.id);
			}
			continue;
		}
		const uniqueTitle = existingMatch && duplicateMode === "copy" ? `${title} (Imported)` : title;
		const createdNote = {
			id: createVaultEntityId("note"),
			title: uniqueTitle,
			content: finalContent,
			notebookId: notebook.id,
			...folderId ? { folderId } : {},
			tags: mergedTags,
			bookCitations: [],
			...isDailyNote ? {
				isDailyNote: true,
				dailyDateIso: inferredDailyIso
			} : {},
			pinned: Boolean(parsed.pinned),
			createdAt: fileTimestamp,
			updatedAt: fileTimestamp
		};
		notesToCreate.push(createdNote);
		const createdNormTitle = normalizeNoteTitleKey(uniqueTitle);
		existingNoteByLocationAndTitle.set(`${notebook.id}::${folderId ?? ""}::${createdNormTitle}`, createdNote);
		if (!folderId) {
			existingNoteByScopedTitle.set(`${notebook.id}::${createdNormTitle}`, createdNote);
			if (!existingNoteByTitle.has(createdNormTitle)) existingNoteByTitle.set(createdNormTitle, createdNote);
		}
	}
	return {
		notebooksToCreate,
		foldersToCreate,
		notesToCreate,
		notesToUpdate,
		mediaToSave,
		skippedDuplicateCount,
		skippedEmptyCount,
		totalMarkdownFiles: params.entries.length,
		previewSummary: {
			notebookNames: Array.from(touchedNotebookNames),
			folderCount: foldersToCreate.length,
			newNoteCount: notesToCreate.length,
			updatedNoteCount: notesToUpdate.length,
			attachmentCount: mediaToSave.length
		}
	};
}
function normalizeArchiveEntryPath(rawPath) {
	const normalized = rawPath.replace(/\\/g, "/").trim();
	if (!normalized || normalized.endsWith("/")) return null;
	const parts = normalized.split("/").filter((seg) => seg !== "" && seg !== ".");
	if (parts.length === 0) return null;
	if (parts.some((seg) => seg === "..")) return null;
	return parts.join("/");
}
function isArchiveSystemHiddenPath(normPath) {
	const parts = normPath.split("/");
	if (parts[0] === "__MACOSX") return true;
	return parts.some((part) => part.startsWith(".") || part === "node_modules" || part === "__MACOSX");
}
function stripZipExt(fileName) {
	return fileName.replace(/\.zip$/i, "").trim() || "Imported Obsidian Vault";
}
async function readBlobBytesSafely(blob, label, options) {
	const maxBytes = options?.maxBytes ?? 536870912;
	const timeoutMs = options?.timeoutMs ?? 15e3;
	if (options?.signal?.aborted) throw new Error("Import cancelled");
	if (typeof blob.size === "number" && blob.size > maxBytes) throw new Error(`Vault archive exceeds ${(maxBytes / 1048576).toFixed(0)} MB limit.`);
	let timer;
	let abortListener;
	try {
		const readViaBufferReader = () => new Promise((resolve, reject) => {
			if (typeof FileReader === "undefined") {
				reject(/* @__PURE__ */ new Error("FileReader unavailable"));
				return;
			}
			const reader = new FileReader();
			reader.onload = () => {
				if (reader.result instanceof ArrayBuffer) resolve(reader.result);
				else reject(/* @__PURE__ */ new Error("Failed to read archive bytes"));
			};
			reader.onerror = () => reject(reader.error ?? /* @__PURE__ */ new Error(`Failed to read ${label}`));
			reader.onabort = () => reject(/* @__PURE__ */ new Error("Import cancelled"));
			reader.readAsArrayBuffer(blob);
		});
		const racers = [(async () => {
			if (typeof blob.arrayBuffer === "function") try {
				return await blob.arrayBuffer();
			} catch {
				return await readViaBufferReader();
			}
			if (typeof FileReader !== "undefined") return await readViaBufferReader();
			return await new Response(blob).arrayBuffer();
		})(), new Promise((_, reject) => {
			timer = setTimeout(() => {
				reject(/* @__PURE__ */ new Error(`Timed out reading ${label}`));
			}, timeoutMs);
		})];
		if (options?.signal) {
			const sig = options.signal;
			racers.push(new Promise((_, reject) => {
				abortListener = () => reject(/* @__PURE__ */ new Error("Import cancelled"));
				if (sig.aborted) abortListener();
				else sig.addEventListener("abort", abortListener, { once: true });
			}));
		}
		const buf = await Promise.race(racers);
		return new Uint8Array(buf);
	} finally {
		if (timer !== void 0) clearTimeout(timer);
		if (options?.signal && abortListener) options.signal.removeEventListener("abort", abortListener);
	}
}
/**
* Extracts Markdown notes and nested subfolder structure directly from an offline `.zip` archive
* (mobile browsers, iframes, desktop, and Android), skipping `.obsidian`, `__MACOSX`, and binaries
* before decompression.
*/
async function readObsidianZipBytes(zipBytes, archiveFileName = "Obsidian Vault.zip", options) {
	if (options?.signal?.aborted) throw new Error("Import cancelled");
	if (zipBytes.byteLength === 0) throw new Error("Selected .zip archive is empty.");
	if (zipBytes.byteLength > 536870912) throw new Error(`Vault archive exceeds ${(MAX_OBSIDIAN_ZIP_IN_MEMORY_BYTES / 1048576).toFixed(0)} MB in-memory limit.`);
	const maxFileBytes = options?.maxFileBytes ?? 2097152;
	const maxFiles = options?.maxFiles ?? 3e3;
	let skippedBinaryCount = 0;
	let skippedHiddenCount = 0;
	let skippedErrorCount = 0;
	let acceptedCount = 0;
	const entryMetaByRawName = /* @__PURE__ */ new Map();
	let unzipped;
	try {
		unzipped = unzipSync(zipBytes, { filter: (info) => {
			const norm = normalizeArchiveEntryPath(info.name);
			if (!norm) return false;
			if (isArchiveSystemHiddenPath(norm)) {
				skippedHiddenCount += 1;
				return false;
			}
			const parts = norm.split("/");
			const baseName = parts[parts.length - 1] || "";
			const isMd = isMarkdownFileName(baseName);
			const mediaClass = isMd ? null : classifyNoteMediaFile(baseName);
			if (!isMd && !mediaClass) {
				skippedBinaryCount += 1;
				return false;
			}
			const entryLimit = isMd ? maxFileBytes : MAX_NOTE_MEDIA_FILE_BYTES;
			if (typeof info.originalSize === "number" && info.originalSize > entryLimit) {
				skippedErrorCount += 1;
				return false;
			}
			if (acceptedCount >= maxFiles) return false;
			acceptedCount += 1;
			const mtimeMs = info.mtime instanceof Date && Number.isFinite(info.mtime.getTime()) ? info.mtime.getTime() : Date.now();
			entryMetaByRawName.set(info.name, {
				normPath: norm,
				mtimeMs,
				entryType: isMd ? "markdown" : "media",
				...mediaClass ? { mediaClass } : {}
			});
			return true;
		} });
	} catch {
		throw new Error("Could not open this .zip archive. Make sure it is a valid, unencrypted .zip file.");
	}
	const resolvedList = Object.entries(unzipped).map(([rawName, bytes]) => {
		const meta = entryMetaByRawName.get(rawName);
		const normPath = meta?.normPath ?? normalizeArchiveEntryPath(rawName);
		if (!normPath) return null;
		return {
			normPath,
			bytes,
			mtimeMs: meta?.mtimeMs ?? Date.now(),
			entryType: meta?.entryType ?? (isMarkdownFileName(normPath) ? "markdown" : "media"),
			mediaClass: meta?.mediaClass ?? classifyNoteMediaFile(normPath) ?? void 0
		};
	}).filter((item) => item !== null);
	let commonRoot = "";
	if (resolvedList.length > 0) {
		const firstParts = resolvedList[0].normPath.split("/");
		if (firstParts.length >= 2) {
			const candidateRoot = firstParts[0];
			if (resolvedList.every((item) => {
				const segs = item.normPath.split("/");
				return segs.length >= 2 && segs[0] === candidateRoot;
			})) commonRoot = candidateRoot;
		}
	}
	const markdownFiles = [];
	const mediaFiles = [];
	const total = resolvedList.length;
	const decodeBatchSize = 40;
	for (let start = 0; start < total; start += decodeBatchSize) {
		if (options?.signal?.aborted) throw new Error("Import cancelled");
		const end = Math.min(total, start + decodeBatchSize);
		for (let i = start; i < end; i++) {
			const item = resolvedList[i];
			const segs = item.normPath.split("/");
			const innerPath = commonRoot ? segs.slice(1).join("/") : item.normPath;
			const baseName = segs[segs.length - 1] || "Untitled";
			if (item.entryType === "media" && item.mediaClass) {
				if (item.bytes.byteLength > 26214400) {
					skippedErrorCount += 1;
					continue;
				}
				const blob = new Blob([new Uint8Array(item.bytes)], { type: item.mediaClass.mimeType });
				mediaFiles.push({
					relativePath: innerPath,
					name: baseName,
					kind: item.mediaClass.kind,
					mimeType: item.mediaClass.mimeType,
					sizeBytes: item.bytes.byteLength,
					lastModified: item.mtimeMs,
					blob
				});
				continue;
			}
			if (item.bytes.byteLength > maxFileBytes) {
				skippedErrorCount += 1;
				continue;
			}
			let content = strFromU8(item.bytes);
			if (content.startsWith("﻿")) content = content.slice(1);
			markdownFiles.push({
				relativePath: innerPath,
				name: baseName || "Untitled.md",
				content,
				lastModified: item.mtimeMs
			});
		}
		options?.onProgress?.(end, total);
		if (end < total) await new Promise((resolve) => setTimeout(resolve, 0));
	}
	return {
		vaultName: commonRoot || stripZipExt(archiveFileName),
		markdownFiles,
		mediaFiles,
		skippedBinaryCount,
		skippedHiddenCount,
		skippedErrorCount
	};
}
function readZipU16LE(bytes, offset) {
	return bytes[offset] | bytes[offset + 1] << 8;
}
function readZipU32LE(bytes, offset) {
	return (bytes[offset] | bytes[offset + 1] << 8 | bytes[offset + 2] << 16 | bytes[offset + 3] << 24) >>> 0;
}
function readZipU64LE(bytes, offset) {
	return readZipU32LE(bytes, offset) + readZipU32LE(bytes, offset + 4) * 4294967296;
}
function decodeZipDosDateTime(dosTime, dosDate) {
	const year = (dosDate >> 9 & 127) + 1980;
	const month = (dosDate >> 5 & 15) - 1;
	const day = dosDate & 31;
	const hour = dosTime >> 11 & 31;
	const minute = dosTime >> 5 & 63;
	const second = (dosTime & 31) * 2;
	const ms = new Date(year, month, day, hour, minute, second).getTime();
	return Number.isFinite(ms) ? ms : Date.now();
}
var zipUtf8FatalDecoder = typeof TextDecoder !== "undefined" ? new TextDecoder("utf-8", { fatal: true }) : null;
function decodeZipEntryFilename(nameBytes, isUtf8Flag) {
	if (isUtf8Flag) return strFromU8(nameBytes);
	if (zipUtf8FatalDecoder) try {
		return zipUtf8FatalDecoder.decode(nameBytes);
	} catch {}
	return strFromU8(nameBytes, true);
}
var INVALID_ZIP_ERROR_MSG = "Could not open this .zip archive. Make sure it is a valid, unencrypted .zip file.";
var MAX_ZIP_CENTRAL_DIR_BYTES = 0x8000000;
var STREAM_ZIP_BATCH_MAX_ENTRIES = 12;
var STREAM_ZIP_BATCH_MAX_BYTES = 8388608;
var LOCAL_HEADER_PREFETCH_EXTRA = 256;
/**
* Streams an offline `.zip` vault directly from a `File` via `Blob.slice()` Central-Directory
* random access, never loading the entire compressed archive or skipped binaries/videos into RAM.
* Supports Zip64 archives up to `MAX_OBSIDIAN_ZIP_FILE_BYTES` (2 GB).
*/
async function readObsidianZipFile(file, options) {
	if (options?.signal?.aborted) throw new Error("Import cancelled");
	if (file.size === 0) throw new Error("Selected .zip archive is empty.");
	if (file.size > MAX_OBSIDIAN_ZIP_FILE_BYTES) throw new Error(`Vault archive exceeds ${(MAX_OBSIDIAN_ZIP_FILE_BYTES / 0x40000000).toFixed(0)} GB limit.`);
	if (typeof file.slice !== "function") return readObsidianZipBytes(await readBlobBytesSafely(file, file.name || "archive", {
		timeoutMs: options?.timeoutMs,
		maxBytes: MAX_OBSIDIAN_ZIP_IN_MEMORY_BYTES,
		signal: options?.signal
	}), file.name, options);
	const label = file.name || "Obsidian Vault.zip";
	const readSlice = (start, end) => readBlobBytesSafely(file.slice(start, end), label, {
		timeoutMs: options?.timeoutMs,
		maxBytes: MAX_ZIP_CENTRAL_DIR_BYTES,
		signal: options?.signal
	});
	if (file.size < 22) throw new Error(INVALID_ZIP_ERROR_MSG);
	const tailSize = Math.min(file.size, 65580);
	const tailStart = file.size - tailSize;
	const tailBytes = await readSlice(tailStart, file.size);
	let eocdPos = -1;
	for (let pos = tailBytes.length - 22; pos >= 0; pos--) if (readZipU32LE(tailBytes, pos) === 0x6054b50) {
		const commentLen = readZipU16LE(tailBytes, pos + 20);
		if (pos + 22 + commentLen <= tailBytes.length) {
			eocdPos = pos;
			break;
		}
	}
	if (eocdPos < 0) throw new Error(INVALID_ZIP_ERROR_MSG);
	let totalEntries = readZipU16LE(tailBytes, eocdPos + 10);
	let cdSize = readZipU32LE(tailBytes, eocdPos + 12);
	let cdOffset = readZipU32LE(tailBytes, eocdPos + 16);
	if (eocdPos >= 20 && readZipU32LE(tailBytes, eocdPos - 20) === 0x7064b50) {
		const zip64EocdOffset = readZipU64LE(tailBytes, eocdPos - 12);
		if (zip64EocdOffset >= 0 && zip64EocdOffset + 56 <= file.size) {
			const z64 = zip64EocdOffset >= tailStart && zip64EocdOffset + 56 <= tailStart + tailBytes.length ? tailBytes.subarray(zip64EocdOffset - tailStart, zip64EocdOffset - tailStart + 56) : await readSlice(zip64EocdOffset, zip64EocdOffset + 56);
			if (z64.length >= 56 && readZipU32LE(z64, 0) === 0x6064b50) {
				totalEntries = readZipU64LE(z64, 32);
				cdSize = readZipU64LE(z64, 40);
				cdOffset = readZipU64LE(z64, 48);
			}
		}
	}
	if (totalEntries === 0) return {
		vaultName: stripZipExt(file.name),
		markdownFiles: [],
		mediaFiles: [],
		skippedBinaryCount: 0,
		skippedHiddenCount: 0,
		skippedErrorCount: 0
	};
	if (!Number.isFinite(cdOffset) || !Number.isFinite(cdSize) || cdOffset < 0 || cdSize <= 0 || cdSize > MAX_ZIP_CENTRAL_DIR_BYTES || cdOffset + cdSize > file.size) throw new Error(INVALID_ZIP_ERROR_MSG);
	const cdBytes = await readSlice(cdOffset, cdOffset + cdSize);
	const maxFileBytes = options?.maxFileBytes ?? 2097152;
	const maxFiles = options?.maxFiles ?? 3e3;
	let skippedBinaryCount = 0;
	let skippedHiddenCount = 0;
	let skippedErrorCount = 0;
	let encryptedEntryCount = 0;
	const acceptedEntries = [];
	let cdCursor = 0;
	for (let i = 0; i < totalEntries; i++) {
		if (cdCursor + 46 > cdBytes.length || readZipU32LE(cdBytes, cdCursor) !== 33639248) throw new Error(INVALID_ZIP_ERROR_MSG);
		const flags = readZipU16LE(cdBytes, cdCursor + 8);
		const compression = readZipU16LE(cdBytes, cdCursor + 10);
		const dosTime = readZipU16LE(cdBytes, cdCursor + 12);
		const dosDate = readZipU16LE(cdBytes, cdCursor + 14);
		let compSize = readZipU32LE(cdBytes, cdCursor + 20);
		let uncompSize = readZipU32LE(cdBytes, cdCursor + 24);
		const fnLen = readZipU16LE(cdBytes, cdCursor + 28);
		const extraLen = readZipU16LE(cdBytes, cdCursor + 30);
		const commentLen = readZipU16LE(cdBytes, cdCursor + 32);
		let localHeaderOffset = readZipU32LE(cdBytes, cdCursor + 42);
		const nextCursor = cdCursor + 46 + fnLen + extraLen + commentLen;
		if (nextCursor > cdBytes.length) throw new Error(INVALID_ZIP_ERROR_MSG);
		const rawName = decodeZipEntryFilename(cdBytes.subarray(cdCursor + 46, cdCursor + 46 + fnLen), (flags & 2048) !== 0);
		if (extraLen > 0 && (uncompSize === 0xffffffff || compSize === 0xffffffff || localHeaderOffset === 0xffffffff)) {
			const extraStart = cdCursor + 46 + fnLen;
			const extraEnd = extraStart + extraLen;
			let exPos = extraStart;
			while (exPos + 4 <= extraEnd) {
				const headerId = readZipU16LE(cdBytes, exPos);
				const dataSize = readZipU16LE(cdBytes, exPos + 2);
				const fieldEnd = Math.min(extraEnd, exPos + 4 + dataSize);
				if (headerId === 1) {
					let zPos = exPos + 4;
					if (uncompSize === 0xffffffff && zPos + 8 <= fieldEnd) {
						uncompSize = readZipU64LE(cdBytes, zPos);
						zPos += 8;
					}
					if (compSize === 0xffffffff && zPos + 8 <= fieldEnd) {
						compSize = readZipU64LE(cdBytes, zPos);
						zPos += 8;
					}
					if (localHeaderOffset === 0xffffffff && zPos + 8 <= fieldEnd) localHeaderOffset = readZipU64LE(cdBytes, zPos);
					break;
				}
				exPos += 4 + dataSize;
			}
		}
		cdCursor = nextCursor;
		const norm = normalizeArchiveEntryPath(rawName);
		if (!norm) continue;
		if (isArchiveSystemHiddenPath(norm)) {
			skippedHiddenCount += 1;
			continue;
		}
		const parts = norm.split("/");
		const baseName = parts[parts.length - 1] || "";
		const isMd = isMarkdownFileName(baseName);
		const mediaClass = isMd ? null : classifyNoteMediaFile(baseName);
		if (!isMd && !mediaClass) {
			skippedBinaryCount += 1;
			continue;
		}
		if ((flags & 1) !== 0) {
			encryptedEntryCount += 1;
			skippedErrorCount += 1;
			continue;
		}
		if (compression !== 0 && compression !== 8) {
			skippedErrorCount += 1;
			continue;
		}
		if (uncompSize > (isMd ? maxFileBytes : 26214400) || compression === 8 && compSize > 0 && uncompSize > compSize * 1032 || localHeaderOffset + 30 + compSize > file.size) {
			skippedErrorCount += 1;
			continue;
		}
		if (acceptedEntries.length >= maxFiles) continue;
		acceptedEntries.push({
			normPath: norm,
			compression,
			mtimeMs: decodeZipDosDateTime(dosTime, dosDate),
			compSize,
			uncompSize,
			localHeaderOffset,
			entryType: isMd ? "markdown" : "media",
			...mediaClass ? { mediaClass } : {}
		});
	}
	if (acceptedEntries.length === 0 && encryptedEntryCount > 0) throw new Error(INVALID_ZIP_ERROR_MSG);
	let commonRoot = "";
	if (acceptedEntries.length > 0) {
		const firstParts = acceptedEntries[0].normPath.split("/");
		if (firstParts.length >= 2) {
			const candidateRoot = firstParts[0];
			if (acceptedEntries.every((item) => {
				const segs = item.normPath.split("/");
				return segs.length >= 2 && segs[0] === candidateRoot;
			})) commonRoot = candidateRoot;
		}
	}
	const sortedEntries = [...acceptedEntries].sort((a, b) => a.localHeaderOffset - b.localHeaderOffset);
	const markdownFiles = [];
	const mediaFiles = [];
	const total = sortedEntries.length;
	let processed = 0;
	let cursor = 0;
	while (cursor < total) {
		if (options?.signal?.aborted) throw new Error("Import cancelled");
		const batch = [];
		let batchEstimatedBytes = 0;
		while (cursor < total && batch.length < STREAM_ZIP_BATCH_MAX_ENTRIES) {
			const next = sortedEntries[cursor];
			const est = next.compSize + next.uncompSize;
			if (batch.length > 0 && batchEstimatedBytes + est > STREAM_ZIP_BATCH_MAX_BYTES) break;
			batch.push(next);
			batchEstimatedBytes += est;
			cursor += 1;
		}
		const batchResults = await Promise.all(batch.map(async (entry) => {
			try {
				const singleReadEnd = Math.min(file.size, entry.localHeaderOffset + 30 + LOCAL_HEADER_PREFETCH_EXTRA + entry.compSize);
				const prefetched = await readSlice(entry.localHeaderOffset, singleReadEnd);
				if (prefetched.length < 30 || readZipU32LE(prefetched, 0) !== 67324752) return { ok: false };
				const lfnLen = readZipU16LE(prefetched, 26);
				const lexLen = readZipU16LE(prefetched, 28);
				const dataOffset = 30 + lfnLen + lexLen;
				let compressed;
				if (entry.compSize === 0) compressed = /* @__PURE__ */ new Uint8Array(0);
				else if (dataOffset + entry.compSize <= prefetched.length) compressed = prefetched.subarray(dataOffset, dataOffset + entry.compSize);
				else {
					const absDataStart = entry.localHeaderOffset + dataOffset;
					if (absDataStart + entry.compSize > file.size) return { ok: false };
					compressed = await readSlice(absDataStart, absDataStart + entry.compSize);
				}
				let uncompressed;
				if (entry.compression === 0) uncompressed = compressed;
				else if (entry.compSize === 0 && entry.uncompSize === 0) uncompressed = /* @__PURE__ */ new Uint8Array(0);
				else try {
					uncompressed = entry.uncompSize > 0 ? inflateSync(compressed, { out: new Uint8Array(entry.uncompSize) }) : inflateSync(compressed);
				} catch {
					uncompressed = inflateSync(compressed);
				}
				const entryLimit = entry.entryType === "markdown" ? maxFileBytes : MAX_NOTE_MEDIA_FILE_BYTES;
				if (uncompressed.byteLength > entryLimit) return { ok: false };
				const segs = entry.normPath.split("/");
				const innerPath = commonRoot ? segs.slice(1).join("/") : entry.normPath;
				const baseName = segs[segs.length - 1] || "Untitled";
				if (entry.entryType === "media" && entry.mediaClass) {
					const blob = new Blob([new Uint8Array(uncompressed)], { type: entry.mediaClass.mimeType });
					return {
						ok: true,
						type: "media",
						entry: {
							relativePath: innerPath,
							name: baseName,
							kind: entry.mediaClass.kind,
							mimeType: entry.mediaClass.mimeType,
							sizeBytes: blob.size,
							lastModified: entry.mtimeMs,
							blob
						}
					};
				}
				let content = strFromU8(uncompressed);
				if (content.startsWith("﻿")) content = content.slice(1);
				return {
					ok: true,
					type: "markdown",
					entry: {
						relativePath: innerPath,
						name: baseName || "Untitled.md",
						content,
						lastModified: entry.mtimeMs
					}
				};
			} catch {
				return { ok: false };
			}
		}));
		for (const res of batchResults) if (!res.ok) skippedErrorCount += 1;
		else if (res.type === "media") mediaFiles.push(res.entry);
		else markdownFiles.push(res.entry);
		processed += batch.length;
		options?.onProgress?.(processed, total);
		if (cursor < total) await new Promise((resolve) => setTimeout(resolve, 0));
	}
	return {
		vaultName: commonRoot || stripZipExt(file.name),
		markdownFiles,
		mediaFiles,
		skippedBinaryCount,
		skippedHiddenCount,
		skippedErrorCount
	};
}
function sanitizeArchiveSegment(raw, fallback = "Untitled") {
	const cleaned = raw.trim().replace(/[\\/:*?"<>|\u0000-\u001F]+/g, "-").replace(/\.+$/g, "").replace(/\s+/g, " ").slice(0, 80).trim();
	if (!cleaned || cleaned === "." || cleaned === "..") return fallback;
	return cleaned;
}
/**
* Serializes study notes and referenced offline media attachments into an Obsidian-compatible
* `.zip` vault preserving Notebook -> Subfolder -> `<Note Title>.md`, `attachments/*`,
* rewritten relative media links, frontmatter, tags, and wikilinks.
*/
async function buildObsidianVaultZipBytes(params) {
	const rootFolder = sanitizeArchiveSegment(params.rootFolderName || "Vade Study Vault", "Vade Study Vault");
	const notebooksById = new Map(params.notebooks.map((nb) => [nb.id, nb]));
	const zipFiles = {};
	const usedNotePaths = /* @__PURE__ */ new Set();
	const usedAttachmentPaths = /* @__PURE__ */ new Set();
	const archiveRelPathByMediaId = /* @__PURE__ */ new Map();
	const referencedMediaById = /* @__PURE__ */ new Map();
	const uniqueFolderPaths = /* @__PURE__ */ new Set();
	const mediaList = params.noteMediaMeta ?? [];
	const getArchivePathForMedia = (meta) => {
		const existing = archiveRelPathByMediaId.get(meta.id);
		if (existing) return existing;
		const cleanName = sanitizeNoteMediaFileName(meta.fileName, meta.kind, meta.mimeType);
		const dotIdx = cleanName.lastIndexOf(".");
		const stem = dotIdx > 0 ? cleanName.slice(0, dotIdx) : cleanName;
		const ext = dotIdx > 0 ? cleanName.slice(dotIdx) : "";
		let candidate = `attachments/${cleanName}`;
		let collision = 2;
		while (usedAttachmentPaths.has(candidate.toLowerCase())) {
			candidate = `attachments/${stem} (${collision})${ext}`;
			collision += 1;
		}
		usedAttachmentPaths.add(candidate.toLowerCase());
		archiveRelPathByMediaId.set(meta.id, candidate);
		return candidate;
	};
	for (const note of params.notes) {
		const topFolder = sanitizeArchiveSegment((note.notebookId ? notebooksById.get(note.notebookId)?.name : note.isDailyNote ? "Daily Study Logs" : "Unfiled") || "Unfiled", "Unfiled");
		const subFolders = getFolderBreadcrumbPath(note.folderId, params.folders).map((seg) => sanitizeArchiveSegment(seg, "Folder"));
		const dirPath = [
			rootFolder,
			topFolder,
			...subFolders
		].join("/");
		uniqueFolderPaths.add(`${topFolder}${subFolders.length > 0 ? `/${subFolders.join("/")}` : ""}`);
		const baseFile = toSafeMarkdownFileName(note.title || "Untitled Note", "Untitled Note");
		const stem = baseFile.replace(/\.md$/i, "");
		let candidatePath = `${dirPath}/${baseFile}`;
		let collisionIdx = 2;
		while (usedNotePaths.has(candidatePath.toLowerCase())) {
			candidatePath = `${dirPath}/${stem} (${collisionIdx}).md`;
			collisionIdx += 1;
		}
		usedNotePaths.add(candidatePath.toLowerCase());
		let markdown = exportStudyNoteToMarkdown(note, {
			notebooks: params.notebooks,
			folders: params.folders
		});
		if (mediaList.length > 0) {
			const rewritten = rewriteMarkdownMediaForArchiveExport({
				markdown,
				mediaList,
				noteDepthFromVaultRoot: 1 + subFolders.length,
				getArchivePathForMedia
			});
			markdown = rewritten.markdown;
			for (const m of rewritten.referencedMedia) referencedMediaById.set(m.id, m);
		}
		zipFiles[candidatePath] = strToU8(markdown);
	}
	let attachmentCount = 0;
	for (const meta of referencedMediaById.values()) {
		const relPath = archiveRelPathByMediaId.get(meta.id);
		if (!relPath) continue;
		const blob = params.mediaBlobsById?.[meta.id] ?? await params.loadMediaBlob?.(meta.id);
		if (!blob) continue;
		const bytes = new Uint8Array(await blob.arrayBuffer());
		zipFiles[`${rootFolder}/${relPath}`] = bytes;
		attachmentCount += 1;
	}
	const stamp = params.dateStamp || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	return {
		zipBytes: zipSync(zipFiles, { level: 6 }),
		fileCount: usedNotePaths.size,
		folderCount: uniqueFolderPaths.size,
		attachmentCount,
		fileName: `vade-study-vault-${stamp}.zip`
	};
}
// src/lib/studyNotesFileActions.ts
async function exportActiveStudyNoteMarkdown(params) {
	const { note, notebooks, folders, onNotify } = params;
	const markdown = exportStudyNoteToMarkdown(note, {
		notebooks,
		folders
	});
	const fileName = toSafeMarkdownFileName(note.title, "study-note");
	await saveTextFileWithAndroidSafFallback(fileName, markdown, "text/markdown");
	onNotify?.({
		tone: "success",
		message: `Exported "${fileName}".`
	});
}
async function copyActiveStudyNoteMarkdown(params) {
	const { note, notebooks, folders, onCopied, onNotify } = params;
	const markdown = exportStudyNoteToMarkdown(note, {
		notebooks,
		folders
	});
	if (await copyTextWithFallback(markdown)) {
		onCopied(note.id);
		onNotify?.({
			tone: "success",
			message: "Copied study note Markdown to clipboard."
		});
		window.setTimeout(() => onCopied(""), 1800);
	} else await exportActiveStudyNoteMarkdown({
		note,
		notebooks,
		folders,
		onNotify
	});
}
async function exportStudyVaultCollectionMarkdown(params) {
	const { notes, filteredNotes, notebooks, folders, notebooksById, activeNotebookId, activeTag, onNotify } = params;
	const targetNotes = filteredNotes.length > 0 ? filteredNotes : notes;
	if (targetNotes.length === 0) return;
	const scopeLabel = activeNotebookId === "daily" ? "Daily Study Logs" : activeNotebookId === "unfiled" ? "Unfiled" : activeNotebookId !== "all" ? notebooksById.get(activeNotebookId)?.name : activeTag ? `#${activeTag}` : "All Study Notes";
	const markdown = exportStudyNotesCollectionToMarkdown(targetNotes, {
		notebooks,
		folders,
		scopeLabel
	});
	const fileName = `vade-study-notes-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.md`;
	await saveTextFileWithAndroidSafFallback(fileName, markdown, "text/markdown");
	onNotify?.({
		tone: "success",
		message: `Exported ${targetNotes.length} study note${targetNotes.length === 1 ? "" : "s"} to Markdown.`
	});
}
async function exportStudyVaultZipArchive(params) {
	const { notes, filteredNotes, notebooks, folders, noteMediaMeta, onNotify } = params;
	const targetNotes = filteredNotes.length > 0 ? filteredNotes : notes;
	if (targetNotes.length === 0) return;
	try {
		const referencedIds = collectReferencedNoteMediaIds(targetNotes, noteMediaMeta);
		const { zipBytes, fileCount, folderCount, attachmentCount, fileName } = await buildObsidianVaultZipBytes({
			notes: targetNotes,
			notebooks,
			folders,
			noteMediaMeta,
			mediaBlobsById: referencedIds.size > 0 ? await getNoteMediaBlobsByIds(Array.from(referencedIds)) : {}
		});
		if ((await saveBinaryFileWithAndroidSafFallback(fileName, zipBytes, "application/zip")).cancelled) return;
		onNotify?.({
			tone: "success",
			message: attachmentCount > 0 ? `Exported ${fileCount} note${fileCount === 1 ? "" : "s"} and ${attachmentCount} attachment${attachmentCount === 1 ? "" : "s"} across ${folderCount} folder${folderCount === 1 ? "" : "s"} to .zip.` : `Exported ${fileCount} note${fileCount === 1 ? "" : "s"} across ${folderCount} folder${folderCount === 1 ? "" : "s"} to .zip.`
		});
	} catch (err) {
		onNotify?.({
			tone: "error",
			message: err instanceof Error ? err.message : "Unable to export .zip vault archive."
		});
	}
}
// src/components/StudyNoteDockedToolbar.tsx
var import_jsx_runtime = require_jsx_runtime();
var StudyNoteDockedToolbar = ({ canUndo, canRedo, onUndo, onRedo, onFormat, activeFormats, onInsertCalloutPreset, onOpenCalloutPicker, onOpenTableBuilder, onOpenTemplates, onOpenAppearance, onInsertWikilink, onInsertBookCitation, onInsertHighlight, onInsertMedia, isKeyboardOpen = false, bottomInset = 0, dockedOnMobile = true }) => {
	const [calloutMenuOpen, setCalloutMenuOpen] = (0, import_react.useState)(false);
	const calloutMenuRef = (0, import_react.useRef)(null);
	const calloutDropdownRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!calloutMenuOpen) return;
		const onPointerDown = (e) => {
			const target = e.target;
			if (calloutMenuRef.current && target && !calloutMenuRef.current.contains(target) && !calloutDropdownRef.current?.contains(target)) setCalloutMenuOpen(false);
		};
		const onKey = (e) => {
			if (e.key === "Escape") setCalloutMenuOpen(false);
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKey);
		};
	}, [calloutMenuOpen]);
	const preventBlur = (e) => {
		e.preventDefault();
	};
	const iconBtnCls = (active = false) => `relative min-h-[36px] min-w-[36px] px-2 inline-flex items-center justify-center rounded-lg border transition-colors disabled:opacity-35 disabled:pointer-events-none shrink-0 touch-manipulation before:content-[""] before:absolute before:-inset-y-1 before:inset-x-0 active:scale-[0.96] ${active ? "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-transparent text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900"}`;
	const labelBtnCls = (active = false) => `vade-btn-secondary !min-h-[36px] !px-3 !py-1.5 text-xs ${active ? "!border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)]" : ""}`;
	const divider = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		"aria-hidden": "true",
		className: "h-4 w-px bg-slate-200 dark:bg-[#26303B] eink:bg-black/40 eink-dark:bg-white/40 mx-1 shrink-0"
	});
	const mobileBottomStyle = dockedOnMobile && bottomInset > 0 ? { bottom: `${bottomInset}px` } : void 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "toolbar",
		"aria-label": "Markdown formatting toolbar",
		"data-testid": "study-note-format-toolbar",
		style: mobileBottomStyle,
		className: dockedOnMobile ? `fixed left-0 right-0 bottom-0 z-40 lg:static lg:z-auto border-t border-[var(--vade-border)] eink:border-t-[1.5px] eink:border-black eink-dark:border-t-[1.5px] eink-dark:border-white lg:border lg:rounded-xl bg-white/98 dark:bg-[#11161C]/98 eink:bg-white eink-dark:bg-black backdrop-blur-md ${isKeyboardOpen ? "pb-1" : "pb-safe lg:pb-0"}` : "border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white rounded-xl bg-white dark:bg-[#11161C] eink:bg-white eink-dark:bg-black",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-nowrap lg:flex-wrap items-center gap-1.5 lg:gap-1 px-2.5 py-1.5 overflow-x-auto lg:overflow-visible overscroll-x-contain vade-no-scrollbar",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-undo",
						disabled: !canUndo,
						onMouseDown: preventBlur,
						onClick: onUndo,
						"aria-label": "Undo edit",
						title: "Undo (Ctrl+Z)",
						className: iconBtnCls(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-redo",
						disabled: !canRedo,
						onMouseDown: preventBlur,
						onClick: onRedo,
						"aria-label": "Redo edit",
						title: "Redo (Ctrl+Shift+Z)",
						className: iconBtnCls(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Redo2, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					divider,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-h1",
						onMouseDown: preventBlur,
						onClick: () => onFormat("h1"),
						"aria-label": "Heading 1",
						"aria-pressed": Boolean(activeFormats?.h1),
						title: "Heading 1",
						className: iconBtnCls(Boolean(activeFormats?.h1)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading1, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-h2",
						onMouseDown: preventBlur,
						onClick: () => onFormat("h2"),
						"aria-label": "Heading 2",
						"aria-pressed": Boolean(activeFormats?.h2),
						title: "Heading 2",
						className: iconBtnCls(Boolean(activeFormats?.h2)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading2, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-h3",
						onMouseDown: preventBlur,
						onClick: () => onFormat("h3"),
						"aria-label": "Heading 3",
						"aria-pressed": Boolean(activeFormats?.h3),
						title: "Heading 3",
						className: iconBtnCls(Boolean(activeFormats?.h3)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading3, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					divider,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-bold",
						onMouseDown: preventBlur,
						onClick: () => onFormat("bold"),
						"aria-label": "Bold",
						"aria-pressed": Boolean(activeFormats?.bold),
						title: "Bold (**text**)",
						className: iconBtnCls(Boolean(activeFormats?.bold)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bold, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-italic",
						onMouseDown: preventBlur,
						onClick: () => onFormat("italic"),
						"aria-label": "Italic",
						"aria-pressed": Boolean(activeFormats?.italic),
						title: "Italic (*text*)",
						className: iconBtnCls(Boolean(activeFormats?.italic)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Italic, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-strike",
						onMouseDown: preventBlur,
						onClick: () => onFormat("strike"),
						"aria-label": "Strikethrough",
						"aria-pressed": Boolean(activeFormats?.strike),
						title: "Strikethrough (~~text~~)",
						className: iconBtnCls(Boolean(activeFormats?.strike)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Strikethrough, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-highlight",
						onMouseDown: preventBlur,
						onClick: () => onFormat("highlight"),
						"aria-label": "Highlight text",
						"aria-pressed": Boolean(activeFormats?.highlight),
						title: "Highlight (==text==)",
						className: iconBtnCls(Boolean(activeFormats?.highlight)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-code",
						onMouseDown: preventBlur,
						onClick: () => onFormat("code"),
						"aria-label": "Code formatting",
						"aria-pressed": Boolean(activeFormats?.code),
						title: "Inline or block code",
						className: iconBtnCls(Boolean(activeFormats?.code)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CodeXml, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-math",
						onMouseDown: preventBlur,
						onClick: () => onFormat("math"),
						"aria-label": "Insert MathJax equation",
						"aria-pressed": Boolean(activeFormats?.math),
						title: "MathJax formula ($...$ / $$...$$)",
						className: iconBtnCls(Boolean(activeFormats?.math)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sigma, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-blockquote",
						onMouseDown: preventBlur,
						onClick: () => onFormat("blockquote"),
						"aria-label": "Blockquote",
						"aria-pressed": Boolean(activeFormats?.blockquote),
						title: "Blockquote (>)",
						className: iconBtnCls(Boolean(activeFormats?.blockquote)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Quote, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						ref: calloutMenuRef,
						className: "relative inline-flex items-center shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "study-note-md-callout",
							onMouseDown: preventBlur,
							onClick: () => {
								if (onOpenCalloutPicker) onOpenCalloutPicker();
								else onFormat("callout");
							},
							"aria-label": "Color-coded callout picker",
							"aria-pressed": Boolean(activeFormats?.callout),
							title: "Color-Coded Callout Picker",
							className: iconBtnCls(Boolean(activeFormats?.callout)),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareQuote, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							})
						}), onInsertCalloutPreset && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "study-note-callout-preset-trigger",
							onMouseDown: preventBlur,
							onClick: () => setCalloutMenuOpen((v) => !v),
							"aria-label": "Choose quick callout preset",
							"aria-expanded": calloutMenuOpen,
							"aria-haspopup": "menu",
							title: "Quick Callout Presets",
							className: "relative min-h-[36px] w-6 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:bg-slate-100 dark:hover:bg-white/[0.08] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 shrink-0 -ml-1 before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "w-3 h-3 shrink-0",
								"aria-hidden": "true"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-hr",
						onMouseDown: preventBlur,
						onClick: () => onFormat("hr"),
						"aria-label": "Insert horizontal divider",
						title: "Divider (---)",
						className: iconBtnCls(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					divider,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-list",
						onMouseDown: preventBlur,
						onClick: () => onFormat("list"),
						"aria-label": "Insert bullet list",
						"aria-pressed": Boolean(activeFormats?.list),
						title: "Bullet list (- )",
						className: iconBtnCls(Boolean(activeFormats?.list)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-numbered",
						onMouseDown: preventBlur,
						onClick: () => onFormat("numbered_list"),
						"aria-label": "Insert numbered list",
						"aria-pressed": Boolean(activeFormats?.numbered_list),
						title: "Numbered list (1. )",
						className: iconBtnCls(Boolean(activeFormats?.numbered_list)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListOrdered, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-checklist",
						onMouseDown: preventBlur,
						onClick: () => onFormat("checklist"),
						"aria-label": "Insert checklist item",
						"aria-pressed": Boolean(activeFormats?.checklist),
						title: "Checklist (- [ ])",
						className: iconBtnCls(Boolean(activeFormats?.checklist)),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-outdent",
						onMouseDown: preventBlur,
						onClick: () => onFormat("outdent"),
						"aria-label": "Decrease indentation",
						title: "Outdent line",
						className: iconBtnCls(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListIndentDecrease, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "study-note-md-indent",
						onMouseDown: preventBlur,
						onClick: () => onFormat("indent"),
						"aria-label": "Increase indentation",
						title: "Indent line",
						className: iconBtnCls(false),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListIndentIncrease, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						})
					}),
					divider,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-table",
						onMouseDown: preventBlur,
						onClick: () => {
							if (onOpenTableBuilder) onOpenTableBuilder();
							else onFormat("table");
						},
						"aria-label": "Interactive table builder",
						"aria-pressed": Boolean(activeFormats?.table),
						className: labelBtnCls(Boolean(activeFormats?.table)),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Table2, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Table" })]
					}),
					onOpenTemplates && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-templates",
						onMouseDown: preventBlur,
						onClick: onOpenTemplates,
						"aria-label": "Insert clinical template",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutTemplate, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Templates" })]
					}),
					onOpenAppearance && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-appearance",
						onMouseDown: preventBlur,
						onClick: onOpenAppearance,
						"aria-label": "Typography, spacing, and card style",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Style" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-wikilink",
						onMouseDown: preventBlur,
						onClick: onInsertWikilink,
						"aria-label": "Insert note wikilink",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "[[Link]]" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-cite-book",
						onMouseDown: preventBlur,
						onClick: onInsertBookCitation,
						"aria-label": "Cite a textbook page",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite Book" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-pull-highlight",
						onMouseDown: preventBlur,
						onClick: onInsertHighlight,
						"aria-label": "Insert highlight from textbook",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Highlight" })]
					}),
					onInsertMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "study-note-md-media",
						onMouseDown: preventBlur,
						onClick: onInsertMedia,
						"aria-label": "Attach image, audio, video, or PDF",
						className: labelBtnCls(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Media" })]
					})
				]
			}), onInsertCalloutPreset && calloutMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				ref: calloutDropdownRef,
				role: "menu",
				"aria-label": "Callout presets",
				"data-testid": "study-note-callout-preset-menu",
				className: `${dockedOnMobile ? "absolute right-2.5 bottom-full mb-1.5 lg:bottom-auto lg:top-full lg:mt-1.5 lg:mb-0 z-50 w-[min(15.5rem,calc(100vw-1.5rem))]" : "absolute right-2.5 top-full mt-1.5 z-50 w-[min(15.5rem,calc(100vw-2rem))]"} rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden`,
				children: [onOpenCalloutPicker && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					role: "menuitem",
					"data-testid": "callout-preset-custom-builder",
					onMouseDown: preventBlur,
					onClick: () => {
						setCalloutMenuOpen(false);
						onOpenCalloutPicker();
					},
					className: "w-full min-h-[38px] px-3 py-1.5 flex items-center justify-between gap-2 text-left text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white border-b border-[var(--vade-border-subtle)] hover:bg-[var(--vade-surface-hover)] transition-colors",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquareQuote, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Custom Callout Picker…" })]
					})
				}), CALLOUT_PRESETS.map((preset) => {
					const visual = CALLOUT_VISUAL_PRESETS.find((v) => v.id === preset.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "menuitem",
						"data-testid": `callout-preset-${preset.id}`,
						onMouseDown: preventBlur,
						onClick: () => {
							setCalloutMenuOpen(false);
							onInsertCalloutPreset(preset);
						},
						className: "w-full min-h-[38px] px-3 py-1.5 flex items-center justify-between gap-2 text-left text-xs font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-2 min-w-0",
							children: [visual && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `w-2.5 h-2.5 rounded-full shrink-0 border border-black/15 eink:bg-black eink-dark:bg-white ${visual.swatchClass}`,
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: preset.label
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 shrink-0",
							children: [
								"[!",
								preset.id,
								"]"
							]
						})]
					}, preset.id);
				})]
			})]
		})
	});
};
// src/components/StudyNoteOverflowSheet.tsx
var StudyNoteOverflowSheet = ({ open, onClose, note, notebooks, availableFolders, bionicEnabled, rulerEnabled, followListenOpen, canCreateFlashcard, copiedJustNow, onChangeNotebook, onChangeFolder, onToggleBionic, onToggleRuler, onToggleFollowListen, onOpenFocusRead, onOpenFind, onCreateFlashcard, onTogglePin, onCopyMarkdown, onExportMarkdown, onAttachMedia, onDeleteNote }) => {
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	useScrollLock(open);
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open) setConfirmDelete(false);
	}, [open, note.id]);
	if (!open) return null;
	const rowCls = "w-full min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 text-left text-sm font-medium text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#1A2129] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/45 backdrop-blur-xs eink:backdrop-blur-none eink-dark:backdrop-blur-none vade-backdrop-in",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Note actions and settings",
		"data-testid": "study-note-overflow-sheet",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-x md:border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet md:pb-5 vade-sheet-up md:vade-modal-in shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden pt-3 pb-1 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 sm:px-5 pt-2 md:pt-4 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: note.title || "Untitled Note"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: [
								countStudyNoteWords(note.content),
								" words · ",
								note.bookCitations.length,
								" citations"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close note options",
						className: "vade-icon-btn",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1",
								children: "Organization"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white px-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
											className: "w-3.5 h-3.5 opacity-75",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Notebook" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Assign study notebook",
										value: note.notebookId ?? "",
										onChange: (e) => onChangeNotebook(e.target.value || void 0),
										className: "w-full min-h-[44px] px-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Unfiled"
										}), notebooks.map((nb) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: nb.id,
											children: [
												nb.name,
												" (",
												STUDY_NOTEBOOK_COLOR_META[nb.color].label,
												")"
											]
										}, nb.id))]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white px-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
											className: "w-3.5 h-3.5 opacity-75",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Folder" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Assign folder",
										value: note.folderId ?? "",
										onChange: (e) => onChangeFolder(e.target.value || void 0),
										className: "w-full min-h-[44px] px-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "No Folder"
										}), availableFolders.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: f.id,
											children: f.pathLabel
										}, f.id))]
									})]
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 pt-2 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1 pb-1",
									children: "Reading & Study Tools"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onToggleFollowListen();
										onClose();
									},
									"aria-pressed": followListenOpen,
									"data-testid": "study-note-follow-listen-toggle",
									className: rowCls,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, {
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Follow & Listen Bar" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${followListenOpen ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
										children: followListenOpen ? "On" : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onOpenFocusRead();
									},
									"data-testid": "study-note-focus-read-btn",
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Maximize2, {
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Focus Reading Mode" })]
									})
								}),
								onOpenFind && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onOpenFind();
									},
									"data-testid": "study-note-overflow-find-btn",
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Find in Note" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onToggleBionic,
									"aria-pressed": bionicEnabled,
									"data-testid": "study-note-bionic-toggle",
									className: rowCls,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bionic Reading" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${bionicEnabled ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
										children: bionicEnabled ? "On" : "Off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onToggleRuler,
									"aria-pressed": rulerEnabled,
									"data-testid": "study-note-ruler-toggle",
									className: rowCls,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reading Ruler" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold px-2.5 py-1 rounded-lg border ${rulerEnabled ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-500 dark:text-slate-400"}`,
										children: rulerEnabled ? "On" : "Off"
									})]
								}),
								canCreateFlashcard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onCreateFlashcard();
									},
									"data-testid": "study-note-create-card-btn",
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create Flashcard / Smart Cloze" })]
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 pt-2 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 px-1 pb-1",
									children: "Note Actions"
								}),
								onAttachMedia && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "study-note-overflow-attach-media",
									onClick: () => {
										onClose();
										onAttachMedia();
									},
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Paperclip, {
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attach Image / Audio / Video / PDF" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onTogglePin();
									},
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [note.pinned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PinOff, {
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: note.pinned ? "Unpin from top" : "Pin note to top" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onCopyMarkdown,
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [copiedJustNow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "w-4 h-4 text-[var(--vade-accent-muted)]",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedJustNow ? "Copied Markdown" : "Copy as Obsidian Markdown" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										onExportMarkdown();
										onClose();
									},
									className: rowCls,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
											className: "w-4 h-4 text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export Note (.md)" })]
									})
								}),
								confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 p-3 rounded-xl border border-rose-200 dark:border-rose-900/60 eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-rose-50/70 dark:bg-rose-950/30 eink:bg-white eink-dark:bg-black flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-medium text-rose-800 dark:text-rose-200 eink:text-black eink-dark:text-white",
										children: "Delete this note permanently?"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setConfirmDelete(false),
											className: "vade-btn-ghost",
											children: "Keep"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "confirm-delete-study-note-btn",
											onClick: () => {
												onDeleteNote();
												onClose();
											},
											className: "relative min-h-[36px] px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 eink:bg-black eink-dark:bg-white text-white eink-dark:text-black text-xs font-semibold whitespace-nowrap touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0",
											children: "Delete"
										})]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "delete-study-note-btn",
									onClick: () => setConfirmDelete(true),
									className: "w-full min-h-[48px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-left text-sm font-medium text-rose-600 dark:text-rose-400 eink:text-black eink-dark:text-white hover:bg-rose-50/80 dark:hover:bg-rose-950/30 eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delete Note" })]
								})
							]
						})
					]
				})
			]
		})
	});
};
// src/components/StudyVaultDrawerSheet.tsx
var import_react_dom = require_react_dom();
var StudyVaultDrawerSheet = ({ open, onClose, notebooks, folders, folderTree, tagStats, totalNotesCount, dailyNoteCount, unfiledNoteCount, noteCountsByNotebook, activeNotebookId, activeFolderId, activeTag, onSelectNotebook, onSelectFolder, onSelectTag, onDeleteNotebook, showNewNotebookForm, onToggleNewNotebookForm, newNotebookName, onChangeNewNotebookName, newNotebookColor, onChangeNewNotebookColor, onSubmitNewNotebook, showNewFolderForm, newFolderParentId, onStartNewFolder, onCancelNewFolder, newFolderName, onChangeNewFolderName, onSubmitNewFolder, renderFolderTree, onOpenObsidianImport, onExportVaultCollection, onExportVaultZip, canExportNotes }) => {
	useScrollLock(open);
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	if (!open) return null;
	const sheetNode = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-xs eink:backdrop-blur-none eink-dark:backdrop-blur-none lg:hidden vade-backdrop-in",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Vault notebooks, folders, and tags",
		"data-testid": "study-vault-drawer-sheet",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full rounded-t-3xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-t border-x border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white vade-vv-sheet-max-h overflow-y-auto overscroll-contain pb-safe-sheet vade-sheet-up shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pt-3 pb-1 flex justify-center",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 eink:bg-black eink-dark:bg-white"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 px-4 pt-1 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: "Vault & Organization"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
							children: [
								notebooks.length,
								" notebooks · ",
								folders.length,
								" folders · ",
								tagStats.length,
								" tags"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close vault filters",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Notebooks"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: onToggleNewNotebookForm,
										className: "vade-btn-ghost min-h-[34px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add Notebook" })]
									})]
								}),
								showNewNotebookForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: onSubmitNewNotebook,
									className: "p-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newNotebookName,
											onChange: (e) => onChangeNewNotebookName(e.target.value),
											placeholder: "Notebook name (e.g. ICU Pearls)",
											"aria-label": "New notebook name",
											className: "w-full min-h-[38px] px-3 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1.5",
											role: "group",
											"aria-label": "Notebook color",
											children: NOTEBOOK_COLOR_ORDER.map((col) => {
												const meta = STUDY_NOTEBOOK_COLOR_META[col];
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => onChangeNewNotebookColor(col),
													className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1.5 min-h-[32px] px-3 py-1 rounded-lg text-xs border ${newNotebookColor === col ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] text-slate-600 dark:text-slate-300"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.label })]
												}, col);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onToggleNewNotebookForm,
												className: "vade-btn-ghost",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "vade-btn-primary",
												children: "Create"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [[
										{
											id: "all",
											label: "All Study Notes",
											count: totalNotesCount
										},
										{
											id: "daily",
											label: "Daily Study Logs",
											count: dailyNoteCount
										},
										{
											id: "unfiled",
											label: "Unfiled",
											count: unfiledNoteCount
										}
									].map((scope) => {
										const active = activeNotebookId === scope.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												onSelectNotebook(scope.id);
												onClose();
											},
											className: `w-full min-h-[44px] px-4 py-2.5 rounded-xl flex items-center justify-between gap-2 text-sm transition-colors ${active ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scope.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono-num text-xs opacity-80",
												children: scope.count
											})]
										}, scope.id);
									}), notebooks.map((nb) => {
										const active = activeNotebookId === nb.id;
										const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
										const count = noteCountsByNotebook.get(nb.id) ?? 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `flex items-center gap-1 rounded-xl pr-1 transition-colors ${active ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													onSelectNotebook(nb.id);
													onClose();
												},
												className: "flex-1 min-w-0 min-h-[44px] px-4 py-2.5 flex items-center gap-2.5 text-left text-sm font-medium",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate flex-1",
														children: nb.name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono-num text-xs opacity-80 shrink-0",
														children: count
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Delete notebook ${nb.name}`,
												onClick: () => onDeleteNotebook(nb.id),
												className: "vade-icon-btn !w-8 !h-8 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
													className: "w-4 h-4",
													"aria-hidden": "true"
												})
											})]
										}, nb.id);
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2 pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Folders"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1",
										children: [activeFolderId !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												onSelectFolder("all");
												onClose();
											},
											className: "vade-btn-ghost min-h-[34px] px-3 text-xs",
											children: "Show All"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => onStartNewFolder(null),
											className: "vade-btn-ghost min-h-[34px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
												className: "w-3.5 h-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Folder" })]
										})]
									})]
								}),
								showNewFolderForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: onSubmitNewFolder,
									className: "p-3 rounded-xl bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white space-y-2.5",
									children: [
										newFolderParentId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500 dark:text-slate-400 truncate",
											children: [
												"Inside:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium text-slate-700 dark:text-slate-200",
													children: folders.find((f) => f.id === newFolderParentId)?.name
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newFolderName,
											onChange: (e) => onChangeNewFolderName(e.target.value),
											placeholder: "Folder name (e.g. Airway)",
											"aria-label": "New folder name",
											className: "w-full min-h-[38px] px-3 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onCancelNewFolder,
												className: "vade-btn-ghost",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "vade-btn-primary",
												children: "Create"
											})]
										})
									]
								}),
								folderTree.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 py-1",
									children: "No folders yet."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-0.5",
									children: renderFolderTree
								})
							]
						}),
						tagStats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2 pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: "Tags"
								}), activeTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onSelectTag(null);
										onClose();
									},
									className: "text-xs text-[var(--vade-accent-text)] hover:underline",
									children: ["Clear #", activeTag]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center gap-x-3 gap-y-1.5",
								children: tagStats.slice(0, 24).map((item) => {
									const selected = activeTag === item.tag;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											onSelectTag(selected ? null : item.tag);
											onClose();
										},
										className: `inline-flex items-center gap-0.5 min-h-[38px] text-xs font-mono-num transition-colors ${selected ? "font-semibold underline underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hash, {
												className: "w-3 h-3 opacity-70",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.tag }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] opacity-65",
												children: [
													"(",
													item.count,
													")"
												]
											})
										]
									}, item.tag);
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "pt-3 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2.5",
							children: [onOpenObsidianImport && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									onClose();
									onOpenObsidianImport();
								},
								"data-testid": "drawer-open-obsidian-import-btn",
								className: "vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import Vault" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2.5",
								children: [onExportVaultZip && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !canExportNotes,
									onClick: () => {
										onClose();
										onExportVaultZip();
									},
									"data-testid": "drawer-export-vault-zip-btn",
									className: "vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .zip" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: !canExportNotes,
									onClick: () => {
										onClose();
										onExportVaultCollection();
									},
									"data-testid": "drawer-export-vault-md-btn",
									className: `vade-btn-secondary w-full !min-h-[44px] whitespace-nowrap ${onExportVaultZip ? "" : "col-span-2"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .md" })]
								})]
							})]
						})
					]
				})
			]
		})
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(sheetNode, document.body) : sheetNode;
};
// src/components/ObsidianImportModal.tsx
var ObsidianImportModal = ({ open, existingNotebooks, existingFolders, existingNotes, existingMedia = [], onClose, onConfirmImport }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const folderInputRef = (0, import_react.useRef)(null);
	const zipInputRef = (0, import_react.useRef)(null);
	const filesInputRef = (0, import_react.useRef)(null);
	const sessionTokenRef = (0, import_react.useRef)(0);
	const readAbortRef = (0, import_react.useRef)(null);
	const [collection, setCollection] = (0, import_react.useState)(null);
	const [fallbackNotebookName, setFallbackNotebookName] = (0, import_react.useState)("Imported Obsidian Vault");
	const [duplicateResolution, setDuplicateResolution] = (0, import_react.useState)("skip");
	const [structureMode, setStructureMode] = (0, import_react.useState)("preserve_folders");
	const [readingSource, setReadingSource] = (0, import_react.useState)(null);
	const [readProgressLabel, setReadProgressLabel] = (0, import_react.useState)(null);
	const [importing, setImporting] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [folderNoticeMsg, setFolderNoticeMsg] = (0, import_react.useState)(null);
	const [folderCapability, setFolderCapability] = (0, import_react.useState)("directory_picker");
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open && !importing) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: !importing });
	(0, import_react.useEffect)(() => {
		sessionTokenRef.current += 1;
		readAbortRef.current?.abort();
		readAbortRef.current = null;
		if (open) {
			const cap = getObsidianFolderPickerCapability({ isNativeAndroid: isNativeAndroid() });
			setFolderCapability(cap);
			if (cap === "webkitdirectory") folderInputRef.current?.setAttribute("webkitdirectory", "");
			setCollection(null);
			setFallbackNotebookName("Imported Obsidian Vault");
			setDuplicateResolution("skip");
			setStructureMode("preserve_folders");
			setReadingSource(null);
			setReadProgressLabel(null);
			setImporting(false);
			setErrorMsg(null);
			setFolderNoticeMsg(null);
		}
		return () => {
			readAbortRef.current?.abort();
			readAbortRef.current = null;
		};
	}, [open]);
	const plan = (0, import_react.useMemo)(() => {
		if (!collection || collection.markdownFiles.length === 0) return null;
		return planObsidianVaultImport({
			entries: collection.markdownFiles,
			mediaFiles: collection.mediaFiles,
			existingNotebooks,
			existingFolders,
			existingNotes,
			existingMedia,
			fallbackNotebookName,
			duplicateResolution,
			structureMode
		});
	}, [
		collection,
		existingNotebooks,
		existingFolders,
		existingNotes,
		existingMedia,
		fallbackNotebookName,
		duplicateResolution,
		structureMode
	]);
	if (!open) return null;
	const readingFiles = readingSource !== null;
	const isFolderPickerBlocked = folderCapability === "unsupported_mobile_web" || folderCapability === "iframe_blocked";
	const applyScannedCollection = (result, sourceLabel) => {
		setCollection(result);
		if (result.vaultName && (sourceLabel === "folder" || sourceLabel === "zip")) setFallbackNotebookName(result.vaultName);
		if (result.markdownFiles.length === 0) setErrorMsg(sourceLabel === "zip" ? "No Markdown (.md) notes were found inside the selected .zip archive." : sourceLabel === "folder" ? "No Markdown (.md) notes were found inside the selected folder." : "No Markdown (.md) notes were found in that selection.");
	};
	const getFolderUnsupportedMessage = (cap) => cap === "iframe_blocked" ? "Folder browsing is blocked inside embedded preview windows. Use \"Import Vault (.zip)\" for a whole folder, or \"Pick .md Files\" for individual notes." : "Mobile browsers cannot browse whole folders directly. Compress your vault folder to a .zip archive and tap \"Import Vault (.zip)\", or use \"Pick .md Files\".";
	const handlePickDirectory = async () => {
		setErrorMsg(null);
		setFolderNoticeMsg(null);
		const activeToken = sessionTokenRef.current;
		if (isNativeAndroid()) {
			try {
				setReadingSource("folder");
				setReadProgressLabel("Opening folder…");
				const res = await pickObsidianVaultFolderViaNativeSaf((done, total) => {
					if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Reading ${done}/${total}…`);
				});
				if (sessionTokenRef.current !== activeToken) return;
				applyScannedCollection({
					vaultName: res.vaultName,
					markdownFiles: res.files,
					mediaFiles: res.mediaFiles,
					skippedBinaryCount: res.skippedBinaryCount,
					skippedHiddenCount: res.skippedHiddenCount,
					skippedErrorCount: res.skippedErrorCount
				}, "folder");
			} catch (err) {
				if (sessionTokenRef.current === activeToken && !isUserCancelledSafError(err)) setErrorMsg(err instanceof Error ? err.message : "Unable to read the selected vault folder.");
			} finally {
				if (sessionTokenRef.current === activeToken) {
					setReadingSource(null);
					setReadProgressLabel(null);
				}
			}
			return;
		}
		const cap = getObsidianFolderPickerCapability({ isNativeAndroid: false });
		setFolderCapability(cap);
		if (cap === "iframe_blocked" || cap === "unsupported_mobile_web") {
			setFolderNoticeMsg(getFolderUnsupportedMessage(cap));
			return;
		}
		const dirPicker = window.showDirectoryPicker;
		if (cap === "directory_picker" && typeof dirPicker === "function") {
			try {
				setReadingSource("folder");
				setReadProgressLabel("Scanning Vault…");
				const result = await readObsidianDirectoryHandle(await dirPicker({ mode: "read" }), { onProgress: (count) => {
					if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Scanning (${count})…`);
				} });
				if (sessionTokenRef.current !== activeToken) return;
				applyScannedCollection(result, "folder");
			} catch (err) {
				if (sessionTokenRef.current === activeToken) {
					const errName = err?.name;
					if (errName === "SecurityError" || errName === "NotAllowedError") {
						setFolderCapability("iframe_blocked");
						setFolderNoticeMsg(getFolderUnsupportedMessage("iframe_blocked"));
					} else if (errName !== "AbortError") setErrorMsg(err instanceof Error ? err.message : "Unable to read the selected vault folder.");
				}
			} finally {
				if (sessionTokenRef.current === activeToken) {
					setReadingSource(null);
					setReadProgressLabel(null);
				}
			}
			return;
		}
		const input = folderInputRef.current;
		if (!input) {
			setFolderNoticeMsg(getFolderUnsupportedMessage("unsupported_mobile_web"));
			return;
		}
		input.value = "";
		input.setAttribute("webkitdirectory", "");
		input.setAttribute("directory", "");
		let sawBlur = false;
		const onWindowBlur = () => {
			sawBlur = true;
		};
		window.addEventListener("blur", onWindowBlur, { once: true });
		input.click();
		window.setTimeout(() => {
			window.removeEventListener("blur", onWindowBlur);
			if (sessionTokenRef.current === activeToken && !sawBlur && document.hasFocus() && (!input.files || input.files.length === 0)) {
				setFolderCapability("unsupported_mobile_web");
				setFolderNoticeMsg(getFolderUnsupportedMessage("unsupported_mobile_web"));
			}
		}, 450);
	};
	const handlePickZipArchive = () => {
		setErrorMsg(null);
		setFolderNoticeMsg(null);
		if (zipInputRef.current) {
			zipInputRef.current.value = "";
			zipInputRef.current.click();
		}
	};
	const handlePickMarkdownFiles = async () => {
		setErrorMsg(null);
		setFolderNoticeMsg(null);
		const activeToken = sessionTokenRef.current;
		if (isNativeAndroid()) {
			try {
				setReadingSource("files");
				setReadProgressLabel("Opening picker…");
				const res = await pickObsidianMarkdownFilesViaNativeSaf((done, total) => {
					if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Reading ${done}/${total}…`);
				});
				if (sessionTokenRef.current !== activeToken) return;
				applyScannedCollection({
					vaultName: res.vaultName,
					markdownFiles: res.files,
					mediaFiles: res.mediaFiles,
					skippedBinaryCount: res.skippedBinaryCount,
					skippedHiddenCount: res.skippedHiddenCount,
					skippedErrorCount: res.skippedErrorCount
				}, "files");
			} catch (err) {
				if (sessionTokenRef.current === activeToken && !isUserCancelledSafError(err)) setErrorMsg(err instanceof Error ? err.message : "Unable to read the selected Markdown files.");
			} finally {
				if (sessionTokenRef.current === activeToken) {
					setReadingSource(null);
					setReadProgressLabel(null);
				}
			}
			return;
		}
		if (filesInputRef.current) {
			filesInputRef.current.value = "";
			filesInputRef.current.click();
		}
	};
	const handleFilesSnapshotSelected = async (files, sourceLabel, inputEl) => {
		if (files.length === 0) return;
		const activeToken = sessionTokenRef.current;
		readAbortRef.current?.abort();
		const controller = new AbortController();
		readAbortRef.current = controller;
		const zipFiles = files.filter((f) => isZipFileCandidate(f.name, f.type));
		const looseFiles = files.filter((f) => !isZipFileCandidate(f.name, f.type));
		const effectiveSource = zipFiles.length > 0 ? "zip" : sourceLabel;
		setErrorMsg(null);
		setFolderNoticeMsg(null);
		setReadingSource(effectiveSource);
		setReadProgressLabel(effectiveSource === "zip" ? "Scanning .zip index…" : `Reading ${files.length} file${files.length === 1 ? "" : "s"}…`);
		try {
			let finalResult;
			if (zipFiles.length > 0) {
				const mergedMarkdown = [];
				const mergedMedia = [];
				let skippedBinaryCount = 0;
				let skippedHiddenCount = 0;
				let skippedErrorCount = 0;
				let resolvedVaultName = "";
				for (const zipFile of zipFiles) {
					const zipRes = await readObsidianZipFile(zipFile, {
						signal: controller.signal,
						onProgress: (processed, total) => {
							if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Unpacking ${processed}/${total}…`);
						}
					});
					if (!resolvedVaultName && zipRes.vaultName) resolvedVaultName = zipRes.vaultName;
					mergedMarkdown.push(...zipRes.markdownFiles);
					if (zipRes.mediaFiles) mergedMedia.push(...zipRes.mediaFiles);
					skippedBinaryCount += zipRes.skippedBinaryCount;
					skippedHiddenCount += zipRes.skippedHiddenCount;
					skippedErrorCount += zipRes.skippedErrorCount ?? 0;
				}
				if (looseFiles.length > 0) {
					const looseRes = await readObsidianFilesFromFileList(looseFiles, {
						signal: controller.signal,
						onProgress: (processed, total) => {
							if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Reading ${processed}/${total}…`);
						}
					});
					mergedMarkdown.push(...looseRes.markdownFiles);
					if (looseRes.mediaFiles) mergedMedia.push(...looseRes.mediaFiles);
					skippedBinaryCount += looseRes.skippedBinaryCount;
					skippedHiddenCount += looseRes.skippedHiddenCount;
					skippedErrorCount += looseRes.skippedErrorCount ?? 0;
				}
				finalResult = {
					vaultName: resolvedVaultName || "Imported Obsidian Vault",
					markdownFiles: mergedMarkdown,
					mediaFiles: mergedMedia,
					skippedBinaryCount,
					skippedHiddenCount,
					skippedErrorCount
				};
			} else finalResult = await readObsidianFilesFromFileList(files, {
				signal: controller.signal,
				onProgress: (processed, total) => {
					if (sessionTokenRef.current === activeToken) setReadProgressLabel(`Reading ${processed}/${total}…`);
				}
			});
			if (sessionTokenRef.current !== activeToken) return;
			applyScannedCollection(finalResult, effectiveSource);
		} catch (err) {
			if (sessionTokenRef.current === activeToken && !controller.signal.aborted) setErrorMsg(err instanceof Error ? err.message : effectiveSource === "zip" ? "Failed to unpack selected .zip archive." : "Failed to parse selected Markdown files.");
		} finally {
			if (inputEl) inputEl.value = "";
			if (readAbortRef.current === controller) readAbortRef.current = null;
			if (sessionTokenRef.current === activeToken) {
				setReadingSource(null);
				setReadProgressLabel(null);
			}
		}
	};
	const handleConfirm = async () => {
		if (!plan) return;
		const activeToken = sessionTokenRef.current;
		setImporting(true);
		setErrorMsg(null);
		try {
			await new Promise((resolve) => setTimeout(resolve, 0));
			await onConfirmImport(plan);
			if (sessionTokenRef.current === activeToken) onClose();
		} catch (err) {
			if (sessionTokenRef.current === activeToken) setErrorMsg(err instanceof Error ? err.message : "Vault import failed.");
		} finally {
			if (sessionTokenRef.current === activeToken) setImporting(false);
		}
	};
	const totalPendingChanges = (plan?.notesToCreate.length ?? 0) + (plan?.notesToUpdate.length ?? 0);
	const modalNode = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "obsidian-import-title",
		onClick: (e) => {
			if (e.target === e.currentTarget && !importing) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-lg vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
						className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "obsidian-import-title",
						className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
						children: "Import Obsidian Vault"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: importing,
					onClick: onClose,
					"aria-label": "Close Obsidian vault importer",
					className: "vade-icon-btn shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4 overflow-y-auto overscroll-contain",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed",
						children: isFolderPickerBlocked ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Compress your Obsidian vault folder to a",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: ".zip"
							}),
							" file in your device Files app and tap",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-semibold",
								children: "Import Vault (.zip)"
							}),
							" to preserve subfolders, YAML tags, and ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "[[wikilinks]]"
							}),
							"."
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Pick your Obsidian vault folder (or a ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: ".zip"
							}),
							" ",
							"archive) to preserve subfolders, YAML frontmatter tags, inline",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "#tags"
							}),
							", and",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: "[[wikilinks]]"
							}),
							". Hidden folders like",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono-num",
								children: ".obsidian"
							}),
							" are skipped automatically."
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: folderInputRef,
						type: "file",
						multiple: true,
						className: "sr-only",
						tabIndex: -1,
						"aria-hidden": "true",
						onChange: (e) => {
							const inputEl = e.currentTarget;
							const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
							handleFilesSnapshotSelected(snapshot, "folder", inputEl);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: zipInputRef,
						type: "file",
						accept: ".zip,application/zip,application/x-zip-compressed",
						className: "sr-only",
						tabIndex: -1,
						"aria-hidden": "true",
						"data-testid": "obsidian-zip-file-input",
						onChange: (e) => {
							const inputEl = e.currentTarget;
							const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
							handleFilesSnapshotSelected(snapshot, "zip", inputEl);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: filesInputRef,
						type: "file",
						multiple: true,
						accept: ".md,.markdown,.zip,text/markdown,text/x-markdown,text/plain,application/zip,application/x-zip-compressed,image/*,audio/*,video/*,application/pdf,.png,.jpg,.jpeg,.webp,.gif,.svg,.avif,.mp3,.wav,.m4a,.ogg,.aac,.flac,.mp4,.webm,.mov,.pdf",
						className: "sr-only",
						tabIndex: -1,
						"aria-hidden": "true",
						onChange: (e) => {
							const inputEl = e.currentTarget;
							const snapshot = inputEl.files ? Array.from(inputEl.files) : [];
							handleFilesSnapshotSelected(snapshot, "files", inputEl);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `grid grid-cols-1 gap-2.5 ${isFolderPickerBlocked ? "sm:grid-cols-2" : "sm:grid-cols-3"}`,
						children: [
							!isFolderPickerBlocked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: readingFiles || importing,
								onClick: () => void handlePickDirectory(),
								"data-testid": "pick-obsidian-folder-btn",
								className: "vade-btn-secondary w-full !min-h-[44px] text-xs !border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)] font-semibold whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: readingSource === "folder" ? readProgressLabel || "Scanning Vault…" : "Choose Vault Folder"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: readingFiles || importing,
								onClick: handlePickZipArchive,
								"data-testid": "import-obsidian-zip-btn",
								className: `vade-btn-secondary w-full !min-h-[44px] text-xs whitespace-nowrap ${isFolderPickerBlocked ? "!border-[var(--vade-accent-border)] !bg-[var(--vade-accent-soft)] !text-[var(--vade-accent-text)] font-semibold" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: readingSource === "zip" ? readProgressLabel || "Unpacking .zip…" : "Import Vault (.zip)"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: readingFiles || importing,
								onClick: () => void handlePickMarkdownFiles(),
								"data-testid": "pick-obsidian-files-btn",
								className: "vade-btn-secondary w-full !min-h-[44px] text-xs whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate",
									children: readingSource === "files" ? readProgressLabel || "Reading Notes…" : "Pick .md Files"
								})]
							})
						]
					}),
					folderNoticeMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"data-testid": "obsidian-folder-capability-notice",
						className: "rounded-xl border border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] px-3.5 py-2.5 text-xs text-[var(--vade-ink)] eink:bg-white eink:text-black eink:border-black eink-dark:bg-black eink-dark:text-white eink-dark:border-white flex items-start gap-2 leading-relaxed",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
							className: "w-4 h-4 shrink-0 mt-0.5 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 break-words",
							children: folderNoticeMsg
						})]
					}),
					errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-rose-300 dark:border-rose-500/40 bg-rose-50/90 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-start gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
							className: "w-4 h-4 shrink-0 mt-0.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 break-words",
							children: errorMsg
						})]
					}),
					collection && plan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3.5 pt-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/75 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3.5 space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
												className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: collection.vaultName
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0",
											children: [
												collection.markdownFiles.length,
												" .md",
												(collection.mediaFiles?.length ?? 0) > 0 ? ` · ${collection.mediaFiles.length} media` : ""
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "grid grid-cols-3 sm:grid-cols-5 gap-2 text-center pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white",
													children: plan.previewSummary.newNoteCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "New Notes"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.updatedNoteCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Updated"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.folderCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Folders"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.notebookNames.length
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Notebooks"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "rounded-xl border border-[var(--vade-border)] bg-[var(--vade-surface-card)] px-2 py-2 col-span-2 sm:col-span-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "font-mono-num text-base font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
													children: plan.previewSummary.attachmentCount
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "text-[11px] text-slate-500 dark:text-slate-400",
													children: "Media"
												})]
											})
										]
									}),
									(plan.skippedDuplicateCount > 0 || collection.skippedBinaryCount > 0 || collection.skippedHiddenCount > 0 || (collection.skippedErrorCount ?? 0) > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] font-mono-num text-slate-500 dark:text-slate-400 pt-1 break-words",
										children: [
											"Skipped: ",
											plan.skippedDuplicateCount,
											" duplicates · ",
											collection.skippedBinaryCount,
											" ",
											"unsupported files · ",
											collection.skippedHiddenCount,
											" hidden entries",
											(collection.skippedErrorCount ?? 0) > 0 ? ` · ${collection.skippedErrorCount} unreadable` : ""
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Folder Structure"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "vade-segmented-track grid grid-cols-2 gap-1",
									children: [{
										id: "preserve_folders",
										label: "Preserve Folder Tree"
									}, {
										id: "top_dir_as_notebook",
										label: "Top Folders → Notebooks"
									}].map((mode) => {
										const active = structureMode === mode.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setStructureMode(mode.id),
											"aria-pressed": active,
											className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-2 py-1 rounded-lg text-[11px] font-semibold leading-tight text-center transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
											children: mode.label
										}, mode.id);
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "obsidian-fallback-notebook",
									className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: structureMode === "preserve_folders" ? "Vault Notebook Name" : "Fallback Notebook for Root Notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "obsidian-fallback-notebook",
									type: "text",
									value: fallbackNotebookName,
									onChange: (e) => setFallbackNotebookName(e.target.value),
									className: "w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: "Duplicate Title Handling"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "vade-segmented-track grid grid-cols-3 gap-1",
									children: [
										{
											id: "skip",
											label: "Skip Existing"
										},
										{
											id: "update_newer",
											label: "Update Newer"
										},
										{
											id: "copy",
											label: "Import Copies"
										}
									].map((mode) => {
										const active = duplicateResolution === mode.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setDuplicateResolution(mode.id),
											"aria-pressed": active,
											className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[34px] min-w-0 px-1.5 sm:px-2.5 py-1 rounded-lg text-[11px] font-semibold leading-tight text-center transition-colors ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
											children: mode.label
										}, mode.id);
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: importing,
							onClick: onClose,
							className: "vade-btn-ghost text-xs",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !plan || totalPendingChanges === 0 || importing,
							onClick: () => void handleConfirm(),
							"data-testid": "confirm-obsidian-import-btn",
							className: "vade-btn-primary text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: importing ? "Importing…" : totalPendingChanges > 0 ? `Import ${totalPendingChanges} Notes` : "Import Notes" })]
						})]
					})
				]
			})]
		})
	});
	return typeof document !== "undefined" ? (0, import_react_dom.createPortal)(modalNode, document.body) : modalNode;
};
// src/components/HighlightPickerModal.tsx
var HighlightPickerModal = ({ open, annotations, books, onClose, onInsertHighlight }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)("all");
	const [selectedColor, setSelectedColor] = (0, import_react.useState)("all");
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (open) {
			setQuery("");
			setSelectedBookId("all");
			setSelectedColor("all");
		}
	}, [open]);
	const booksById = (0, import_react.useMemo)(() => new Map(books.map((b) => [b.id, b])), [books]);
	const textualAnnotations = (0, import_react.useMemo)(() => {
		return annotations.filter((ann) => Boolean(ann.selectedText?.trim() || ann.noteText?.trim())).slice().sort((a, b) => (b.updatedAt ?? b.createdAt) - (a.updatedAt ?? a.createdAt));
	}, [annotations]);
	const filteredAnnotations = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return textualAnnotations.filter((ann) => {
			if (selectedBookId !== "all" && ann.bookId !== selectedBookId) return false;
			if (selectedColor !== "all" && ann.color !== selectedColor) return false;
			if (q) {
				if (!`${booksById.get(ann.bookId)?.title ?? ""}\n${ann.selectedText ?? ""}\n${ann.noteText ?? ""}`.toLowerCase().includes(q)) return false;
			}
			return true;
		});
	}, [
		textualAnnotations,
		selectedBookId,
		selectedColor,
		query,
		booksById
	]);
	if (!open) return null;
	const handleSelectAnnotation = (ann) => {
		const book = booksById.get(ann.bookId);
		const bookTitle = book?.title ?? "Textbook";
		const matchingTopic = book?.topics.find((t) => !t.excluded && !t.isContainerNode && ann.pageNumber >= t.startPage && ann.pageNumber <= t.endPage);
		onInsertHighlight({
			markdown: formatHighlightSnippetForNote({
				bookId: ann.bookId,
				bookTitle,
				pageNumber: ann.pageNumber,
				topicId: matchingTopic?.id,
				topicTitle: matchingTopic?.title,
				excerpt: ann.selectedText,
				noteText: ann.noteText
			}),
			citation: {
				bookId: ann.bookId,
				bookTitle,
				pageNumber: ann.pageNumber,
				...matchingTopic ? {
					topicId: matchingTopic.id,
					topicTitle: matchingTopic.title
				} : {}
			}
		});
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "highlight-picker-title",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-xl vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "highlight-picker-title",
							className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: "Insert Book Highlight"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close highlight picker",
						className: "vade-icon-btn shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5 space-y-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "search",
								value: query,
								onChange: (e) => setQuery(e.target.value),
								placeholder: "Search highlight quotes or notes…",
								className: "w-full min-h-[36px] pl-8 pr-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: selectedBookId,
							onChange: (e) => setSelectedBookId(e.target.value),
							"aria-label": "Filter highlights by textbook",
							className: "w-full min-h-[36px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: "all",
								children: [
									"All Textbooks (",
									textualAnnotations.length,
									")"
								]
							}), books.map((book) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: book.id,
								children: book.title
							}, book.id))]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 flex-wrap",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedColor("all"),
							className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium transition-colors ${selectedColor === "all" ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-300 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
							children: "All Colors"
						}), HIGHLIGHT_COLOR_LIST.map((color) => {
							const meta = HIGHLIGHT_SEMANTIC_META[color];
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedColor(color),
								className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 min-h-[32px] px-3 py-1 rounded-lg border text-[11px] font-medium inline-flex items-center gap-1.5 transition-colors ${selectedColor === color ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black" : "border-[var(--vade-border)] bg-white dark:bg-[#0E1217] text-slate-700 dark:text-slate-300 eink:border-black eink:text-black eink-dark:border-white eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-2.5 h-2.5 rounded-full shrink-0",
									style: { backgroundColor: meta.swatchHex }
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.label })]
							}, color);
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-2.5",
					children: filteredAnnotations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-10 text-center space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "No matching textbook highlights"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 dark:text-slate-400",
							children: "Highlight passages or add notes in the PDF Reader to pull them straight into your Study Notes."
						})]
					}) : filteredAnnotations.slice(0, 80).map((ann) => {
						const book = booksById.get(ann.bookId);
						const meta = HIGHLIGHT_SEMANTIC_META[ann.color];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": `picker-highlight-${ann.id}`,
							className: "rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-2.5 h-2.5 rounded-full shrink-0",
												style: { backgroundColor: meta.swatchHex }
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
												className: "w-3.5 h-3.5 text-slate-400 shrink-0",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-medium text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
												children: book?.title ?? "Textbook"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0",
												children: ["p. ", ann.pageNumber]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleSelectAnnotation(ann),
										"data-testid": `insert-highlight-btn-${ann.id}`,
										className: "vade-btn-primary !min-h-[32px] !px-3 !py-1 text-[11px] shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Insert" })]
									})]
								}),
								ann.selectedText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-neutral-200 line-clamp-3 leading-relaxed",
									children: [
										"“",
										ann.selectedText,
										"”"
									]
								}),
								ann.noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white line-clamp-2",
									children: ["Note: ", ann.noteText]
								})
							]
						}, ann.id);
					})
				})
			]
		})
	});
};
// src/components/StudyNoteCitationsAndBacklinks.tsx
var TextbookCitationPickerModal = ({ open, books, onClose, onAddCitation }) => {
	const dialogRef = (0, import_react.useRef)(null);
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)(() => books[0]?.id ?? "");
	const [selectedTopicId, setSelectedTopicId] = (0, import_react.useState)("");
	const [pageNumberInput, setPageNumberInput] = (0, import_react.useState)("1");
	const [insertQuoteBlock, setInsertQuoteBlock] = (0, import_react.useState)(true);
	useScrollLock(open);
	useDialogFocus(open, { containerRef: dialogRef });
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	useBackHandler(() => {
		if (open) {
			onClose();
			return true;
		}
		return false;
	}, open, { dismissOnEscape: true });
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const initialBook = books.find((b) => b.id === selectedBookId) ?? books[0];
		if (initialBook) {
			setSelectedBookId(initialBook.id);
			const fallbackPage = initialBook.lastViewedPage ?? initialBook.coreStartPage ?? 1;
			setPageNumberInput(String(Math.max(1, fallbackPage)));
			setSelectedTopicId("");
		}
	}, [open, books]);
	const activeBook = (0, import_react.useMemo)(() => books.find((b) => b.id === selectedBookId) ?? null, [books, selectedBookId]);
	const activeTopics = (0, import_react.useMemo)(() => {
		if (!activeBook) return [];
		return activeBook.topics.filter((t) => !t.excluded && !t.isContainerNode);
	}, [activeBook]);
	if (!open) return null;
	const handleBookChange = (nextBookId) => {
		setSelectedBookId(nextBookId);
		setSelectedTopicId("");
		const nextBook = books.find((b) => b.id === nextBookId);
		if (nextBook) setPageNumberInput(String(Math.max(1, nextBook.lastViewedPage ?? nextBook.coreStartPage ?? 1)));
	};
	const handleTopicChange = (nextTopicId) => {
		setSelectedTopicId(nextTopicId);
		const topic = activeTopics.find((t) => t.id === nextTopicId);
		if (topic) setPageNumberInput(String(Math.max(1, topic.startPage)));
	};
	const handleConfirm = (e) => {
		e.preventDefault();
		if (!activeBook) return;
		const rawPage = Number.parseInt(pageNumberInput, 10);
		const maxPage = Math.max(1, activeBook.totalPages || 9999);
		const clampedPage = Number.isFinite(rawPage) ? Math.max(1, Math.min(maxPage, rawPage)) : 1;
		const topic = activeTopics.find((t) => t.id === selectedTopicId);
		onAddCitation({
			id: `cite_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
			bookId: activeBook.id,
			bookTitle: activeBook.title,
			pageNumber: clampedPage,
			...topic ? {
				topicId: topic.id,
				topicTitle: topic.title
			} : {}
		}, insertQuoteBlock);
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "cite-book-modal-title",
		onClick: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		style: isKeyboardOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset}px` } : void 0,
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 overscroll-none vade-backdrop-in",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			className: "w-full sm:max-w-md vade-vv-sheet-max-h flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe vade-sheet-up sm:vade-modal-in",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
						className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "cite-book-modal-title",
						className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
						children: "Cite Textbook Page"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close textbook citation picker",
					className: "vade-icon-btn",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				onSubmit: handleConfirm,
				className: "p-5 space-y-4 overflow-y-auto overscroll-contain",
				children: books.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white leading-relaxed",
					children: "Import a textbook PDF in the Library tab first to link page citations directly from your study notes."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "cite-book-select",
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Textbook"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "cite-book-select",
							value: selectedBookId,
							onChange: (e) => handleBookChange(e.target.value),
							className: "w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: books.map((book) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: book.id,
								children: book.title
							}, book.id))
						})]
					}),
					activeTopics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "cite-topic-select",
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Chapter / Topic (optional)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "cite-topic-select",
							value: selectedTopicId,
							onChange: (e) => handleTopicChange(e.target.value),
							className: "w-full min-h-[38px] px-3 rounded-lg bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Custom page number"
							}), activeTopics.slice(0, 200).map((topic) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: topic.id,
								children: [
									topic.title,
									" (pp. ",
									topic.startPage,
									"–",
									topic.endPage,
									")"
								]
							}, topic.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "cite-page-input",
							className: "block text-xs font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: [
								"Page number",
								" ",
								activeBook ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-slate-500 dark:text-slate-400",
									children: [
										"(1–",
										activeBook.totalPages,
										")"
									]
								}) : null
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "cite-page-input",
							type: "number",
							min: 1,
							max: activeBook?.totalPages || 9999,
							value: pageNumberInput,
							onChange: (e) => setPageNumberInput(e.target.value),
							className: "w-full min-h-[38px] px-3 rounded-lg font-mono-num bg-white dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2.5 min-h-[44px] text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: insertQuoteBlock,
							onChange: (e) => setInsertQuoteBlock(e.target.checked),
							className: "rounded border-slate-300 accent-[var(--vade-accent)] text-[var(--vade-accent-text)] focus:ring-[var(--vade-accent)]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Also insert source reference line into note text" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-end gap-2 pt-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "vade-btn-ghost",
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							"data-testid": "confirm-cite-book-btn",
							className: "vade-btn-primary",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Attach Citation" })]
						})]
					})
				] })
			})]
		})
	});
};
var StudyNoteConnectionsPanel = ({ note, outgoingLinks, backlinks, booksById, onOpenBookCitation, onRemoveCitation, onOpenCitePicker, onSelectOrCreateNoteByTitle, onOpenNoteById }) => {
	const [backlinksExpanded, setBacklinksExpanded] = (0, import_react.useState)(true);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 pt-4 border-t border-[var(--vade-border)] eink:border-black eink-dark:border-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
					children: [
						"Textbook Citations",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono-num text-slate-400 dark:text-slate-500",
							children: [
								"(",
								note.bookCitations.length,
								")"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenCitePicker,
					"data-testid": "study-note-add-citation-btn",
					className: "vade-btn-secondary min-h-[34px] px-3.5 text-xs text-[var(--vade-accent-text)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
						className: "w-3.5 h-3.5 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cite Page" })]
				})]
			}), note.bookCitations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
				children: "No textbook pages cited yet. Link pages for one-tap jump into the PDF Reader."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white rounded-xl overflow-hidden bg-slate-50/50 dark:bg-[#0E1217]/60 eink:bg-white eink-dark:bg-black",
				children: note.bookCitations.map((cite) => {
					const bookExists = booksById.has(cite.bookId);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 px-3 py-1.5 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: !bookExists,
							onClick: () => onOpenBookCitation(cite.bookId, cite.pageNumber, cite.topicId),
							className: "flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left text-xs text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white hover:text-[var(--vade-accent-text)] disabled:opacity-55",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-3.5 h-3.5 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate font-medium",
									children: cite.bookTitle
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0",
									children: ["p. ", cite.pageNumber]
								}),
								cite.topicTitle && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "hidden sm:inline truncate text-[11px] text-slate-500 dark:text-slate-400",
									children: ["· ", cite.topicTitle]
								}),
								bookExists && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {
									className: "w-3.5 h-3.5 shrink-0 opacity-70",
									"aria-hidden": "true"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": `Remove citation ${cite.bookTitle} page ${cite.pageNumber}`,
							onClick: () => onRemoveCitation(cite.id),
							className: "vade-icon-btn !w-8 !h-8 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
						})]
					}, cite.id);
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "space-y-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setBacklinksExpanded((v) => !v),
				"aria-expanded": backlinksExpanded,
				className: "w-full min-h-[40px] flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1.5",
					children: [
						backlinksExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Backlinks",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num text-slate-400 dark:text-slate-500",
								children: [
									"(",
									backlinks.length,
									")"
								]
							}),
							outgoingLinks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-normal text-slate-500 dark:text-slate-400",
								children: [
									" ",
									"· ",
									outgoingLinks.length,
									" outgoing"
								]
							})
						] })
					]
				})
			}), backlinksExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [backlinks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
					children: [
						"No other notes link to ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: note.title || "this note"
						}),
						" yet. Mention",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", {
							className: "font-mono-num",
							children: [
								"[[",
								note.title || "Note Title",
								"]]"
							]
						}),
						" in any note to connect them."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-2",
					children: backlinks.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onOpenNoteById(entry.sourceNote.id),
						"data-testid": `backlink-item-${entry.sourceNote.id}`,
						className: "w-full text-left rounded-xl border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white bg-slate-50/70 dark:bg-[#0E1217]/70 eink:bg-white eink-dark:bg-black px-3.5 py-2.5 hover:border-[var(--vade-accent-border)] transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white truncate",
								children: entry.sourceNote.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-mono-num text-slate-400 dark:text-slate-500 shrink-0",
								children: new Date(entry.sourceNote.updatedAt).toLocaleDateString()
							})]
						}), entry.snippets.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 line-clamp-2 break-words",
							children: entry.snippets[0]
						})]
					}, entry.sourceNote.id))
				}), outgoingLinks.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 mb-1.5",
						children: "Linked from this note:"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-x-3 gap-y-1 text-xs",
						children: outgoingLinks.map((link) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onSelectOrCreateNoteByTitle(link.target),
							className: `inline-flex items-center gap-1 min-h-[32px] underline underline-offset-2 ${link.resolvedNote ? "text-[var(--vade-accent-text)] decoration-[var(--vade-accent-border)] eink:text-black eink-dark:text-white" : "text-slate-500 dark:text-slate-400 decoration-dashed decoration-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: link.label ?? link.target }), !link.resolvedNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] no-underline",
								children: "(new)"
							})]
						}, link.target))
					})]
				})]
			})]
		})]
	});
};
// src/components/notes/StudyNoteFocusReadModal.tsx
function toPaperMode$1(theme) {
	if (theme === "dark") return "night";
	if (theme === "eink") return "eink";
	if (theme === "eink-dark") return "eink-dark";
	return "paper";
}
var StudyNoteFocusReadModal = ({ open, note, displayTheme, activeNotebookMeta, activeFolderLabel, wordCount, noteMediaMeta, activeFolderSegments, noteFontSize, bionicConfig, rulerConfig, readerHandedness, effectiveNoteAppearance, noteOutline, showFocusOutlineMenu, setShowFocusOutlineMenu, focusOutlineMenuRef, focusOutlineDropdownRef, focusPreviewRef, focusHistoryIds, onPopHistory, onClose, onSelectOutlineItem, onAdjustNoteFontSize, onToggleBionicNotes, onUpdateRulerConfig, onTopListenButtonClick, onOpenAppearance, onCreateFlashcard, isNoteDockActive, noteDockOpen, isSpeechActive, isSpeakingThisNote, pacerIsPlaying, pacerConfig, pacerCursorStore, noteWordsCount, localSpeechPrefs, noteSpeechStatus, noteSpeechSource, onChangeNoteDockMode, onToggleNoteSpeechPlay, onNoteSpeechStepWord, onNoteSpeechStepSentence, onUpdateNoteSpeechPrefs, onToggleNotePacerPlay, onStepNotePacer, onStepNotePacerSentence, onAdjustNotePacerWpm, onCycleNotePacerChunkSize, onCloseNoteDock, onNotePacerWordsChange, onNoteSelectWord, onRelinkMissingMedia, onImportMediaPdfToLibrary, resolveEmbedNote, wikilinkExists, onToggleChecklistAtLine, onFocusOpenWikilink, onSelectTagFromFocus, findBarOpen, findQuery, findMatchIdx, onOpenLocation }) => {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `Focus reading: ${note.title || "Study Note"}`,
		"data-testid": "study-note-focus-read-modal",
		"data-paper-mode": toPaperMode$1(displayTheme),
		"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
		className: "fixed inset-0 z-50 flex flex-col bg-[var(--vade-surface-canvas)] eink:bg-white eink-dark:bg-black text-[var(--vade-ink)] eink:text-black eink-dark:text-white overscroll-none",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative px-4 sm:px-6 py-2.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md pt-safe",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 min-w-0",
						children: [focusHistoryIds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onPopHistory,
							className: "vade-btn-secondary min-h-[34px] px-3.5 text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-base sm:text-lg font-semibold truncate",
								children: note.title || "Untitled Note"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-1.5 min-w-0 max-w-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 overflow-x-auto vade-no-scrollbar min-w-0 py-1",
							children: [
								noteOutline.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									ref: focusOutlineMenuRef,
									className: "relative shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "study-note-focus-outline-btn",
										onClick: () => setShowFocusOutlineMenu((v) => !v),
										"aria-expanded": showFocusOutlineMenu,
										"aria-haspopup": "menu",
										className: showFocusOutlineMenu ? "vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs" : "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
											className: "w-3.5 h-3.5 shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Outline" })]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center rounded-lg border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white overflow-hidden shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onAdjustNoteFontSize(-1),
											"aria-label": "Decrease note font size",
											disabled: noteFontSize <= 14,
											className: "min-h-[38px] sm:min-h-[34px] px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40",
											children: "A-"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "px-2 font-mono-num text-[11px] text-slate-500 dark:text-slate-400",
											children: [noteFontSize, "px"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onAdjustNoteFontSize(1),
											"aria-label": "Increase note font size",
											disabled: noteFontSize >= 22,
											className: "min-h-[38px] sm:min-h-[34px] px-3 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-[#1A2129] disabled:opacity-40",
											children: "A+"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onToggleBionicNotes,
									"aria-pressed": bionicConfig.enabled,
									className: bionicConfig.enabled ? "vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs" : "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Bionic" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => onUpdateRulerConfig((prev) => ({
										...prev,
										enabled: !prev.enabled
									})),
									"aria-pressed": rulerConfig.enabled,
									className: rulerConfig.enabled ? "vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs" : "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ruler, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Ruler" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onTopListenButtonClick,
									"aria-pressed": noteDockOpen,
									className: noteDockOpen || isSpeakingThisNote ? "vade-btn-primary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs" : "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: isSpeechActive ? "Pause" : pacerIsPlaying ? "Following" : isSpeakingThisNote ? "Resume" : "Listen" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onOpenAppearance,
									"aria-label": "Typography and card style",
									className: "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Style" })]
								}),
								onCreateFlashcard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: onCreateFlashcard,
									className: "vade-btn-secondary min-h-[38px] sm:min-h-[34px] px-3.5 text-xs text-[var(--vade-accent-text)]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							"aria-label": "Exit focus reading",
							"data-testid": "close-focus-read-btn",
							className: "vade-icon-btn shrink-0 min-w-[44px] min-h-[44px]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}),
					showFocusOutlineMenu && noteOutline.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: focusOutlineDropdownRef,
						role: "menu",
						"aria-label": "Headings in this note",
						className: "absolute right-4 sm:right-6 top-full mt-1.5 z-[70] w-[min(17rem,calc(100vw-2rem))] max-h-72 overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-2xl py-1.5 divide-y divide-[var(--vade-border-subtle)]/60",
						children: noteOutline.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "menuitem",
							onClick: () => onSelectOutlineItem(item, true),
							style: { paddingLeft: `${Math.min(item.depth - 1, 3) * 12 + 12}px` },
							className: "w-full min-h-[38px] pr-3 py-2 text-left text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: item.text
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num text-[10px] text-slate-400 shrink-0",
								children: ["H", item.depth]
							})]
						}, `focus-${item.lineIndex}-${item.domId}`))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex-1 min-h-0 flex flex-col overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto overscroll-contain",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
						ref: focusPreviewRef,
						style: {
							fontSize: `${noteFontSize}px`,
							lineHeight: 1.7
						},
						className: `mx-auto max-w-[74ch] px-4 sm:px-8 py-8 space-y-5 ${isNoteDockActive ? "pb-32" : "pb-24"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NoteStyledCanvas, {
							appearance: effectiveNoteAppearance,
							headerLabel: activeNotebookMeta?.name,
							headerMeta: activeFolderLabel || `${wordCount} words`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
									className: "space-y-1.5 pb-4 mb-4 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "font-display text-2xl sm:text-3xl font-semibold leading-tight",
										children: note.title || "Untitled Note"
									}), note.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-mono-num text-xs text-slate-500 dark:text-slate-400",
										children: note.tags.map((t) => `#${t}`).join(" · ")
									})]
								}),
								note.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
									text: note.content,
									variant: "default",
									displayTheme,
									noteMediaList: noteMediaMeta,
									noteFolderSegments: activeFolderSegments,
									onRelinkMissingMedia,
									onImportMediaPdfToLibrary,
									bionicConfig,
									resolveEmbedNote,
									wordPacerEnabled: isNoteDockActive && open,
									pacerPageNumber: 1,
									pacerCursorStore,
									pacerChunkSize: pacerConfig.chunkSize,
									isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
									onPacerWordsChange: open ? onNotePacerWordsChange : void 0,
									onPacerSelectWord: onNoteSelectWord,
									wikilinkExists: (target) => Boolean(wikilinkExists(normalizeNoteTitleKey(target))),
									onToggleTaskLine: onToggleChecklistAtLine,
									onWikilinkClick: (target) => onFocusOpenWikilink(target),
									onTagClick: (tag) => onSelectTagFromFocus(tag),
									highlightQuery: findBarOpen ? findQuery : "",
									activeHighlightIndex: findMatchIdx,
									onBookCitationClick: (bookId, pageNumber, topicId) => {
										onClose();
										onOpenLocation(bookId, pageNumber, topicId);
									}
								}, note.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm italic text-slate-500 dark:text-slate-400",
									children: "Nothing written in this note yet."
								}),
								note.bookCitations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
									className: "mt-6 pt-6 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-500 dark:text-slate-400",
										children: "Linked Textbook Pages"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap gap-2",
										children: note.bookCitations.map((cite) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												onClose();
												onOpenLocation(cite.bookId, cite.pageNumber, cite.topicId);
											},
											className: "vade-btn-secondary",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, { className: "w-3.5 h-3.5 text-[var(--vade-accent-text)]" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cite.bookTitle }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "font-mono-num text-slate-500",
													children: ["p. ", cite.pageNumber]
												})
											]
										}, cite.id))
									})]
								})
							]
						})
					})
				}), rulerConfig.enabled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
					config: rulerConfig,
					paperMode: toPaperMode$1(displayTheme),
					readerHandedness: readerHandedness ?? "right",
					reflowMode: true,
					zoom: 1,
					reflowMetrics: {
						fontSize: noteFontSize,
						lineHeight: 1.7
					},
					topInset: 16,
					bottomInset: isNoteDockActive ? 92 : 16,
					onChangeConfig: onUpdateRulerConfig
				})]
			}),
			isNoteDockActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderWordPacerDock, {
				config: {
					...pacerConfig,
					enabled: true
				},
				paperMode: toPaperMode$1(displayTheme),
				isPlaying: pacerIsPlaying,
				chromeVisible: false,
				activePage: 1,
				totalPages: 1,
				activePageWordCount: noteWordsCount,
				hasScannedNoWords: noteWordsCount === 0,
				dockMode: localSpeechPrefs.dockMode,
				speechPrefs: localSpeechPrefs,
				speechStatus: noteSpeechStatus,
				speechActiveSource: noteSpeechSource,
				onChangeDockMode: onChangeNoteDockMode,
				onToggleSpeechPlay: onToggleNoteSpeechPlay,
				onSpeechStepPrevWord: () => onNoteSpeechStepWord(-1),
				onSpeechStepNextWord: () => onNoteSpeechStepWord(1),
				onSpeechStepPrevSentence: () => onNoteSpeechStepSentence(-1),
				onSpeechStepNextSentence: () => onNoteSpeechStepSentence(1),
				onSetSpeechRate: (nextRate) => onUpdateNoteSpeechPrefs((prev) => ({
					...prev,
					rate: clampSpeechRate(nextRate)
				})),
				onTogglePlay: onToggleNotePacerPlay,
				onStepPrev: () => onStepNotePacer(-1),
				onStepNext: () => onStepNotePacer(1),
				onStepPrevSentence: () => onStepNotePacerSentence(-1),
				onStepNextSentence: () => onStepNotePacerSentence(1),
				onAdjustWpm: onAdjustNotePacerWpm,
				onCycleChunkSize: onCycleNotePacerChunkSize,
				onSkipToNextReadablePage: () => {},
				onClose: onCloseNoteDock,
				contextLabel: "note",
				zClassName: "z-[60]"
			})
		]
	});
};
var StudyNoteTemplatesModal = ({ open, onClose, onSelectTemplate }) => {
	if (!open || typeof document === "undefined") return null;
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Insert Clinical Template",
		"data-testid": "study-note-templates-modal",
		onClick: (e) => {
			e.stopPropagation();
			if (e.target === e.currentTarget) onClose();
		},
		onPointerDown: (e) => e.stopPropagation(),
		className: "fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs px-0 sm:px-4 pt-[calc(0.5rem+max(0px,env(safe-area-inset-top,0px),var(--safe-area-inset-top,0px)))] overscroll-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full sm:max-w-md vade-vv-modal-max-h sm:max-h-[80dvh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-2 eink:border-black eink-dark:border-2 eink-dark:border-white shadow-2xl overflow-hidden pb-safe",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 py-3 border-b border-[var(--vade-border)] eink:border-black eink-dark:border-white flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutTemplate, {
						className: "w-4 h-4 text-[var(--vade-accent-text)] shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-sm sm:text-base font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: "Clinical Templates"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close templates",
					className: "vade-icon-btn",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-3 divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 overflow-y-auto overscroll-contain",
				children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						onClose();
						onSelectTemplate(tpl);
					},
					className: "w-full px-3 py-3 text-left hover:bg-[var(--vade-surface-hover)] rounded-xl transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: tpl.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[11px] text-[var(--vade-ink-muted)] eink:text-neutral-700 eink-dark:text-neutral-300",
						children: tpl.shortDesc
					})]
				}, tpl.id))
			})]
		})
	}), document.body);
};
// src/components/StudyNotesWorkspace.tsx
var NOTE_FOCUS_FONT_SIZE_KEY = "vade_note_focus_font_size_v1";
function loadNoteFontSize() {
	try {
		const raw = typeof localStorage !== "undefined" ? localStorage.getItem(NOTE_FOCUS_FONT_SIZE_KEY) : null;
		const parsed = raw ? Number(raw) : 16;
		return Number.isFinite(parsed) ? Math.max(14, Math.min(22, Math.round(parsed))) : 16;
	} catch {
		return 16;
	}
}
function toPaperMode(theme) {
	if (theme === "dark") return "night";
	if (theme === "eink") return "eink";
	if (theme === "eink-dark") return "eink-dark";
	return "paper";
}
function useIsDesktopSplit() {
	const [isDesktop, setIsDesktop] = (0, import_react.useState)(() => typeof window !== "undefined" ? window.innerWidth >= 1024 : true);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		const mq = window.matchMedia("(min-width: 1024px)");
		const sync = () => setIsDesktop(mq.matches);
		sync();
		mq.addEventListener("change", sync);
		return () => mq.removeEventListener("change", sync);
	}, []);
	return isDesktop;
}
var VISIBLE_NOTES_PAGE_SIZE = 60;
function findTextRangeInContainer(container, query, occurrenceIndex) {
	const needle = query.trim().toLowerCase();
	if (!needle) return null;
	const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
	let remaining = Math.max(0, occurrenceIndex);
	let node = walker.nextNode();
	while (node) {
		const lower = (node.textContent ?? "").toLowerCase();
		let from = 0;
		while (from <= lower.length - needle.length) {
			const idx = lower.indexOf(needle, from);
			if (idx === -1) break;
			if (remaining === 0) {
				const range = document.createRange();
				range.setStart(node, idx);
				range.setEnd(node, idx + needle.length);
				return {
					range,
					element: node.parentElement
				};
			}
			remaining -= 1;
			from = idx + Math.max(1, needle.length);
		}
		node = walker.nextNode();
	}
	return null;
}
var StudyNotesWorkspace = ({ books, annotations = [], notebooks, folders, notes, noteMediaMeta = [], displayTheme = "light", readerHandedness = "right", speechPreferences = DEFAULT_SPEECH_PREFERENCES, onUpdateSpeechPreferences, onNoteSpeechDockActiveChange, externalActiveNoteId, onClearExternalActiveNoteId, onMobileFullScreenChange, onSaveNotebook, onDeleteNotebook, onSaveFolder, onDeleteFolder, onSaveNoteImmediate, onScheduleNoteAutosave, onDeleteNote, onSaveNoteMediaAsset, onImportMediaPdfToLibrary, onOpenOrCreateDailyNote, onImportVault, onCreateFlashcardFromNote, onOpenLocation, onNotify }) => {
	const initialSession = getNotebookViewSession();
	const isDesktopSplit = useIsDesktopSplit();
	const { isKeyboardOpen, bottomInset } = useKeyboardViewport();
	const [activeNotebookId, setActiveNotebookId] = (0, import_react.useState)(() => initialSession.activeNotebookId);
	const [activeFolderId, setActiveFolderId] = (0, import_react.useState)(() => initialSession.activeFolderId);
	const [activeTag, setActiveTag] = (0, import_react.useState)(() => initialSession.activeTag);
	const [activeNoteId, setActiveNoteId] = (0, import_react.useState)(() => externalActiveNoteId ?? initialSession.activeNoteId);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)(() => initialSession.noteSearchQuery);
	const deferredSearch = (0, import_react.useDeferredValue)(searchQuery);
	const [mobilePane, setMobilePane] = (0, import_react.useState)(() => externalActiveNoteId ? "editor" : initialSession.mobilePane);
	const [noteMode, setNoteMode] = (0, import_react.useState)(() => externalActiveNoteId ? "read" : initialSession.noteMode ?? "read");
	const [noteHistoryIds, setNoteHistoryIds] = (0, import_react.useState)([]);
	const [showOutlineMenu, setShowOutlineMenu] = (0, import_react.useState)(false);
	const [showFocusOutlineMenu, setShowFocusOutlineMenu] = (0, import_react.useState)(false);
	const [findBarOpen, setFindBarOpen] = (0, import_react.useState)(false);
	const [findQuery, setFindQuery] = (0, import_react.useState)("");
	const [findMatchIdx, setFindMatchIdx] = (0, import_react.useState)(0);
	const [expandedFolderIds, setExpandedFolderIds] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
	const [includeSubfolderNotes, setIncludeSubfolderNotes] = (0, import_react.useState)(false);
	const [copiedNoteId, setCopiedNoteId] = (0, import_react.useState)(null);
	const [showCitePicker, setShowCitePicker] = (0, import_react.useState)(false);
	const [showObsidianImport, setShowObsidianImport] = (0, import_react.useState)(false);
	const [showHighlightPicker, setShowHighlightPicker] = (0, import_react.useState)(false);
	const [showOverflowSheet, setShowOverflowSheet] = (0, import_react.useState)(false);
	const [showVaultDrawer, setShowVaultDrawer] = (0, import_react.useState)(false);
	const [focusReadOpen, setFocusReadOpen] = (0, import_react.useState)(false);
	const [focusHistoryIds, setFocusHistoryIds] = (0, import_react.useState)([]);
	const [visibleNotesLimit, setVisibleNotesLimit] = (0, import_react.useState)(VISIBLE_NOTES_PAGE_SIZE);
	const [bionicConfig, setBionicConfig] = (0, import_react.useState)(() => loadBionicConfig());
	const [rulerConfig, setRulerConfig] = (0, import_react.useState)(() => loadReadingRulerConfig());
	const [noteFontSize, setNoteFontSize] = (0, import_react.useState)(() => loadNoteFontSize());
	const [noteDockOpen, setNoteDockOpen] = (0, import_react.useState)(() => {
		try {
			return typeof localStorage !== "undefined" && localStorage.getItem("vade_notes_follow_dock_v1") === "1";
		} catch {
			return false;
		}
	});
	const [pacerConfig, setPacerConfig] = (0, import_react.useState)(() => loadWordPacerConfig());
	const [localSpeechPrefs, setLocalSpeechPrefs] = (0, import_react.useState)(speechPreferences);
	const speechPrefsRef = (0, import_react.useRef)(localSpeechPrefs);
	speechPrefsRef.current = localSpeechPrefs;
	const pacerCursorStore = (0, import_react.useMemo)(() => createPacerCursorStore(1), []);
	const noteWordsRef = (0, import_react.useRef)([]);
	const [noteWordsCount, setNoteWordsCount] = (0, import_react.useState)(0);
	const [noteWordsVersion, setNoteWordsVersion] = (0, import_react.useState)(0);
	const [pacerIsPlaying, setPacerIsPlaying] = (0, import_react.useState)(false);
	const pacerIsPlayingRef = (0, import_react.useRef)(false);
	pacerIsPlayingRef.current = pacerIsPlaying;
	const pacerTimerRef = (0, import_react.useRef)(null);
	const [noteSpeechStatus, setNoteSpeechStatus] = (0, import_react.useState)("idle");
	const noteSpeechStatusRef = (0, import_react.useRef)("idle");
	noteSpeechStatusRef.current = noteSpeechStatus;
	const [noteSpeechSource, setNoteSpeechSource] = (0, import_react.useState)(null);
	const noteSpeechSessionRef = (0, import_react.useRef)(null);
	const noteSpeechChunksRef = (0, import_react.useRef)([]);
	const noteSpeechChunkIdxRef = (0, import_react.useRef)(0);
	const noteSpeechRunNonceRef = (0, import_react.useRef)(0);
	const pendingAutoSpeechRef = (0, import_react.useRef)(false);
	const [showNewNotebookForm, setShowNewNotebookForm] = (0, import_react.useState)(false);
	const [newNotebookName, setNewNotebookName] = (0, import_react.useState)("");
	const [newNotebookColor, setNewNotebookColor] = (0, import_react.useState)("amber");
	const [newFolderParentId, setNewFolderParentId] = (0, import_react.useState)(null);
	const [showNewFolderForm, setShowNewFolderForm] = (0, import_react.useState)(false);
	const [newFolderName, setNewFolderName] = (0, import_react.useState)("");
	const titleInputRef = (0, import_react.useRef)(null);
	const textareaRef = (0, import_react.useRef)(null);
	const mediaInputRef = (0, import_react.useRef)(null);
	const findInputRef = (0, import_react.useRef)(null);
	const readPreviewRef = (0, import_react.useRef)(null);
	const focusPreviewRef = (0, import_react.useRef)(null);
	const outlineMenuRef = (0, import_react.useRef)(null);
	const focusOutlineMenuRef = (0, import_react.useRef)(null);
	const focusOutlineDropdownRef = (0, import_react.useRef)(null);
	const [isDraggingMedia, setIsDraggingMedia] = (0, import_react.useState)(false);
	const [autocompleteTrigger, setAutocompleteTrigger] = (0, import_react.useState)(null);
	const [autocompleteIdx, setAutocompleteIdx] = (0, import_react.useState)(0);
	const [slashTrigger, setSlashTrigger] = (0, import_react.useState)(null);
	const [slashIdx, setSlashIdx] = (0, import_react.useState)(0);
	const [showTemplateMenu, setShowTemplateMenu] = (0, import_react.useState)(false);
	const templateMenuRef = (0, import_react.useRef)(null);
	const [workspaceDefaultAppearance, setWorkspaceDefaultAppearance] = (0, import_react.useState)(() => loadWorkspaceNoteAppearance());
	const [cursorRange, setCursorRange] = (0, import_react.useState)({
		start: 0,
		end: 0
	});
	const [tableBuilderOpen, setTableBuilderOpen] = (0, import_react.useState)(false);
	const [detectedTable, setDetectedTable] = (0, import_react.useState)(null);
	const [calloutPickerOpen, setCalloutPickerOpen] = (0, import_react.useState)(false);
	const [calloutInitialBody, setCalloutInitialBody] = (0, import_react.useState)("");
	const [appearanceOpen, setAppearanceOpen] = (0, import_react.useState)(false);
	const [templatesModalOpen, setTemplatesModalOpen] = (0, import_react.useState)(false);
	const syncingSplitScrollRef = (0, import_react.useRef)(false);
	const [saveState, setSaveState] = (0, import_react.useState)("idle");
	const saveIndicatorTimerRef = (0, import_react.useRef)(null);
	const [historyStack, setHistoryStack] = (0, import_react.useState)(() => createEditHistory(null, ""));
	(0, import_react.useEffect)(() => {
		setLocalSpeechPrefs(speechPreferences);
		speechPrefsRef.current = speechPreferences;
	}, [speechPreferences]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (saveIndicatorTimerRef.current !== null) window.clearTimeout(saveIndicatorTimerRef.current);
			if (pacerTimerRef.current !== null) window.clearTimeout(pacerTimerRef.current);
			noteSpeechSessionRef.current?.stop();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (externalActiveNoteId) {
			setActiveNoteId(externalActiveNoteId);
			setNoteMode("read");
			setMobilePane("editor");
			onClearExternalActiveNoteId?.();
		}
	}, [externalActiveNoteId, onClearExternalActiveNoteId]);
	(0, import_react.useEffect)(() => {
		updateNotebookViewSession({
			activeNotebookId,
			activeFolderId,
			activeTag,
			activeNoteId,
			noteSearchQuery: searchQuery,
			mobilePane,
			noteMode
		});
	}, [
		activeNotebookId,
		activeFolderId,
		activeTag,
		activeNoteId,
		searchQuery,
		mobilePane,
		noteMode
	]);
	const booksById = (0, import_react.useMemo)(() => new Map(books.map((b) => [b.id, b])), [books]);
	const notebooksById = (0, import_react.useMemo)(() => new Map(notebooks.map((nb) => [nb.id, nb])), [notebooks]);
	const linkGraph = (0, import_react.useMemo)(() => resolveNoteLinkGraph(notes), [notes]);
	const tagStats = (0, import_react.useMemo)(() => collectStudyNoteTagStats(notes), [notes]);
	const folderTree = (0, import_react.useMemo)(() => buildFolderTree({
		folders,
		notes,
		notebookScope: activeNotebookId
	}), [
		folders,
		notes,
		activeNotebookId
	]);
	const isFolderNavActive = activeNotebookId !== "daily" && activeNotebookId !== "unfiled" && folderTree.length > 0 && !deferredSearch.trim() && !activeTag;
	const { currentFolderNode, activeFolderTrail } = (0, import_react.useMemo)(() => {
		if (activeFolderId === "all") return {
			currentFolderNode: null,
			activeFolderTrail: []
		};
		const findInTree = (nodes, ancestors) => {
			for (const node of nodes) {
				const nextTrail = [...ancestors, node.folder];
				if (node.folder.id === activeFolderId) return {
					node,
					trail: nextTrail
				};
				const childHit = findInTree(node.children, nextTrail);
				if (childHit) return childHit;
			}
			return null;
		};
		const hit = findInTree(folderTree, []);
		return {
			currentFolderNode: hit?.node ?? null,
			activeFolderTrail: hit?.trail ?? []
		};
	}, [folderTree, activeFolderId]);
	const childFolderNodes = (0, import_react.useMemo)(() => {
		if (!isFolderNavActive) return [];
		if (activeFolderId === "all") return folderTree;
		return currentFolderNode?.children ?? [];
	}, [
		isFolderNavActive,
		activeFolderId,
		folderTree,
		currentFolderNode
	]);
	const shouldRestrictToDirectNotes = isFolderNavActive && !includeSubfolderNotes;
	const filteredNotes = (0, import_react.useMemo)(() => filterStudyNotes({
		notes,
		folders,
		notebooks,
		notebookScope: activeNotebookId,
		folderId: activeFolderId,
		includeSubfolders: !shouldRestrictToDirectNotes,
		tag: activeTag,
		query: deferredSearch
	}), [
		notes,
		folders,
		notebooks,
		activeNotebookId,
		activeFolderId,
		shouldRestrictToDirectNotes,
		activeTag,
		deferredSearch
	]);
	(0, import_react.useEffect)(() => {
		setVisibleNotesLimit(VISIBLE_NOTES_PAGE_SIZE);
	}, [
		activeNotebookId,
		activeFolderId,
		activeTag,
		deferredSearch,
		includeSubfolderNotes
	]);
	const visibleNotes = (0, import_react.useMemo)(() => filteredNotes.slice(0, visibleNotesLimit), [filteredNotes, visibleNotesLimit]);
	const activeNote = (0, import_react.useMemo)(() => {
		if (activeNoteId) {
			const exact = notes.find((n) => n.id === activeNoteId);
			if (exact) return exact;
		}
		return filteredNotes[0] ?? notes[0] ?? null;
	}, [
		notes,
		activeNoteId,
		filteredNotes
	]);
	const isMobileNoteOpen = !isDesktopSplit && mobilePane === "editor" && Boolean(activeNote);
	const effectiveNoteMode = noteMode;
	const isEditingNote = effectiveNoteMode === "edit" || effectiveNoteMode === "split";
	const effectiveNoteAppearance = (0, import_react.useMemo)(() => resolveEffectiveNoteAppearance(activeNote?.appearance, workspaceDefaultAppearance), [activeNote?.appearance, workspaceDefaultAppearance]);
	const activeFormats = (0, import_react.useMemo)(() => activeNote ? detectActiveMarkdownFormats(activeNote.content, cursorRange.start, cursorRange.end) : void 0, [
		activeNote,
		cursorRange.start,
		cursorRange.end
	]);
	(0, import_react.useEffect)(() => {
		onMobileFullScreenChange?.(isMobileNoteOpen);
		return () => onMobileFullScreenChange?.(false);
	}, [isMobileNoteOpen, onMobileFullScreenChange]);
	(0, import_react.useEffect)(() => {
		if (!activeNote) {
			setHistoryStack(createEditHistory(null, ""));
			return;
		}
		setHistoryStack((prev) => prev.noteId === activeNote.id ? prev : createEditHistory(activeNote.id, activeNote.content));
	}, [activeNote?.id]);
	useScrollLock(focusReadOpen);
	useBackHandler(() => {
		if (focusReadOpen) {
			setFocusReadOpen(false);
			return true;
		}
		return false;
	}, focusReadOpen, { dismissOnEscape: true });
	useBackHandler(() => {
		if (isMobileNoteOpen) {
			setMobilePane("browse");
			return true;
		}
		return false;
	}, isMobileNoteOpen);
	const todayIso = formatLocalDateIso();
	const dailyNoteExistsToday = (0, import_react.useMemo)(() => notes.some((n) => n.dailyDateIso === todayIso), [notes, todayIso]);
	const noteCountsByNotebook = (0, import_react.useMemo)(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const note of notes) if (note.notebookId) counts.set(note.notebookId, (counts.get(note.notebookId) ?? 0) + 1);
		return counts;
	}, [notes]);
	const unfiledNoteCount = (0, import_react.useMemo)(() => notes.filter((n) => !n.notebookId).length, [notes]);
	const dailyNoteCount = (0, import_react.useMemo)(() => notes.filter((n) => Boolean(n.isDailyNote || n.dailyDateIso)).length, [notes]);
	const noteOutline = (0, import_react.useMemo)(() => activeNote ? extractMarkdownOutline(activeNote.content) : [], [activeNote]);
	const findMatches = (0, import_react.useMemo)(() => activeNote && findBarOpen ? findNoteTextMatches(activeNote.content, findQuery) : [], [
		activeNote,
		findBarOpen,
		findQuery
	]);
	(0, import_react.useEffect)(() => {
		setFindMatchIdx(0);
	}, [findQuery, activeNote?.id]);
	(0, import_react.useEffect)(() => {
		setShowOutlineMenu(false);
		setShowFocusOutlineMenu(false);
		setSlashTrigger(null);
	}, [activeNote?.id, effectiveNoteMode]);
	(0, import_react.useEffect)(() => {
		if (!showTemplateMenu) return;
		const onPointerDown = (e) => {
			const target = e.target;
			if (templateMenuRef.current && target && !templateMenuRef.current.contains(target)) setShowTemplateMenu(false);
		};
		const onKey = (e) => {
			if (e.key === "Escape") setShowTemplateMenu(false);
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKey);
		};
	}, [showTemplateMenu]);
	(0, import_react.useEffect)(() => {
		if (!showOutlineMenu && !showFocusOutlineMenu) return;
		const onPointerDown = (e) => {
			const target = e.target;
			if (showOutlineMenu && outlineMenuRef.current && target && !outlineMenuRef.current.contains(target)) setShowOutlineMenu(false);
			if (showFocusOutlineMenu && focusOutlineMenuRef.current && target && !focusOutlineMenuRef.current.contains(target) && !focusOutlineDropdownRef.current?.contains(target)) setShowFocusOutlineMenu(false);
		};
		const onKey = (e) => {
			if (e.key === "Escape") {
				setShowOutlineMenu(false);
				setShowFocusOutlineMenu(false);
			}
		};
		window.addEventListener("pointerdown", onPointerDown);
		window.addEventListener("keydown", onKey);
		return () => {
			window.removeEventListener("pointerdown", onPointerDown);
			window.removeEventListener("keydown", onKey);
		};
	}, [showOutlineMenu, showFocusOutlineMenu]);
	(0, import_react.useEffect)(() => {
		if (!activeNote) return;
		const onKeyDown = (e) => {
			if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === "f" && (isDesktopSplit || isMobileNoteOpen) && !focusReadOpen && !showCitePicker && !showHighlightPicker && !showObsidianImport && !showOverflowSheet) {
				e.preventDefault();
				setFindBarOpen(true);
				window.setTimeout(() => {
					findInputRef.current?.focus();
					findInputRef.current?.select();
				}, 20);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [
		activeNote,
		isDesktopSplit,
		isMobileNoteOpen,
		focusReadOpen,
		showCitePicker,
		showHighlightPicker,
		showObsidianImport,
		showOverflowSheet
	]);
	const autocompleteOptions = (0, import_react.useMemo)(() => {
		if (!autocompleteTrigger) return [];
		const q = autocompleteTrigger.query.trim();
		const qLower = q.toLowerCase();
		if (autocompleteTrigger.kind === "wikilink") {
			const matches = notes.filter((n) => !activeNote || n.id !== activeNote.id).filter((n) => !qLower || n.title.toLowerCase().includes(qLower)).slice(0, 6).map((n) => ({
				key: `note-${n.id}`,
				kind: "wikilink",
				label: n.title || "Untitled Note",
				sublabel: "Link note",
				value: n.title || "Untitled Note"
			}));
			if (q.length > 0 && !linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(q))) matches.push({
				key: `create-note-${qLower}`,
				kind: "wikilink",
				label: `Link & create [[${q}]]`,
				sublabel: "New note",
				value: q,
				isCreate: true
			});
			return matches;
		}
		const tagMatches = tagStats.filter((t) => !qLower || t.tag.toLowerCase().includes(qLower)).slice(0, 6).map((t) => ({
			key: `tag-${t.tag}`,
			kind: "tag",
			label: `#${t.tag}`,
			sublabel: `${t.count} ${t.count === 1 ? "note" : "notes"}`,
			value: t.tag
		}));
		if (q.length > 0 && !tagStats.some((t) => t.tag.toLowerCase() === qLower)) tagMatches.push({
			key: `create-tag-${qLower}`,
			kind: "tag",
			label: `Add tag #${q}`,
			sublabel: "New tag",
			value: q,
			isCreate: true
		});
		return tagMatches;
	}, [
		autocompleteTrigger,
		notes,
		activeNote,
		linkGraph.byNormalizedTitle,
		tagStats
	]);
	(0, import_react.useEffect)(() => {
		setAutocompleteIdx(0);
	}, [autocompleteTrigger?.kind, autocompleteTrigger?.query]);
	const availableFoldersForActiveNote = (0, import_react.useMemo)(() => {
		if (!activeNote) return [];
		return folders.filter((f) => activeNote.notebookId ? !f.notebookId || f.notebookId === activeNote.notebookId : true).map((f) => ({
			id: f.id,
			pathLabel: getFolderBreadcrumbPath(f.id, folders).join(" / ") || f.name
		})).sort((a, b) => a.pathLabel.localeCompare(b.pathLabel));
	}, [activeNote, folders]);
	const activeNoteGraph = (0, import_react.useMemo)(() => {
		if (!activeNote) return {
			outgoing: [],
			backlinks: []
		};
		return linkGraph.byNoteId.get(activeNote.id) ?? {
			outgoing: [],
			backlinks: []
		};
	}, [activeNote, linkGraph]);
	const activeNotebookMeta = (0, import_react.useMemo)(() => activeNote?.notebookId ? notebooksById.get(activeNote.notebookId) ?? null : null, [activeNote?.notebookId, notebooksById]);
	const activeFolderLabel = (0, import_react.useMemo)(() => {
		if (!activeNote?.folderId) return null;
		const path = getFolderBreadcrumbPath(activeNote.folderId, folders);
		return path.length > 0 ? path.join(" / ") : null;
	}, [activeNote?.folderId, folders]);
	const activeFolderSegments = (0, import_react.useMemo)(() => {
		const segs = [];
		if (activeNotebookMeta) segs.push(activeNotebookMeta.name);
		if (activeNote?.folderId) segs.push(...getFolderBreadcrumbPath(activeNote.folderId, folders));
		return segs;
	}, [
		activeNotebookMeta,
		activeNote?.folderId,
		folders
	]);
	const activeFilterFolderName = (0, import_react.useMemo)(() => {
		if (activeFolderId === "all") return null;
		return folders.find((f) => f.id === activeFolderId)?.name ?? null;
	}, [activeFolderId, folders]);
	const activeFilterCount = (activeNotebookId !== "all" ? 1 : 0) + (activeFolderId !== "all" ? 1 : 0) + (activeTag ? 1 : 0);
	const markSavedFeedback = (0, import_react.useCallback)((immediate) => {
		if (saveIndicatorTimerRef.current !== null) window.clearTimeout(saveIndicatorTimerRef.current);
		if (immediate) {
			setSaveState("saved");
			saveIndicatorTimerRef.current = window.setTimeout(() => setSaveState("idle"), 1600);
		} else {
			setSaveState("saving");
			saveIndicatorTimerRef.current = window.setTimeout(() => {
				setSaveState("saved");
				saveIndicatorTimerRef.current = window.setTimeout(() => setSaveState("idle"), 1400);
			}, 450);
		}
	}, []);
	const openExistingNoteInReadMode = (0, import_react.useCallback)((noteId, options) => {
		if (options?.pushHistory && activeNote && activeNote.id !== noteId) setNoteHistoryIds((prev) => pushNoteNavigationHistory(prev, activeNote.id, noteId));
		else if (!options?.pushHistory) setNoteHistoryIds([]);
		setActiveNoteId(noteId);
		setNoteMode("read");
		setMobilePane("editor");
		setAutocompleteTrigger(null);
		setShowOutlineMenu(false);
	}, [activeNote]);
	const handleNavigateBackNote = (0, import_react.useCallback)(() => {
		const existingIds = new Set(notes.map((n) => n.id));
		let remaining = noteHistoryIds;
		while (remaining.length > 0) {
			const { previousNoteId, nextHistory } = popNoteNavigationHistory(remaining);
			remaining = nextHistory;
			if (previousNoteId && existingIds.has(previousNoteId)) {
				setNoteHistoryIds(nextHistory);
				setActiveNoteId(previousNoteId);
				setNoteMode("read");
				setAutocompleteTrigger(null);
				setShowOutlineMenu(false);
				return;
			}
		}
		setNoteHistoryIds([]);
	}, [noteHistoryIds, notes]);
	const slashOptions = (0, import_react.useMemo)(() => slashTrigger ? filterSlashCommands(slashTrigger.query, 10) : [], [slashTrigger]);
	(0, import_react.useEffect)(() => {
		setSlashIdx(0);
	}, [slashTrigger?.query]);
	const handleCreateNote = (0, import_react.useCallback)((overrides) => {
		const now = Date.now();
		const targetNotebookId = activeNotebookId !== "all" && activeNotebookId !== "daily" && activeNotebookId !== "unfiled" ? activeNotebookId : void 0;
		const targetFolderId = activeFolderId !== "all" ? activeFolderId : void 0;
		const initialContent = overrides?.content ?? "";
		const seedTags = [...activeTag ? [activeTag] : [], ...overrides?.tags ?? []];
		const initialTags = mergeTagsWithInlineContent(seedTags, initialContent);
		const created = {
			id: createVaultEntityId("note"),
			title: overrides?.title?.trim() || "Untitled Note",
			content: initialContent,
			...targetNotebookId ? { notebookId: targetNotebookId } : {},
			...targetFolderId ? { folderId: targetFolderId } : {},
			tags: initialTags,
			bookCitations: [],
			pinned: false,
			createdAt: now,
			updatedAt: now
		};
		if (overrides?.pushHistoryFromId) setNoteHistoryIds((prev) => pushNoteNavigationHistory(prev, overrides.pushHistoryFromId, created.id));
		else setNoteHistoryIds([]);
		onSaveNoteImmediate(created);
		setActiveNoteId(created.id);
		setHistoryStack(createEditHistory(created.id, initialContent));
		setNoteMode("edit");
		setMobilePane("editor");
		setAutocompleteTrigger(null);
		setSlashTrigger(null);
		setShowOutlineMenu(false);
		window.setTimeout(() => {
			if (!overrides?.title && titleInputRef.current) {
				titleInputRef.current.focus();
				titleInputRef.current.select();
			} else textareaRef.current?.focus();
		}, 45);
		return created;
	}, [
		activeNotebookId,
		activeFolderId,
		activeTag,
		onSaveNoteImmediate
	]);
	const handleOpenDaily = () => {
		const note = onOpenOrCreateDailyNote();
		setNoteHistoryIds([]);
		setActiveNoteId(note.id);
		setHistoryStack(createEditHistory(note.id, note.content));
		const isFreshDaily = !note.content.trim();
		setNoteMode(isFreshDaily ? "edit" : "read");
		setMobilePane("editor");
		setAutocompleteTrigger(null);
		if (isFreshDaily) window.setTimeout(() => textareaRef.current?.focus(), 45);
		onNotify?.({
			tone: "info",
			message: `Opened Daily Study Log (${note.dailyDateIso ?? todayIso}).`
		});
	};
	const handleOpenOrCreateWikilinkTarget = (0, import_react.useCallback)((targetTitle) => {
		const key = normalizeNoteTitleKey(targetTitle);
		const existing = linkGraph.byNormalizedTitle.get(key);
		if (existing) {
			openExistingNoteInReadMode(existing.id, { pushHistory: true });
			return;
		}
		const created = handleCreateNote({
			title: targetTitle.trim(),
			content: "",
			pushHistoryFromId: activeNote?.id
		});
		onNotify?.({
			tone: "success",
			message: `Created linked note "${created.title}".`
		});
	}, [
		linkGraph.byNormalizedTitle,
		openExistingNoteInReadMode,
		handleCreateNote,
		activeNote?.id,
		onNotify
	]);
	const handleCreateNotebookSubmit = (e) => {
		e.preventDefault();
		const trimmed = newNotebookName.trim();
		if (!trimmed) return;
		const now = Date.now();
		const nb = {
			id: createVaultEntityId("nb"),
			name: trimmed,
			color: newNotebookColor,
			createdAt: now,
			updatedAt: now
		};
		onSaveNotebook(nb);
		setActiveNotebookId(nb.id);
		setActiveFolderId("all");
		setNewNotebookName("");
		setShowNewNotebookForm(false);
		onNotify?.({
			tone: "success",
			message: `Created notebook "${nb.name}".`
		});
	};
	const handleCreateFolderSubmit = (e) => {
		e.preventDefault();
		const trimmed = newFolderName.trim();
		if (!trimmed) return;
		const now = Date.now();
		const scopedNotebookId = newFolderParentId ? folders.find((f) => f.id === newFolderParentId)?.notebookId : activeNotebookId !== "all" && activeNotebookId !== "daily" && activeNotebookId !== "unfiled" ? activeNotebookId : void 0;
		const folder = {
			id: createVaultEntityId("fld"),
			name: trimmed,
			...scopedNotebookId ? { notebookId: scopedNotebookId } : {},
			...newFolderParentId ? { parentId: newFolderParentId } : {},
			createdAt: now,
			updatedAt: now
		};
		onSaveFolder(folder);
		if (newFolderParentId) setExpandedFolderIds((prev) => new Set(prev).add(newFolderParentId));
		setActiveFolderId(folder.id);
		setNewFolderName("");
		setNewFolderParentId(null);
		setShowNewFolderForm(false);
		onNotify?.({
			tone: "success",
			message: `Created folder "${folder.name}".`
		});
	};
	const handleUpdateActiveNote = (0, import_react.useCallback)((patch, immediate = false) => {
		if (!activeNote) return;
		const nextContent = patch.content !== void 0 ? patch.content : activeNote.content;
		const prevContentTags = new Set(mergeTagsWithInlineContent([], activeNote.content));
		const baseTags = patch.tags !== void 0 ? patch.tags : activeNote.tags.filter((t) => !prevContentTags.has(t));
		const nextNote = {
			...activeNote,
			...patch,
			tags: mergeTagsWithInlineContent(baseTags, nextContent),
			updatedAt: Date.now()
		};
		if (immediate) onSaveNoteImmediate(nextNote);
		else onScheduleNoteAutosave(nextNote);
		markSavedFeedback(immediate);
	}, [
		activeNote,
		onSaveNoteImmediate,
		onScheduleNoteAutosave,
		markSavedFeedback
	]);
	const handleEnterEditMode = (0, import_react.useCallback)((mode = "edit") => {
		if (!activeNote) return;
		setNoteMode(mode);
		setHistoryStack((prev) => prev.noteId === activeNote.id ? prev : createEditHistory(activeNote.id, activeNote.content));
		window.setTimeout(() => {
			const target = textareaRef.current;
			if (target) target.focus();
		}, 35);
	}, [activeNote]);
	const handleDoneEditing = (0, import_react.useCallback)(() => {
		if (activeNote) {
			onSaveNoteImmediate(activeNote);
			markSavedFeedback(true);
		}
		setAutocompleteTrigger(null);
		setSlashTrigger(null);
		setNoteMode("read");
		if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
	}, [
		activeNote,
		onSaveNoteImmediate,
		markSavedFeedback
	]);
	const handleTextareaChange = (nextVal, selStart, selEnd) => {
		const start = selStart ?? nextVal.length;
		const end = selEnd ?? start;
		setCursorRange({
			start,
			end
		});
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextVal,
			selStart: start,
			selEnd: end,
			source: "typing"
		}));
		handleUpdateActiveNote({ content: nextVal }, false);
		if (selStart !== null) {
			const nextAuto = detectEditorAutocompleteTrigger(nextVal, selStart);
			setAutocompleteTrigger(nextAuto);
			setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(nextVal, selStart));
		} else {
			setAutocompleteTrigger(null);
			setSlashTrigger(null);
		}
	};
	const restoreCursorSelection = (start, end) => {
		setCursorRange({
			start,
			end
		});
		window.setTimeout(() => {
			const target = textareaRef.current;
			if (!target) return;
			target.focus();
			target.setSelectionRange(start, end);
		}, 15);
	};
	const handleSelectOutlineItem = (0, import_react.useCallback)((item, inFocusModal = false) => {
		setShowOutlineMenu(false);
		setShowFocusOutlineMenu(false);
		if (inFocusModal || effectiveNoteMode !== "edit") {
			const target = (inFocusModal ? focusPreviewRef.current : readPreviewRef.current)?.querySelector(`[id="${CSS.escape(item.domId)}"]`) ?? document.getElementById(item.domId);
			if (target) {
				target.scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
				return;
			}
		}
		const el = textareaRef.current;
		if (el && activeNote) {
			const end = Math.min(activeNote.content.length, item.charOffset + item.text.length);
			el.focus();
			el.setSelectionRange(item.charOffset, end);
			const totalLines = Math.max(1, activeNote.content.split("\n").length);
			const ratio = Math.max(0, Math.min(1, (item.lineIndex - 1) / totalLines));
			el.scrollTop = Math.max(0, ratio * el.scrollHeight - 40);
		}
	}, [effectiveNoteMode, activeNote]);
	const handleJumpFindMatch = (0, import_react.useCallback)((targetIdx) => {
		if (!activeNote || findMatches.length === 0) return;
		const wrapped = (targetIdx % findMatches.length + findMatches.length) % findMatches.length;
		setFindMatchIdx(wrapped);
		const match = findMatches[wrapped];
		if (!match) return;
		if (effectiveNoteMode === "edit" || effectiveNoteMode === "split") {
			const el = textareaRef.current;
			if (el) {
				el.focus();
				el.setSelectionRange(match.start, match.end);
				const linesBefore = activeNote.content.slice(0, match.start).split("\n").length;
				const totalLines = Math.max(1, activeNote.content.split("\n").length);
				const ratio = Math.max(0, Math.min(1, (linesBefore - 2) / totalLines));
				el.scrollTop = Math.max(0, ratio * el.scrollHeight - 48);
			}
		}
		if (effectiveNoteMode === "read" || effectiveNoteMode === "split") {
			const container = readPreviewRef.current;
			if (container) {
				const markEl = container.querySelector(`[data-testid="note-search-match"][data-match-index="${wrapped}"]`);
				if (markEl) markEl.scrollIntoView({
					behavior: "smooth",
					block: "center"
				});
				else {
					const hit = findTextRangeInContainer(container, findQuery, wrapped);
					if (hit) {
						hit.element?.scrollIntoView({
							behavior: "smooth",
							block: "center"
						});
						const sel = window.getSelection();
						if (sel) {
							sel.removeAllRanges();
							sel.addRange(hit.range);
						}
					}
				}
			}
		}
	}, [
		activeNote,
		findMatches,
		effectiveNoteMode,
		findQuery
	]);
	const handleApplyMarkdownEdit = (0, import_react.useCallback)((kind) => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const selStart = el ? el.selectionStart ?? activeNote.content.length : activeNote.content.length;
		const selEnd = el ? el.selectionEnd ?? selStart : selStart;
		const res = applyMarkdownEditAction(activeNote.content, kind, selStart, selEnd);
		setHistoryStack((prev) => {
			const seeded = pushEditHistory(prev, {
				text: activeNote.content,
				selStart,
				selEnd,
				source: "toolbar"
			});
			return pushEditHistory(seeded, {
				text: res.nextValue,
				selStart: res.nextCursorStart,
				selEnd: res.nextCursorEnd,
				source: "toolbar"
			});
		});
		handleUpdateActiveNote({ content: res.nextValue }, false);
		if (noteMode === "read") setNoteMode("edit");
		restoreCursorSelection(res.nextCursorStart, res.nextCursorEnd);
	}, [
		activeNote,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleInsertCalloutPreset = (0, import_react.useCallback)((preset) => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const content = activeNote.content;
		const start = el ? el.selectionStart ?? content.length : content.length;
		const end = el ? el.selectionEnd ?? start : start;
		const insertion = `${start > 0 && content[start - 1] !== "\n" ? "\n\n" : ""}${preset.syntax}`;
		const nextContent = content.slice(0, start) + insertion + content.slice(end);
		const nextCursor = start + insertion.length;
		setHistoryStack((prev) => {
			const seeded = pushEditHistory(prev, {
				text: content,
				selStart: start,
				selEnd: end,
				source: "toolbar"
			});
			return pushEditHistory(seeded, {
				text: nextContent,
				selStart: nextCursor,
				selEnd: nextCursor,
				source: "toolbar"
			});
		});
		handleUpdateActiveNote({ content: nextContent }, false);
		if (noteMode === "read") setNoteMode("edit");
		restoreCursorSelection(nextCursor, nextCursor);
	}, [
		activeNote,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleCreateNoteFromTemplate = (0, import_react.useCallback)((tpl) => {
		setShowTemplateMenu(false);
		handleCreateNote({
			title: tpl.defaultTitle,
			content: tpl.body,
			tags: tpl.defaultTags
		});
		onNotify?.({
			tone: "success",
			message: `Created note from ${tpl.label} template.`
		});
	}, [handleCreateNote, onNotify]);
	const handleApplyTemplateToActiveNote = (0, import_react.useCallback)((tpl) => {
		if (!activeNote) return;
		const applied = applyTemplateToNoteContent(activeNote.title, activeNote.content, activeNote.tags, tpl);
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: applied.nextContent,
			selStart: applied.nextContent.length,
			selEnd: applied.nextContent.length,
			source: "toolbar"
		}));
		handleUpdateActiveNote({
			title: applied.nextTitle,
			content: applied.nextContent,
			tags: applied.nextTags
		}, true);
		setNoteMode("edit");
		setSlashTrigger(null);
		window.setTimeout(() => textareaRef.current?.focus(), 35);
		onNotify?.({
			tone: "info",
			message: `Applied ${tpl.label} template.`
		});
	}, [
		activeNote,
		handleUpdateActiveNote,
		onNotify
	]);
	const handleOpenTableBuilder = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const start = el ? el.selectionStart ?? activeNote.content.length : activeNote.content.length;
		const end = el ? el.selectionEnd ?? start : start;
		setCursorRange({
			start,
			end
		});
		setDetectedTable(detectMarkdownTableAtCursor(activeNote.content, start));
		setTableBuilderOpen(true);
	}, [activeNote]);
	const handleConfirmTableBuilder = (0, import_react.useCallback)((draft) => {
		if (!activeNote) return;
		const res = applyTableDraftToText(activeNote.content, draft, {
			start: cursorRange.start,
			end: cursorRange.end,
			existingRange: detectedTable ? {
				startOffset: detectedTable.startOffset,
				endOffset: detectedTable.endOffset
			} : null
		});
		setTableBuilderOpen(false);
		setDetectedTable(null);
		setHistoryStack((prev) => {
			const seeded = pushEditHistory(prev, {
				text: activeNote.content,
				selStart: cursorRange.start,
				selEnd: cursorRange.end,
				source: "toolbar"
			});
			return pushEditHistory(seeded, {
				text: res.nextValue,
				selStart: res.nextCursorStart,
				selEnd: res.nextCursorEnd,
				source: "toolbar"
			});
		});
		handleUpdateActiveNote({ content: res.nextValue }, false);
		if (noteMode === "read") setNoteMode("edit");
		restoreCursorSelection(res.nextCursorStart, res.nextCursorEnd);
	}, [
		activeNote,
		cursorRange.start,
		cursorRange.end,
		detectedTable,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleOpenCalloutPicker = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const start = el ? el.selectionStart ?? activeNote.content.length : activeNote.content.length;
		const end = el ? el.selectionEnd ?? start : start;
		setCursorRange({
			start,
			end
		});
		setCalloutInitialBody(activeNote.content.slice(start, end));
		setCalloutPickerOpen(true);
	}, [activeNote]);
	const handleInsertCustomCallout = (0, import_react.useCallback)((calloutMd) => {
		if (!activeNote) return;
		const content = activeNote.content;
		const { start, end } = cursorRange;
		const before = content.slice(0, start);
		const after = content.slice(end);
		const leading = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
		const nextContent = before + `${leading}${calloutMd}${after.length === 0 || after.startsWith("\n") ? "" : "\n"}` + after;
		const nextCursor = before.length + leading.length + calloutMd.length;
		setCalloutPickerOpen(false);
		setHistoryStack((prev) => {
			const seeded = pushEditHistory(prev, {
				text: content,
				selStart: start,
				selEnd: end,
				source: "toolbar"
			});
			return pushEditHistory(seeded, {
				text: nextContent,
				selStart: nextCursor,
				selEnd: nextCursor,
				source: "toolbar"
			});
		});
		handleUpdateActiveNote({ content: nextContent }, false);
		if (noteMode === "read") setNoteMode("edit");
		restoreCursorSelection(nextCursor, nextCursor);
	}, [
		activeNote,
		cursorRange,
		handleUpdateActiveNote,
		noteMode
	]);
	const handleSplitEditorScroll = (0, import_react.useCallback)(() => {
		if (effectiveNoteMode !== "split" || syncingSplitScrollRef.current) return;
		const ta = textareaRef.current;
		const pv = readPreviewRef.current;
		if (!ta || !pv) return;
		const maxTa = ta.scrollHeight - ta.clientHeight;
		const maxPv = pv.scrollHeight - pv.clientHeight;
		if (maxTa <= 0 || maxPv <= 0) return;
		syncingSplitScrollRef.current = true;
		pv.scrollTop = ta.scrollTop / maxTa * maxPv;
		window.requestAnimationFrame(() => {
			syncingSplitScrollRef.current = false;
		});
	}, [effectiveNoteMode]);
	const handleCommitSlashCommand = (0, import_react.useCallback)((cmd) => {
		if (!activeNote || !slashTrigger) return;
		const content = activeNote.content;
		if (cmd.id === "table") {
			const cleaned = content.slice(0, slashTrigger.startIdx) + content.slice(slashTrigger.endIdx);
			setSlashTrigger(null);
			handleUpdateActiveNote({ content: cleaned }, false);
			setCursorRange({
				start: slashTrigger.startIdx,
				end: slashTrigger.startIdx
			});
			setDetectedTable(null);
			setTableBuilderOpen(true);
			return;
		}
		if (cmd.kind === "wikilink") {
			const res = applySlashCommandInsertion(content, slashTrigger, cmd);
			setHistoryStack((prev) => pushEditHistory(prev, {
				text: res.nextValue,
				selStart: res.nextCursor,
				selEnd: res.nextCursor,
				source: "toolbar"
			}));
			handleUpdateActiveNote({ content: res.nextValue }, false);
			setSlashTrigger(null);
			setAutocompleteTrigger({
				kind: "wikilink",
				startIdx: slashTrigger.startIdx,
				endIdx: res.nextCursor,
				query: ""
			});
			restoreCursorSelection(res.nextCursor, res.nextCursor);
			return;
		}
		if (cmd.kind === "template" && cmd.templateId) {
			const tpl = CLINICAL_NOTE_TEMPLATES.find((t) => t.id === cmd.templateId);
			if (tpl) {
				if (!(content.slice(0, slashTrigger.startIdx) + content.slice(slashTrigger.endIdx)).trim()) {
					const applied = applyTemplateToNoteContent(activeNote.title, "", activeNote.tags, tpl);
					setHistoryStack((prev) => pushEditHistory(prev, {
						text: applied.nextContent,
						selStart: 0,
						selEnd: 0,
						source: "toolbar"
					}));
					handleUpdateActiveNote({
						title: applied.nextTitle,
						content: applied.nextContent,
						tags: applied.nextTags
					}, true);
					setSlashTrigger(null);
					window.setTimeout(() => textareaRef.current?.focus(), 20);
					return;
				}
			}
		}
		const res = applySlashCommandInsertion(content, slashTrigger, cmd);
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: res.nextValue,
			selStart: res.nextCursor,
			selEnd: res.nextCursor,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: res.nextValue }, false);
		setSlashTrigger(null);
		restoreCursorSelection(res.nextCursor, res.nextCursor);
	}, [
		activeNote,
		slashTrigger,
		handleUpdateActiveNote
	]);
	const handleUndoEdit = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const { nextStack, snapshot } = undoEditHistory(historyStack);
		if (!snapshot) return;
		setHistoryStack(nextStack);
		handleUpdateActiveNote({ content: snapshot.text }, false);
		setAutocompleteTrigger(detectEditorAutocompleteTrigger(snapshot.text, snapshot.selStart));
		restoreCursorSelection(snapshot.selStart, snapshot.selEnd);
	}, [
		activeNote,
		historyStack,
		handleUpdateActiveNote
	]);
	const handleRedoEdit = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		const { nextStack, snapshot } = redoEditHistory(historyStack);
		if (!snapshot) return;
		setHistoryStack(nextStack);
		handleUpdateActiveNote({ content: snapshot.text }, false);
		setAutocompleteTrigger(detectEditorAutocompleteTrigger(snapshot.text, snapshot.selStart));
		restoreCursorSelection(snapshot.selStart, snapshot.selEnd);
	}, [
		activeNote,
		historyStack,
		handleUpdateActiveNote
	]);
	const handleToggleChecklistAtLine = (0, import_react.useCallback)((lineIndex) => {
		if (!activeNote) return;
		const nextContent = toggleMarkdownChecklistLine(activeNote.content, lineIndex);
		if (nextContent === activeNote.content) return;
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: 0,
			selEnd: 0,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: nextContent }, true);
	}, [activeNote, handleUpdateActiveNote]);
	const handleResizeTableInActiveNote = (0, import_react.useCallback)((tableIdx, nextCols, nextRows) => {
		if (!activeNote) return;
		const nextContent = updateNthMarkdownTableSizing(activeNote.content, tableIdx, nextCols, nextRows);
		if (nextContent === activeNote.content) return;
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: 0,
			selEnd: 0,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: nextContent }, true);
	}, [activeNote, handleUpdateActiveNote]);
	const handleCommitAutocompleteSelection = (option) => {
		if (!activeNote) return;
		const trigger = autocompleteTrigger;
		const content = activeNote.content;
		const replacement = option.kind === "wikilink" ? `[[${option.value}]]` : `#${option.value} `;
		let nextContent;
		let nextCursor;
		if (trigger) {
			nextContent = content.slice(0, trigger.startIdx) + replacement + content.slice(trigger.endIdx);
			nextCursor = trigger.startIdx + replacement.length;
		} else {
			const el = textareaRef.current;
			const start = el ? el.selectionStart ?? content.length : content.length;
			const end = el ? el.selectionEnd ?? content.length : content.length;
			nextContent = content.slice(0, start) + replacement + content.slice(end);
			nextCursor = start + replacement.length;
		}
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: nextCursor,
			selEnd: nextCursor,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: nextContent }, true);
		setAutocompleteTrigger(null);
		restoreCursorSelection(nextCursor, nextCursor);
	};
	const handleInsertWikilinkFromToolbar = () => {
		if (!activeNote) return;
		if (noteMode === "read") setNoteMode("edit");
		const el = textareaRef.current;
		const start = el ? el.selectionStart ?? activeNote.content.length : activeNote.content.length;
		const end = el ? el.selectionEnd ?? activeNote.content.length : activeNote.content.length;
		const selected = activeNote.content.slice(start, end).trim();
		const insertion = selected ? `[[${selected}]]` : "[[";
		const nextContent = activeNote.content.slice(0, start) + insertion + activeNote.content.slice(end);
		const cursorPos = start + insertion.length;
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: cursorPos,
			selEnd: cursorPos,
			source: "toolbar"
		}));
		handleUpdateActiveNote({ content: nextContent }, false);
		if (!selected) setAutocompleteTrigger({
			kind: "wikilink",
			startIdx: start,
			endIdx: cursorPos,
			query: ""
		});
		restoreCursorSelection(cursorPos, cursorPos);
	};
	const handleAddCitation = (citation, alsoInsertIntoBody) => {
		if (!activeNote) return;
		const nextCitations = [...activeNote.bookCitations, citation];
		let nextContent = activeNote.content;
		if (alsoInsertIntoBody) {
			const quoteLine = formatTextbookCitationMarkdown(citation);
			nextContent = nextContent.trimEnd() ? `${nextContent.trimEnd()}\n\n${quoteLine}\n` : `${quoteLine}\n`;
			setHistoryStack((prev) => pushEditHistory(prev, {
				text: nextContent,
				selStart: nextContent.length,
				selEnd: nextContent.length,
				source: "toolbar"
			}));
		}
		handleUpdateActiveNote({
			bookCitations: nextCitations,
			...alsoInsertIntoBody ? { content: nextContent } : {}
		}, true);
		onNotify?.({
			tone: "success",
			message: `Cited ${citation.bookTitle} (p. ${citation.pageNumber}).`
		});
	};
	const handleInsertPickedHighlight = (0, import_react.useCallback)((params) => {
		if (!activeNote) return;
		const el = textareaRef.current;
		const content = activeNote.content;
		const start = el ? el.selectionStart ?? content.length : content.length;
		const end = el ? el.selectionEnd ?? content.length : content.length;
		const before = content.slice(0, start).trimEnd();
		const after = content.slice(end).trimStart();
		const nextContent = [
			before,
			params.markdown,
			after
		].filter(Boolean).join("\n\n");
		const nextCitations = activeNote.bookCitations.some((c) => c.bookId === params.citation.bookId && c.pageNumber === params.citation.pageNumber && (c.topicId ?? "") === (params.citation.topicId ?? "")) ? activeNote.bookCitations : [...activeNote.bookCitations, {
			id: createVaultEntityId("cite"),
			...params.citation
		}];
		setHistoryStack((prev) => pushEditHistory(prev, {
			text: nextContent,
			selStart: nextContent.length,
			selEnd: nextContent.length,
			source: "toolbar"
		}));
		handleUpdateActiveNote({
			content: nextContent,
			bookCitations: nextCitations
		}, true);
		onNotify?.({
			tone: "success",
			message: `Inserted highlight from ${params.citation.bookTitle} (p. ${params.citation.pageNumber}).`
		});
	}, [
		activeNote,
		handleUpdateActiveNote,
		onNotify
	]);
	const handleAttachMediaFiles = (0, import_react.useCallback)(async (rawFiles) => {
		if (!activeNote || !onSaveNoteMediaAsset) return;
		const list = Array.from(rawFiles);
		if (list.length === 0) return;
		const snippets = [];
		let skippedCount = 0;
		let oversizedCount = 0;
		for (const file of list) {
			const classified = classifyNoteMediaFile(file.name, file.type);
			if (!classified) {
				skippedCount += 1;
				continue;
			}
			if (file.size > 26214400) {
				oversizedCount += 1;
				continue;
			}
			try {
				const saved = await onSaveNoteMediaAsset(file, {
					fileName: file.name,
					mimeType: classified.mimeType
				});
				const captionBase = saved.fileName.replace(/\.[^.]+$/, "").trim();
				snippets.push(formatNoteMediaMarkdown({
					mediaId: saved.id,
					fileName: saved.fileName,
					caption: captionBase || saved.fileName,
					kind: saved.kind
				}));
			} catch {
				skippedCount += 1;
			}
		}
		if (snippets.length > 0) {
			const el = textareaRef.current;
			const content = activeNote.content;
			const start = isEditingNote && el ? el.selectionStart ?? content.length : content.length;
			const end = isEditingNote && el ? el.selectionEnd ?? start : start;
			const blockText = snippets.join("\n\n");
			const before = content.slice(0, start);
			const after = content.slice(end);
			const prefix = before.length === 0 ? "" : before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
			const nextContent = `${before}${prefix}${blockText}${after.length === 0 ? "" : after.startsWith("\n\n") ? "" : after.startsWith("\n") ? "\n" : "\n\n"}${after}`;
			const nextCursor = before.length + prefix.length + blockText.length;
			setHistoryStack((prev) => pushEditHistory(prev, {
				text: nextContent,
				selStart: nextCursor,
				selEnd: nextCursor,
				source: "toolbar"
			}));
			handleUpdateActiveNote({ content: nextContent }, true);
			if (isEditingNote) restoreCursorSelection(nextCursor, nextCursor);
			onNotify?.({
				tone: "success",
				message: `Embedded ${snippets.length} attachment${snippets.length === 1 ? "" : "s"} into note.`
			});
		}
		if (oversizedCount > 0) onNotify?.({
			tone: "warning",
			message: `${oversizedCount} file${oversizedCount === 1 ? "" : "s"} exceeded the 25 MB offline attachment limit.`
		});
		else if (skippedCount > 0 && snippets.length === 0) onNotify?.({
			tone: "warning",
			message: "Unsupported file type. Attach PNG, JPG, WebP, GIF, SVG, audio, video, or PDF files."
		});
	}, [
		activeNote,
		onSaveNoteMediaAsset,
		noteMode,
		handleUpdateActiveNote,
		onNotify
	]);
	const handleRelinkMissingMedia = (0, import_react.useCallback)(async (missingTarget, file) => {
		if (!onSaveNoteMediaAsset) return;
		const classified = classifyNoteMediaFile(file.name, file.type);
		if (!classified) {
			onNotify?.({
				tone: "warning",
				message: "Unsupported attachment format. Choose an image, audio, video, or PDF."
			});
			return;
		}
		if (file.size > 26214400) {
			onNotify?.({
				tone: "warning",
				message: `"${file.name}" exceeds the 25 MB offline attachment limit.`
			});
			return;
		}
		const parsedId = parseVadeMediaUrl(missingTarget);
		const { cleanTarget } = extractTargetPathAndPage(missingTarget);
		const saved = await onSaveNoteMediaAsset(file, {
			...parsedId ? { id: parsedId.mediaId } : {},
			fileName: !parsedId && cleanTarget ? cleanTarget.split(/[\\/]/).filter(Boolean).pop() || file.name : file.name,
			...!parsedId && cleanTarget ? { vaultPath: cleanTarget } : {},
			mimeType: classified.mimeType
		});
		onNotify?.({
			tone: "success",
			message: `Attached "${saved.fileName}" locally.`
		});
	}, [onSaveNoteMediaAsset, onNotify]);
	const handleToggleBionicNotes = (0, import_react.useCallback)(() => {
		setBionicConfig((prev) => {
			const next = {
				...prev,
				enabled: !prev.enabled
			};
			saveBionicConfig(next);
			return next;
		});
	}, []);
	const handleUpdateRulerConfig = (0, import_react.useCallback)((updater) => {
		setRulerConfig((prev) => {
			const next = updater(prev);
			saveReadingRulerConfig(next);
			return next;
		});
	}, []);
	const handleAdjustNoteFontSize = (0, import_react.useCallback)((delta) => {
		setNoteFontSize((prev) => {
			const next = Math.max(14, Math.min(22, prev + delta));
			try {
				localStorage.setItem(NOTE_FOCUS_FONT_SIZE_KEY, String(next));
			} catch {}
			return next;
		});
	}, []);
	const isNoteDockActive = Boolean(activeNote) && effectiveNoteMode === "read" && noteDockOpen && (isMobileNoteOpen || isDesktopSplit);
	(0, import_react.useEffect)(() => {
		onNoteSpeechDockActiveChange?.(isNoteDockActive);
		return () => onNoteSpeechDockActiveChange?.(false);
	}, [isNoteDockActive, onNoteSpeechDockActiveChange]);
	const persistNoteDockOpen = (0, import_react.useCallback)((open) => {
		setNoteDockOpen(open);
		try {
			if (typeof localStorage !== "undefined") localStorage.setItem("vade_notes_follow_dock_v1", open ? "1" : "0");
		} catch {}
	}, []);
	const updateNoteSpeechPrefs = (0, import_react.useCallback)((updater) => {
		const next = saveSpeechPreferences(updater(speechPrefsRef.current));
		speechPrefsRef.current = next;
		setLocalSpeechPrefs(next);
		onUpdateSpeechPreferences?.(next);
	}, [onUpdateSpeechPreferences]);
	const handleStopNoteSpeech = (0, import_react.useCallback)(() => {
		noteSpeechRunNonceRef.current += 1;
		pendingAutoSpeechRef.current = false;
		if (noteSpeechSessionRef.current) {
			noteSpeechSessionRef.current.stop();
			noteSpeechSessionRef.current = null;
		}
		noteSpeechChunksRef.current = [];
		noteSpeechChunkIdxRef.current = 0;
		setNoteSpeechStatus("idle");
		setNoteSpeechSource(null);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!isNoteDockActive) {
			setPacerIsPlaying(false);
			handleStopNoteSpeech();
		}
	}, [isNoteDockActive, handleStopNoteSpeech]);
	(0, import_react.useEffect)(() => {
		setPacerIsPlaying(false);
		handleStopNoteSpeech();
		pacerCursorStore.setCursor(1, null, false);
	}, [
		activeNote?.id,
		handleStopNoteSpeech,
		pacerCursorStore
	]);
	const startNoteSpeechFromWord = (0, import_react.useCallback)((targetWordIndex = 0, preferLastChunk = false) => {
		if (!activeNote) return;
		const runNonce = ++noteSpeechRunNonceRef.current;
		setPacerIsPlaying(false);
		stopAllActiveVadeSpeech();
		if (noteSpeechSessionRef.current) {
			noteSpeechSessionRef.current.stop();
			noteSpeechSessionRef.current = null;
		}
		const words = noteWordsRef.current;
		const prefs = speechPrefsRef.current;
		const chunks = buildPageSpeechChunks(1, words, {
			expandClinicalNotation: prefs.expandClinicalNotation,
			customRules: prefs.customPronunciations
		});
		if (chunks.length === 0) {
			setNoteSpeechStatus("idle");
			onNotify?.({
				tone: "info",
				message: "Add readable text to this note before listening."
			});
			return;
		}
		let startChunkIdx = 0;
		if (preferLastChunk) startChunkIdx = chunks.length - 1;
		else if (targetWordIndex > 0) {
			const matchedIdx = chunks.findIndex((c) => c.endWordIndex >= targetWordIndex);
			startChunkIdx = matchedIdx >= 0 ? matchedIdx : 0;
		}
		const startWord = chunks[startChunkIdx].startWordIndex;
		pacerCursorStore.setCursor(1, startWord, true);
		noteSpeechChunksRef.current = chunks;
		noteSpeechChunkIdxRef.current = startChunkIdx;
		const session = startHybridSpeechSession({
			chunks,
			startChunkIndex: startChunkIdx,
			prefs,
			mediaContext: {
				title: activeNote.title || "Study Note",
				subtitle: activeNotebookMeta?.name ?? "Personal Study Notes"
			},
			callbacks: {
				onStatusChange: (snap) => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					setNoteSpeechStatus(snap.status);
					setNoteSpeechSource(snap.source);
					noteSpeechChunkIdxRef.current = snap.chunkIndex;
				},
				onWordChange: (_chunkPg, wordIdx) => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					pacerCursorStore.setCursor(1, wordIdx, false);
				},
				onChunkStart: (chunk) => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					noteSpeechChunkIdxRef.current = chunk.chunkIndex;
				},
				onSpeechUnavailable: (info) => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					noteSpeechSessionRef.current = null;
					setNoteSpeechStatus("idle");
					setNoteSpeechSource(null);
					onNotify?.({
						tone: "warning",
						message: info.message,
						...info.platform === "android" ? {
							actionLabel: "TTS Settings",
							onAction: () => {
								openAndroidTtsSettings();
							}
						} : {}
					});
				},
				onSequenceComplete: () => {
					if (noteSpeechRunNonceRef.current !== runNonce) return;
					noteSpeechSessionRef.current = null;
					setNoteSpeechStatus("idle");
				},
				onRequestPrevTrack: () => {
					startNoteSpeechFromWord(0, false);
				},
				onRequestNextTrack: () => {
					noteSpeechSessionRef.current?.stop();
					noteSpeechSessionRef.current = null;
					setNoteSpeechStatus("idle");
				}
			}
		});
		if (noteSpeechRunNonceRef.current !== runNonce) {
			session.stop();
			return;
		}
		noteSpeechSessionRef.current = session;
	}, [
		activeNote,
		activeNotebookMeta?.name,
		onNotify,
		pacerCursorStore
	]);
	(0, import_react.useEffect)(() => {
		noteSpeechSessionRef.current?.updatePreferences(localSpeechPrefs);
	}, [localSpeechPrefs]);
	(0, import_react.useEffect)(() => {
		if (!isNoteDockActive || localSpeechPrefs.dockMode === "speech" || !pacerIsPlaying) {
			if (pacerTimerRef.current !== null) {
				window.clearTimeout(pacerTimerRef.current);
				pacerTimerRef.current = null;
			}
			return;
		}
		let cancelled = false;
		const scheduleNextTick = () => {
			if (cancelled || !pacerIsPlayingRef.current) return;
			const words = noteWordsRef.current;
			if (words.length === 0) {
				setPacerIsPlaying(false);
				return;
			}
			const snap = pacerCursorStore.getSnapshot();
			const curIdx = snap.wordIndex ?? findFirstReadableWordIndex(words);
			if (curIdx === null) {
				setPacerIsPlaying(false);
				return;
			}
			if (snap.wordIndex === null) pacerCursorStore.setCursor(1, curIdx, false);
			const chunkTexts = resolveReadableWordRange(words, curIdx, pacerConfig.chunkSize).map((i) => words[i]?.text ?? "").filter(Boolean);
			const dwellMs = computePacerChunkDwellMs(chunkTexts, pacerConfig.wpm, pacerConfig.punctuationPauses);
			pacerTimerRef.current = window.setTimeout(() => {
				if (cancelled || !pacerIsPlayingRef.current) return;
				const latestWords = noteWordsRef.current;
				const nextIdx = findNextReadableWordIndex(latestWords, curIdx, 1, pacerConfig.chunkSize);
				if (nextIdx === null) {
					setPacerIsPlaying(false);
					onNotify?.({
						tone: "info",
						message: "Reached end of note."
					});
					return;
				}
				pacerCursorStore.setCursor(1, nextIdx, false);
				scheduleNextTick();
			}, dwellMs);
		};
		scheduleNextTick();
		return () => {
			cancelled = true;
			if (pacerTimerRef.current !== null) {
				window.clearTimeout(pacerTimerRef.current);
				pacerTimerRef.current = null;
			}
		};
	}, [
		isNoteDockActive,
		localSpeechPrefs.dockMode,
		pacerIsPlaying,
		pacerConfig.wpm,
		pacerConfig.chunkSize,
		pacerConfig.punctuationPauses,
		noteWordsVersion,
		pacerCursorStore,
		onNotify
	]);
	const handleNotePacerWordsChange = (0, import_react.useCallback)((words) => {
		noteWordsRef.current = words;
		setNoteWordsCount(words.length);
		setNoteWordsVersion((v) => v + 1);
		const snap = pacerCursorStore.getSnapshot();
		if (words.length === 0) {
			if (snap.wordIndex !== null) pacerCursorStore.setCursor(1, null, false);
			pendingAutoSpeechRef.current = false;
			return;
		}
		if (snap.wordIndex === null || snap.wordIndex >= words.length) {
			const first = findFirstReadableWordIndex(words);
			if (first !== null) pacerCursorStore.setCursor(1, first, false);
		}
		if (pendingAutoSpeechRef.current) {
			pendingAutoSpeechRef.current = false;
			const nextSnap = pacerCursorStore.getSnapshot();
			startNoteSpeechFromWord(nextSnap.wordIndex ?? 0, false);
		}
	}, [pacerCursorStore, startNoteSpeechFromWord]);
	const handleToggleNotePacerPlay = (0, import_react.useCallback)(() => {
		if (!isNoteDockActive) return;
		handleStopNoteSpeech();
		if (pacerIsPlayingRef.current) {
			setPacerIsPlaying(false);
			return;
		}
		const words = noteWordsRef.current;
		const first = findFirstReadableWordIndex(words);
		if (first === null) {
			onNotify?.({
				tone: "info",
				message: "No readable text in this note."
			});
			return;
		}
		const snap = pacerCursorStore.getSnapshot();
		if (snap.wordIndex === null || snap.wordIndex >= words.length) pacerCursorStore.setCursor(1, first, true);
		setPacerIsPlaying(true);
	}, [
		isNoteDockActive,
		handleStopNoteSpeech,
		pacerCursorStore,
		onNotify
	]);
	const handleStepNotePacer = (0, import_react.useCallback)((direction) => {
		const words = noteWordsRef.current;
		if (words.length === 0) return;
		const snap = pacerCursorStore.getSnapshot();
		const nextIdx = snap.wordIndex !== null ? findNextReadableWordIndex(words, snap.wordIndex, direction, pacerConfig.chunkSize) : direction === 1 ? findFirstReadableWordIndex(words) : findLastReadableChunkStartIndex(words, pacerConfig.chunkSize);
		if (nextIdx !== null) pacerCursorStore.setCursor(1, nextIdx, true);
		else setPacerIsPlaying(false);
	}, [pacerConfig.chunkSize, pacerCursorStore]);
	const handleStepNotePacerSentence = (0, import_react.useCallback)((direction) => {
		const words = noteWordsRef.current;
		if (words.length === 0) return;
		const snap = pacerCursorStore.getSnapshot();
		const nextIdx = findNextSentenceStartWordIndex(words, snap.wordIndex, direction);
		if (nextIdx !== null) pacerCursorStore.setCursor(1, nextIdx, true);
		else setPacerIsPlaying(false);
	}, [pacerCursorStore]);
	const handleAdjustNotePacerWpm = (0, import_react.useCallback)((delta) => {
		setPacerConfig((prev) => {
			const next = {
				...prev,
				wpm: Math.max(120, Math.min(600, prev.wpm + delta))
			};
			saveWordPacerConfig(next);
			return next;
		});
	}, []);
	const handleCycleNotePacerChunkSize = (0, import_react.useCallback)(() => {
		setPacerConfig((prev) => {
			const nextChunk = prev.chunkSize === 1 ? 2 : prev.chunkSize === 2 ? 3 : 1;
			const next = {
				...prev,
				chunkSize: nextChunk
			};
			saveWordPacerConfig(next);
			return next;
		});
	}, []);
	const handleToggleNoteSpeechPlay = (0, import_react.useCallback)(() => {
		if (!isNoteDockActive) return;
		if (noteSpeechStatusRef.current === "playing" || noteSpeechStatusRef.current === "loading") {
			noteSpeechSessionRef.current?.pause();
			return;
		}
		if (noteSpeechStatusRef.current === "paused" && noteSpeechSessionRef.current) {
			noteSpeechSessionRef.current.resume();
			return;
		}
		const snap = pacerCursorStore.getSnapshot();
		startNoteSpeechFromWord(snap.wordIndex ?? 0, false);
	}, [
		isNoteDockActive,
		pacerCursorStore,
		startNoteSpeechFromWord
	]);
	const handleNoteSpeechStepWord = (0, import_react.useCallback)((direction) => {
		const words = noteWordsRef.current;
		if (words.length === 0) return;
		const snap = pacerCursorStore.getSnapshot();
		const nextWordIdx = snap.wordIndex !== null ? findNextReadableWordIndex(words, snap.wordIndex, direction, 1) : direction === 1 ? findFirstReadableWordIndex(words) : findLastReadableChunkStartIndex(words, 1);
		if (nextWordIdx === null) return;
		pacerCursorStore.setCursor(1, nextWordIdx, true);
		if (noteSpeechSessionRef.current) {
			if (!noteSpeechSessionRef.current.jumpToWord(nextWordIdx) && noteSpeechStatusRef.current !== "paused") startNoteSpeechFromWord(nextWordIdx, false);
		}
	}, [pacerCursorStore, startNoteSpeechFromWord]);
	const handleNoteSpeechStepSentence = (0, import_react.useCallback)((direction) => {
		const chunks = noteSpeechChunksRef.current;
		const curChunkIdx = noteSpeechChunkIdxRef.current;
		if (noteSpeechSessionRef.current && chunks.length > 0) {
			const targetIdx = curChunkIdx + direction;
			if (targetIdx >= 0 && targetIdx < chunks.length) noteSpeechSessionRef.current.jumpToChunk(targetIdx);
			return;
		}
		const words = noteWordsRef.current;
		const snap = pacerCursorStore.getSnapshot();
		const nextSentenceIdx = findNextSentenceStartWordIndex(words, snap.wordIndex, direction);
		if (nextSentenceIdx !== null) startNoteSpeechFromWord(nextSentenceIdx, false);
	}, [pacerCursorStore, startNoteSpeechFromWord]);
	const handleChangeNoteDockMode = (0, import_react.useCallback)((nextMode) => {
		if (nextMode === "speech") setPacerIsPlaying(false);
		else handleStopNoteSpeech();
		updateNoteSpeechPrefs((prev) => ({
			...prev,
			dockMode: nextMode
		}));
	}, [handleStopNoteSpeech, updateNoteSpeechPrefs]);
	const handleNoteSelectWord = (0, import_react.useCallback)((wordIndex) => {
		const words = noteWordsRef.current;
		const resolvedIdx = (words.length > 0 ? resolveReadableWordRange(words, wordIndex, 1) : [wordIndex])[0] ?? wordIndex;
		pacerCursorStore.setCursor(1, resolvedIdx, true);
		if (speechPrefsRef.current.dockMode === "speech" && (noteSpeechSessionRef.current !== null || noteSpeechStatusRef.current !== "idle")) startNoteSpeechFromWord(resolvedIdx, false);
	}, [pacerCursorStore, startNoteSpeechFromWord]);
	const handleTopListenButtonClick = (0, import_react.useCallback)(() => {
		if (!activeNote) return;
		if (effectiveNoteMode !== "read") handleDoneEditing();
		if (noteSpeechStatusRef.current === "playing" || noteSpeechStatusRef.current === "loading") {
			noteSpeechSessionRef.current?.pause();
			return;
		}
		if (pacerIsPlayingRef.current) {
			setPacerIsPlaying(false);
			return;
		}
		if (noteSpeechStatusRef.current === "paused" && noteSpeechSessionRef.current) {
			persistNoteDockOpen(true);
			updateNoteSpeechPrefs((prev) => ({
				...prev,
				dockMode: "speech"
			}));
			noteSpeechSessionRef.current.resume();
			return;
		}
		updateNoteSpeechPrefs((prev) => ({
			...prev,
			dockMode: "speech"
		}));
		if (isNoteDockActive && noteWordsRef.current.length > 0) {
			const snap = pacerCursorStore.getSnapshot();
			startNoteSpeechFromWord(snap.wordIndex ?? 0, false);
		} else {
			pendingAutoSpeechRef.current = true;
			persistNoteDockOpen(true);
		}
	}, [
		activeNote,
		noteMode,
		handleDoneEditing,
		persistNoteDockOpen,
		updateNoteSpeechPrefs,
		isNoteDockActive,
		pacerCursorStore,
		startNoteSpeechFromWord
	]);
	const handleToggleFollowListenDock = (0, import_react.useCallback)(() => {
		if (noteDockOpen) {
			setPacerIsPlaying(false);
			handleStopNoteSpeech();
			persistNoteDockOpen(false);
		} else {
			if (effectiveNoteMode !== "read") handleDoneEditing();
			persistNoteDockOpen(true);
		}
	}, [
		noteDockOpen,
		noteMode,
		handleDoneEditing,
		handleStopNoteSpeech,
		persistNoteDockOpen
	]);
	const handleCloseNoteDock = (0, import_react.useCallback)(() => {
		setPacerIsPlaying(false);
		handleStopNoteSpeech();
		persistNoteDockOpen(false);
	}, [handleStopNoteSpeech, persistNoteDockOpen]);
	const resolveEmbedNoteForReader = (0, import_react.useCallback)((target) => {
		const clean = target.trim();
		if (!clean) return null;
		const match = linkGraph.byNormalizedTitle.get(normalizeNoteTitleKey(clean));
		if (!match || activeNote && match.id === activeNote.id) return null;
		return {
			title: match.title,
			content: match.content
		};
	}, [linkGraph.byNormalizedTitle, activeNote]);
	const handleCreateFlashcardFromActiveNote = (0, import_react.useCallback)(() => {
		if (!activeNote || !onCreateFlashcardFromNote) return;
		const el = textareaRef.current;
		const selStart = el?.selectionStart ?? 0;
		const selEnd = el?.selectionEnd ?? 0;
		const sourceText = ((isEditingNote && selEnd > selStart ? activeNote.content.slice(selStart, selEnd).trim() : "") || activeNote.content).trim();
		if (!sourceText) {
			onNotify?.({
				tone: "info",
				message: "Write or select text in your note first."
			});
			return;
		}
		const primaryCite = activeNote.bookCitations[0];
		onCreateFlashcardFromNote({
			sourceText,
			noteContext: activeNote.title || void 0,
			bookId: primaryCite ? primaryCite.bookId : "__study_note__",
			bookTitle: primaryCite ? primaryCite.bookTitle : "Study Notes",
			topicId: primaryCite ? primaryCite.topicId ?? activeNote.id : activeNote.id,
			topicTitle: primaryCite ? primaryCite.topicTitle ?? (activeNote.title || "Study Note") : activeNote.title || "Untitled Note",
			pageNumber: primaryCite ? primaryCite.pageNumber : 1
		});
	}, [
		activeNote,
		isEditingNote,
		onCreateFlashcardFromNote,
		onNotify
	]);
	const handleFocusOpenWikilink = (0, import_react.useCallback)((targetTitle) => {
		if (activeNote) setFocusHistoryIds((prev) => [...prev.slice(-14), activeNote.id]);
		handleOpenOrCreateWikilinkTarget(targetTitle);
	}, [activeNote, handleOpenOrCreateWikilinkTarget]);
	const handleExportActiveNoteMarkdown = async () => {
		if (!activeNote) return;
		await exportActiveStudyNoteMarkdown({
			note: activeNote,
			notebooks,
			folders,
			onNotify
		});
	};
	const handleCopyActiveNoteMarkdown = async () => {
		if (!activeNote) return;
		await copyActiveStudyNoteMarkdown({
			note: activeNote,
			notebooks,
			folders,
			onCopied: (id) => setCopiedNoteId(id || null),
			onNotify
		});
	};
	const handleExportVaultCollection = async () => {
		await exportStudyVaultCollectionMarkdown({
			notes,
			filteredNotes,
			notebooks,
			folders,
			notebooksById,
			activeNotebookId,
			activeTag,
			onNotify
		});
	};
	const handleExportVaultZip = async () => {
		await exportStudyVaultZipArchive({
			notes,
			filteredNotes,
			notebooks,
			folders,
			noteMediaMeta,
			onNotify
		});
	};
	const renderFolderTreeNodes = (nodes, closeDrawerOnSelect = false) => nodes.map((node) => {
		const hasChildren = node.children.length > 0;
		const expanded = expandedFolderIds.has(node.folder.id);
		const isSelected = activeFolderId === node.folder.id;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			style: { paddingLeft: `${Math.min(node.depth, 4) * 14 + 4}px` },
			className: `group flex items-center gap-1 rounded-xl pr-1 transition-colors ${isSelected ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						if (!hasChildren) return;
						setExpandedFolderIds((prev) => {
							const next = new Set(prev);
							if (next.has(node.folder.id)) next.delete(node.folder.id);
							else next.add(node.folder.id);
							return next;
						});
					},
					"aria-label": hasChildren ? `Toggle ${node.folder.name}` : void 0,
					className: `min-h-[40px] min-w-[30px] flex items-center justify-center rounded-lg shrink-0 ${hasChildren ? "opacity-80 hover:opacity-100" : "opacity-0 pointer-events-none"}`,
					children: expanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => {
						setActiveFolderId(isSelected ? "all" : node.folder.id);
						if (hasChildren && !expanded) setExpandedFolderIds((prev) => new Set(prev).add(node.folder.id));
						if (closeDrawerOnSelect) setShowVaultDrawer(false);
					},
					className: "flex-1 min-w-0 min-h-[40px] flex items-center gap-2 text-left text-xs sm:text-sm font-medium",
					children: [
						isSelected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
							className: "w-3.5 h-3.5 shrink-0 opacity-75",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate flex-1",
							children: node.folder.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `font-mono-num text-[11px] shrink-0 ${isSelected ? "opacity-90" : "text-slate-400 dark:text-slate-500"}`,
							children: node.recursiveNoteCount
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					title: `New subfolder inside ${node.folder.name}`,
					"aria-label": `New subfolder inside ${node.folder.name}`,
					onClick: () => {
						setNewFolderParentId(node.folder.id);
						setShowNewFolderForm(true);
					},
					className: "vade-icon-btn min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 lg:!w-8 lg:!h-8 opacity-75 lg:opacity-0 lg:group-hover:opacity-100 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					title: `Delete folder ${node.folder.name}`,
					"aria-label": `Delete folder ${node.folder.name}`,
					onClick: () => {
						onDeleteFolder(node.folder.id);
						if (activeFolderId === node.folder.id) setActiveFolderId("all");
					},
					className: "vade-icon-btn min-w-[44px] min-h-[44px] lg:min-w-0 lg:min-h-0 lg:!w-8 lg:!h-8 opacity-75 lg:opacity-0 lg:group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					})
				})
			]
		}), hasChildren && expanded && renderFolderTreeNodes(node.children, closeDrawerOnSelect)] }, node.folder.id);
	});
	const canUndo = canUndoEditHistory(historyStack);
	const canRedo = canRedoEditHistory(historyStack);
	const isSpeechActive = noteSpeechStatus === "playing" || noteSpeechStatus === "loading";
	const isSpeakingThisNote = noteSpeechStatus !== "idle";
	const isFollowingOrSpeaking = isSpeechActive || pacerIsPlaying;
	const wordCount = activeNote ? countStudyNoteWords(activeNote.content) : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "study-notes-workspace",
		className: isMobileNoteOpen ? "" : "mt-2.5 lg:mt-5",
		children: [
			!isMobileNoteOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-2 w-full lg:w-auto min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "daily-study-log-btn",
								onClick: handleOpenDaily,
								className: "vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-4 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px] border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] font-semibold",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden sm:inline",
										children: dailyNoteExistsToday ? `Today's Log (${todayIso})` : `Daily Note (${todayIso})`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "sm:hidden truncate",
										children: "Daily Note"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "new-study-note-btn",
								onClick: () => handleCreateNote(),
								className: "vade-btn-primary w-full sm:w-auto !px-2.5 sm:!px-4 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "New Note" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								ref: templateMenuRef,
								className: "relative w-full sm:w-auto min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "study-note-template-menu-btn",
									"aria-haspopup": "menu",
									"aria-expanded": showTemplateMenu,
									onClick: () => setShowTemplateMenu((v) => !v),
									className: "vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-3.5 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px] whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Templates" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
										className: "w-3.5 h-3.5 shrink-0",
										"aria-hidden": "true"
									})]
								}), showTemplateMenu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									role: "menu",
									"aria-label": "Clinical note templates",
									"data-testid": "study-note-template-menu",
									className: "absolute left-0 top-full mt-1.5 z-40 w-[min(300px,calc(100vw-2rem))] max-w-[calc(100vw-2rem)] sm:w-[272px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1 overflow-hidden",
									children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										role: "menuitem",
										"data-testid": `create-template-${tpl.id}`,
										onClick: () => handleCreateNoteFromTemplate(tpl),
										className: "w-full px-3.5 py-2.5 text-left hover:bg-[var(--vade-surface-hover)] eink:hover:bg-neutral-100 eink-dark:hover:bg-neutral-900 transition-colors",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
											children: tpl.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-snug break-words",
											children: tpl.shortDesc
										})]
									}, tpl.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": "study-vault-drawer-trigger",
								onClick: () => setShowVaultDrawer(true),
								className: `lg:hidden vade-btn-secondary w-full sm:w-auto !px-2.5 sm:!px-4 min-h-[42px] sm:min-h-[38px] text-xs sm:text-[13px] ${activeFilterCount > 0 ? "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Vault", activeFilterCount > 0 ? ` (${activeFilterCount})` : ""] })]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden lg:flex items-center gap-2 shrink-0",
						children: [
							onImportVault && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setShowObsidianImport(true),
								"data-testid": "open-obsidian-import-btn",
								className: "vade-btn-secondary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import Vault" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: notes.length === 0,
								onClick: () => void handleExportVaultZip(),
								"data-testid": "export-study-vault-zip-btn",
								className: "vade-btn-secondary whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .zip" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: notes.length === 0,
								onClick: () => void handleExportVaultCollection(),
								"data-testid": "export-study-vault-md-btn",
								className: "vade-btn-secondary whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
									className: "w-4 h-4 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .md" })]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:hidden space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 pointer-events-none",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Search notes, #tags, citations...",
									"aria-label": "Filter study notes",
									"data-testid": "study-notes-mobile-search-input",
									className: "w-full min-h-[44px] pl-10 pr-11 rounded-lg bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400"
								}),
								searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Clear note filter",
									onClick: () => setSearchQuery(""),
									className: "vade-icon-btn min-w-[44px] min-h-[44px] !absolute right-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "tablist",
							"aria-label": "Filter notes by notebook",
							className: "flex flex-nowrap items-center gap-1.5 overflow-x-auto overscroll-x-contain vade-no-scrollbar py-1",
							children: [[
								{
									id: "all",
									label: "All",
									count: notes.length
								},
								{
									id: "daily",
									label: "Daily Logs",
									count: dailyNoteCount
								},
								{
									id: "unfiled",
									label: "Unfiled",
									count: unfiledNoteCount
								}
							].map((scope) => {
								const active = activeNotebookId === scope.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "tab",
									"aria-selected": active,
									onClick: () => {
										setActiveNotebookId(scope.id);
										setActiveFolderId("all");
									},
									className: `relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: scope.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num text-[11px] opacity-80",
										children: scope.count
									})]
								}, scope.id);
							}), notebooks.map((nb) => {
								const active = activeNotebookId === nb.id;
								const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
								const count = noteCountsByNotebook.get(nb.id) ?? 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									role: "tab",
									"aria-selected": active,
									onClick: () => {
										setActiveNotebookId(nb.id);
										setActiveFolderId("all");
									},
									className: `relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors touch-manipulation before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${active ? "border-[var(--vade-accent)] bg-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white"}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-2 h-2 rounded-full border border-black/20 shrink-0",
											style: { backgroundColor: meta.swatchHex },
											"aria-hidden": "true"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: nb.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-mono-num text-[11px] opacity-80",
											children: count
										})
									]
								}, nb.id);
							})]
						}),
						(activeFilterFolderName || activeTag) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300 px-0.5",
							children: [activeFilterFolderName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveFolderId("all"),
								className: "vade-btn-secondary min-h-[32px] px-3 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeFilterFolderName }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "w-3 h-3 opacity-70",
										"aria-hidden": "true"
									})
								]
							}), activeTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setActiveTag(null),
								className: "vade-btn-secondary min-h-[32px] px-3 text-xs font-mono-num",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["#", activeTag] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "w-3 h-3 opacity-70",
									"aria-hidden": "true"
								})]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: isMobileNoteOpen ? "" : "mt-2.5 lg:mt-5 grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 lg:gap-5 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					"data-testid": "study-notes-rail",
					className: `${mobilePane === "editor" ? "hidden lg:block" : "block"} rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white overflow-hidden`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3 pointer-events-none",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: searchQuery,
										onChange: (e) => setSearchQuery(e.target.value),
										placeholder: "Filter notes, #tags, citations...",
										"aria-label": "Filter study notes",
										"data-testid": "study-notes-search-input",
										className: "w-full min-h-[36px] pl-9 pr-8 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400"
									}),
									searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": "Clear note filter",
										onClick: () => setSearchQuery(""),
										className: "vade-icon-btn !w-7 !h-7 !absolute right-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Notebooks"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										"data-testid": "add-notebook-toggle-btn",
										onClick: () => setShowNewNotebookForm((v) => !v),
										"aria-label": "Create color-coded study notebook",
										className: "vade-btn-ghost min-h-[32px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add" })]
									})]
								}),
								showNewNotebookForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleCreateNotebookSubmit,
									className: "pt-1 pb-2 space-y-2 border-b border-[var(--vade-border-subtle)]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newNotebookName,
											onChange: (e) => setNewNotebookName(e.target.value),
											placeholder: "Notebook name (e.g. ICU Pearls)",
											"aria-label": "New notebook name",
											"data-testid": "new-notebook-name-input",
											className: "w-full min-h-[38px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap gap-1",
											role: "group",
											"aria-label": "Notebook color",
											children: NOTEBOOK_COLOR_ORDER.map((col) => {
												const meta = STUDY_NOTEBOOK_COLOR_META[col];
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => setNewNotebookColor(col),
													className: `relative before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 inline-flex items-center gap-1 min-h-[30px] px-3 py-1 rounded-lg text-[11px] border ${newNotebookColor === col ? "border-[var(--vade-accent)] bg-[var(--vade-accent-soft)] eink:border-black eink:bg-black eink:text-white eink-dark:border-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] text-slate-600 dark:text-slate-300"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.label })]
												}, col);
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setShowNewNotebookForm(false),
												className: "vade-btn-ghost min-h-[34px] px-3.5 text-xs",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												"data-testid": "create-notebook-submit-btn",
												className: "vade-btn-primary min-h-[34px] px-4 text-xs",
												children: "Create"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-0.5",
									children: [[
										{
											id: "all",
											label: "All Study Notes",
											count: notes.length
										},
										{
											id: "daily",
											label: "Daily Study Logs",
											count: dailyNoteCount
										},
										{
											id: "unfiled",
											label: "Unfiled",
											count: unfiledNoteCount
										}
									].map((scope) => {
										const active = activeNotebookId === scope.id;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => {
												setActiveNotebookId(scope.id);
												setActiveFolderId("all");
											},
											className: `w-full min-h-[38px] px-3.5 py-2 rounded-xl flex items-center justify-between gap-2 text-xs transition-colors ${active ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black font-semibold" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "truncate",
												children: scope.label
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-mono-num text-[11px] opacity-80 shrink-0",
												children: scope.count
											})]
										}, scope.id);
									}), notebooks.map((nb) => {
										const active = activeNotebookId === nb.id;
										const meta = STUDY_NOTEBOOK_COLOR_META[nb.color];
										const count = noteCountsByNotebook.get(nb.id) ?? 0;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `group flex items-center gap-1 rounded-xl pr-1 transition-colors ${active ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white hover:bg-slate-100/80 dark:hover:bg-[#192029]"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setActiveNotebookId(nb.id);
													setActiveFolderId("all");
												},
												className: "flex-1 min-w-0 min-h-[38px] px-3.5 py-2 flex items-center gap-2 text-left text-xs font-medium",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2.5 h-2.5 rounded-full border border-black/20 shrink-0",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "truncate flex-1",
														children: nb.name
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-mono-num text-[11px] opacity-80 shrink-0",
														children: count
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"aria-label": `Delete notebook ${nb.name}`,
												onClick: () => {
													onDeleteNotebook(nb.id);
													if (activeNotebookId === nb.id) setActiveNotebookId("all");
												},
												className: "vade-icon-btn !w-7 !h-7 opacity-0 group-hover:opacity-100 hover:text-rose-600 dark:hover:text-rose-400 shrink-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
													className: "w-3 h-3",
													"aria-hidden": "true"
												})
											})]
										}, nb.id);
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between px-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: "Folders"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1",
										children: [activeFolderId !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setActiveFolderId("all"),
											className: "vade-btn-ghost min-h-[32px] px-3 text-xs",
											children: "All"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "add-folder-toggle-btn",
											onClick: () => {
												setNewFolderParentId(null);
												setShowNewFolderForm((v) => !v);
											},
											"aria-label": "Create folder",
											className: "vade-btn-ghost min-h-[32px] px-3 text-xs font-semibold text-[var(--vade-accent-text)]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
												className: "w-3.5 h-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Folder" })]
										})]
									})]
								}),
								showNewFolderForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleCreateFolderSubmit,
									className: "pt-1 pb-2 space-y-2 border-b border-[var(--vade-border-subtle)]",
									children: [
										newFolderParentId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-500 dark:text-slate-400 truncate",
											children: [
												"Inside:",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-medium text-slate-700 dark:text-slate-200",
													children: folders.find((f) => f.id === newFolderParentId)?.name
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "text",
											value: newFolderName,
											onChange: (e) => setNewFolderName(e.target.value),
											placeholder: "Folder name (e.g. Airway)",
											"aria-label": "New folder name",
											"data-testid": "new-folder-name-input",
											className: "w-full min-h-[38px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex justify-end gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setShowNewFolderForm(false);
													setNewFolderParentId(null);
												},
												className: "vade-btn-ghost min-h-[34px] px-3.5 text-xs",
												children: "Cancel"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												"data-testid": "create-folder-submit-btn",
												className: "vade-btn-primary min-h-[34px] px-4 text-xs",
												children: "Create"
											})]
										})
									]
								}),
								folderTree.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "px-2 py-1 text-[11px] text-slate-500 dark:text-slate-400",
									children: "No folders yet."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "space-y-0.5",
									children: renderFolderTreeNodes(folderTree)
								})
							]
						}),
						tagStats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hidden lg:block p-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between px-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
									children: "Tags"
								}), activeTag && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setActiveTag(null),
									className: "text-[11px] text-[var(--vade-accent-text)] hover:underline",
									children: ["Clear #", activeTag]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap items-center gap-x-2.5 gap-y-1 px-1",
								children: tagStats.slice(0, 18).map((item) => {
									const selected = activeTag === item.tag;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setActiveTag(selected ? null : item.tag),
										className: `inline-flex items-center gap-0.5 min-h-[32px] text-xs font-mono-num transition-colors ${selected ? "font-semibold underline underline-offset-2 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white hover:text-[var(--vade-accent-text)]"}`,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hash, {
												className: "w-3 h-3 opacity-70",
												"aria-hidden": "true"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.tag }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[10px] opacity-65",
												children: [
													"(",
													item.count,
													")"
												]
											})
										]
									}, item.tag);
								})
							})]
						}),
						isFolderNavActive && (activeFolderId !== "all" || childFolderNodes.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"data-testid": "study-notes-folder-browser",
							className: "border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-3 py-2 flex items-center justify-between gap-2 bg-slate-50/75 dark:bg-[#111720]/75 eink:bg-neutral-50 eink-dark:bg-neutral-950 border-b border-[var(--vade-border-subtle)]/70",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-center gap-1 min-w-0 overflow-x-auto vade-no-scrollbar",
									children: activeFolderId !== "all" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": "Go up one folder",
											onClick: () => setActiveFolderId(activeFolderTrail.length >= 2 ? activeFolderTrail[activeFolderTrail.length - 2].id : "all"),
											className: "vade-icon-btn !w-8 !h-8 shrink-0 text-slate-600 dark:text-slate-300",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
												className: "w-3.5 h-3.5",
												"aria-hidden": "true"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setActiveFolderId("all"),
											className: "px-1.5 py-1 rounded-md text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--vade-accent-text)] whitespace-nowrap shrink-0",
											children: "Root"
										}),
										activeFolderTrail.map((crumb, idx) => {
											const isLast = idx === activeFolderTrail.length - 1;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
												className: "w-3.5 h-3.5 text-slate-400 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActiveFolderId(crumb.id),
												className: `px-1.5 py-1 rounded-md text-xs whitespace-nowrap shrink-0 ${isLast ? "font-semibold text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white" : "font-medium text-slate-600 dark:text-slate-300 hover:text-[var(--vade-accent-text)]"}`,
												children: crumb.name
											})] }, crumb.id);
										})
									] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 px-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Folders (",
											childFolderNodes.length,
											")"
										] })]
									})
								}), childFolderNodes.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"data-testid": "toggle-subfolder-notes-btn",
									onClick: () => setIncludeSubfolderNotes((v) => !v),
									className: `shrink-0 min-h-[30px] px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap ${includeSubfolderNotes ? "border-[var(--vade-accent-border)] bg-[var(--vade-accent-soft)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black font-semibold" : "border-[var(--vade-border)] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"}`,
									children: includeSubfolderNotes ? "By Folder" : "All Notes"
								})]
							}), childFolderNodes.length > 0 && !includeSubfolderNotes && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "lg:hidden divide-y divide-[var(--vade-border-subtle)]/70 eink:divide-black/25 eink-dark:divide-white/25",
								children: childFolderNodes.map((node) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `folder-row-${node.folder.id}`,
									onClick: () => {
										setActiveFolderId(node.folder.id);
										setExpandedFolderIds((prev) => new Set(prev).add(node.folder.id));
									},
									className: "w-full min-h-[48px] px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[var(--vade-surface-hover)] transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2.5 min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Folder, {
											className: "w-4 h-4 text-[var(--vade-accent-text)] eink:text-black eink-dark:text-white shrink-0",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-medium text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
											children: node.folder.name
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2 font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0",
										children: [
											node.children.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [node.children.length, " dir ·"] }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: node.recursiveNoteCount }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
												className: "w-4 h-4 opacity-70",
												"aria-hidden": "true"
											})
										]
									})]
								}, node.folder.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-[var(--vade-border-subtle)] eink:divide-black/30 eink-dark:divide-white/30 lg:max-h-[480px] lg:overflow-y-auto lg:overscroll-contain",
							children: filteredNotes.length === 0 ? isFolderNavActive && childFolderNodes.length > 0 && !includeSubfolderNotes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "px-4 py-3 text-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setIncludeSubfolderNotes(true),
									className: "text-xs font-medium text-[var(--vade-accent-text)] hover:underline",
									children: [
										"Show all notes across ",
										childFolderNodes.length,
										" ",
										childFolderNodes.length === 1 ? "subfolder" : "subfolders"
									]
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-6 text-center space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white",
									children: notes.length === 0 ? "Start your personal study vault" : "No matching notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto",
									children: notes.length === 0 ? "Capture clinical findings, link thoughts with [[Wikilinks]], or open today’s Daily Study Log." : "Try clearing a folder, notebook, or #tag filter."
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [visibleNotes.map((note) => {
								const isSelected = activeNote?.id === note.id;
								const nb = note.notebookId ? notebooksById.get(note.notebookId) : void 0;
								const meta = nb ? STUDY_NOTEBOOK_COLOR_META[nb.color] : null;
								const folderPathLabel = note.folderId ? getFolderBreadcrumbPath(note.folderId, folders).join(" / ") : "";
								const cleanPreview = stripObsidianMarkdownForPreview(note.content, 115);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": `study-note-list-item-${note.id}`,
									onClick: () => openExistingNoteInReadMode(note.id),
									className: `w-full min-h-[68px] px-4 py-3.5 text-left flex items-center justify-between gap-3 transition-colors ${isSelected ? "lg:bg-[var(--vade-accent-soft)] lg:eink:bg-neutral-100 lg:eink-dark:bg-neutral-900 hover:bg-[var(--vade-surface-hover)]" : "hover:bg-[var(--vade-surface-hover)]"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between gap-2 min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-2 min-w-0",
													children: [meta && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-2 h-2 rounded-full shrink-0 border border-black/20",
														style: { backgroundColor: meta.swatchHex },
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-sm lg:text-xs font-semibold text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white truncate",
														children: note.title || "Untitled Note"
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1 font-mono-num text-[11px] text-slate-400 dark:text-slate-500 shrink-0",
													children: [note.pinned && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, {
														className: "w-3 h-3",
														"aria-label": "Pinned"
													}), new Date(note.updatedAt).toLocaleDateString(void 0, {
														month: "short",
														day: "numeric"
													})]
												})]
											}),
											cleanPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-xs text-slate-600 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1",
												children: cleanPreview
											}),
											(nb || folderPathLabel || note.tags.length > 0 || note.bookCitations.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1 flex items-center gap-1.5 text-[11px] font-mono-num text-slate-400 dark:text-slate-500 truncate",
												children: [
													nb && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "shrink-0",
														children: nb.name
													}),
													folderPathLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1 truncate",
														children: [nb ? "· " : "", folderPathLabel]
													}),
													note.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "truncate",
														children: [nb || folderPathLabel ? "· " : "", note.tags.slice(0, 3).map((t) => `#${t}`).join(" ")]
													}),
													note.bookCitations.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "shrink-0",
														children: [
															nb || folderPathLabel || note.tags.length > 0 ? "· " : "",
															note.bookCitations.length,
															" ",
															note.bookCitations.length === 1 ? "citation" : "citations"
														]
													})
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
										className: "w-4 h-4 text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white shrink-0 lg:hidden",
										"aria-hidden": "true"
									})]
								}, note.id);
							}), filteredNotes.length > visibleNotesLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-3 text-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									"data-testid": "study-notes-show-more-btn",
									onClick: () => setVisibleNotesLimit((prev) => prev + VISIBLE_NOTES_PAGE_SIZE),
									className: "vade-btn-secondary w-full justify-center min-h-[44px] text-xs",
									children: [
										"Show more notes (",
										filteredNotes.length - visibleNotesLimit,
										" remaining)"
									]
								})
							})] })
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					"aria-label": "Study note workspace",
					className: mobilePane === "browse" ? "hidden lg:block rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-6 min-w-0" : isMobileNoteOpen ? "fixed inset-0 z-30 flex flex-col bg-[var(--vade-surface-canvas)] eink:bg-white eink-dark:bg-black lg:static lg:z-auto lg:rounded-2xl lg:bg-[var(--vade-surface-card)] lg:border lg:border-[var(--vade-border)] lg:eink:border-[1.5px] lg:eink:border-black lg:eink-dark:border-[1.5px] lg:eink-dark:border-white lg:p-6 min-w-0" : "block rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-5 sm:p-6 min-w-0",
					children: !activeNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-12 text-center space-y-3 max-w-md mx-auto",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
								className: "w-9 h-9 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
								children: "Your Obsidian-Style Study Workspace"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs sm:text-sm text-slate-600 dark:text-slate-300 eink:text-neutral-800 eink-dark:text-neutral-200 leading-relaxed",
								children: [
									"Write standalone clinical notes outside any textbook, connect ideas with",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono-num",
										children: "[[wikilinks]]"
									}),
									", tag topics with",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono-num",
										children: "#tags"
									}),
									", and cite textbook pages directly."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-2 flex flex-wrap justify-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleOpenDaily,
									className: "vade-btn-secondary border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Today's Log" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => handleCreateNote(),
									className: "vade-btn-primary",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Create First Note" })]
								})]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: isMobileNoteOpen ? "flex flex-col flex-1 min-h-0" : "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: isMobileNoteOpen ? "shrink-0 pt-safe px-3 py-2 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white bg-[var(--vade-surface-bar)] eink:bg-white eink-dark:bg-black backdrop-blur-md flex flex-wrap sm:flex-nowrap items-center gap-x-2 gap-y-2" : "flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `flex items-center gap-1.5 min-w-0 ${isMobileNoteOpen ? "order-1 shrink-0 mr-auto" : ""}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "study-note-back-to-list-btn",
											onClick: () => {
												if (isEditingNote) onSaveNoteImmediate(activeNote);
												setAutocompleteTrigger(null);
												setMobilePane("browse");
											},
											"aria-label": "Back to study notes list",
											className: "lg:hidden vade-btn-ghost shrink-0 -ml-2 !px-2.5 sm:!px-3 text-sm font-medium text-slate-700 dark:text-slate-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Notes" })]
										}),
										noteHistoryIds.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											"data-testid": "study-note-nav-back-btn",
											onClick: handleNavigateBackNote,
											title: "Back to previous linked note",
											"aria-label": "Back to previous linked note",
											className: "vade-btn-secondary !min-h-[34px] !px-2.5 sm:!px-3 text-xs shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
												className: "w-3.5 h-3.5 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back" })]
										}),
										isMobileNoteOpen && saveState !== "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "hidden sm:inline lg:hidden font-mono-num text-[11px] text-slate-400 dark:text-slate-500 truncate",
											children: saveState === "saving" ? "Saving…" : "Saved"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "hidden lg:flex items-center gap-2 min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													"aria-label": "Assign study notebook",
													value: activeNote.notebookId ?? "",
													onChange: (e) => {
														const nextNbId = e.target.value || void 0;
														const curFolder = activeNote.folderId ? folders.find((f) => f.id === activeNote.folderId) : void 0;
														const keepFolder = curFolder && (!curFolder.notebookId || curFolder.notebookId === nextNbId);
														handleUpdateActiveNote({
															notebookId: nextNbId,
															folderId: keepFolder ? activeNote.folderId : void 0
														}, true);
													},
													className: "min-h-[36px] max-w-[125px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "Unfiled"
													}), notebooks.map((nb) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: nb.id,
														children: nb.name
													}, nb.id))]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
													"aria-label": "Assign folder",
													value: activeNote.folderId ?? "",
													onChange: (e) => handleUpdateActiveNote({ folderId: e.target.value || void 0 }, true),
													className: "min-h-[36px] max-w-[125px] px-2.5 rounded-lg bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border eink:border-black eink-dark:border eink-dark:border-white text-xs text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: "",
														children: "No Folder"
													}), availableFoldersForActiveNote.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
														value: f.id,
														children: f.pathLabel
													}, f.id))]
												}),
												saveState !== "idle" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-mono-num text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap",
													children: saveState === "saving" ? "Saving…" : "Saved"
												})
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: isMobileNoteOpen ? "contents sm:flex sm:items-center sm:gap-2 sm:shrink-0" : "flex flex-wrap items-center gap-1.5 shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: `flex items-center gap-2 sm:gap-1.5 shrink-0 ${isMobileNoteOpen ? "order-2" : ""}`,
											children: [
												noteOutline.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													ref: outlineMenuRef,
													className: "relative",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														"data-testid": "study-note-outline-btn",
														onClick: () => setShowOutlineMenu((v) => !v),
														"aria-expanded": showOutlineMenu,
														"aria-haspopup": "menu",
														"aria-label": "Note headings outline",
														title: "Note outline",
														className: `vade-icon-btn xl:w-auto xl:px-3 xl:gap-1.5 text-xs font-medium ${showOutlineMenu ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : ""}`,
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListTree, {
															className: "w-4 h-4 shrink-0",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "hidden xl:inline",
															children: "Outline"
														})]
													}), showOutlineMenu && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														role: "menu",
														"data-testid": "study-note-outline-menu",
														"aria-label": "Headings in this note",
														className: "absolute right-0 top-full mt-1.5 z-50 w-[min(16rem,calc(100vw-2rem))] max-h-72 overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl py-1.5 divide-y divide-[var(--vade-border-subtle)]/60",
														children: noteOutline.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															role: "menuitem",
															onClick: () => handleSelectOutlineItem(item, false),
															style: { paddingLeft: `${Math.min(item.depth - 1, 3) * 12 + 12}px` },
															className: "w-full min-h-[38px] pr-3 py-2 text-left text-xs text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)] flex items-center justify-between gap-2",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: `truncate ${item.depth === 1 ? "font-semibold" : item.depth === 2 ? "font-medium" : "opacity-85"}`,
																children: item.text
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																className: "font-mono-num text-[10px] text-slate-400 shrink-0",
																children: ["H", item.depth]
															})]
														}, `${item.lineIndex}-${item.domId}`))
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													"data-testid": "study-note-find-toggle-btn",
													onClick: () => {
														setFindBarOpen((prev) => {
															const next = !prev;
															if (next) window.setTimeout(() => {
																findInputRef.current?.focus();
																findInputRef.current?.select();
															}, 20);
															return next;
														});
													},
													"aria-pressed": findBarOpen,
													"aria-label": "Find in note",
													title: "Find in note (Ctrl+F)",
													className: `hidden sm:inline-flex vade-icon-btn ${findBarOpen ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : ""}`,
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
														className: "w-4 h-4 shrink-0",
														"aria-hidden": "true"
													})
												}),
												onCreateFlashcardFromNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													"data-testid": "study-note-quick-card-btn",
													onClick: handleCreateFlashcardFromActiveNote,
													title: "Create flashcard or Smart Cloze from this note",
													className: "hidden lg:inline-flex vade-btn-secondary !min-h-[36px] !px-3 text-xs text-[var(--vade-accent-text)]",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: handleTopListenButtonClick,
													"data-testid": "study-note-tts-btn",
													"aria-label": isFollowingOrSpeaking ? "Pause Follow & Listen" : "Open Follow & Listen bar and read aloud",
													title: "Follow & Listen",
													className: `vade-icon-btn sm:w-auto sm:px-3 sm:gap-1.5 text-xs font-medium ${noteDockOpen || isSpeakingThisNote ? "bg-[var(--vade-accent-tint)] text-[var(--vade-accent-text)] eink:bg-black eink:text-white eink-dark:bg-white eink-dark:text-black" : ""}`,
													children: [isFollowingOrSpeaking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
														className: "w-4 h-4 shrink-0",
														"aria-hidden": "true"
													}) : isSpeakingThisNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {
														className: "w-4 h-4 shrink-0",
														"aria-hidden": "true"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
														className: "w-4 h-4 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden sm:inline",
														children: isSpeechActive ? "Pause" : pacerIsPlaying ? "Following" : isSpeakingThisNote ? "Resume" : "Listen"
													})]
												}),
												isSpeakingThisNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: handleStopNoteSpeech,
													"aria-label": "Stop note read aloud",
													className: "vade-icon-btn",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { className: "w-3.5 h-3.5 fill-current" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													"data-testid": "study-note-read-style-btn",
													onClick: () => setAppearanceOpen(true),
													"aria-label": "Note typography, spacing, and card style",
													title: "Note typography & card style",
													className: "vade-icon-btn sm:w-auto sm:px-2.5 sm:gap-1.5 text-xs font-medium",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Palette, {
														className: "w-4 h-4 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "hidden xl:inline",
														children: "Style"
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											role: "tablist",
											"aria-label": "Note view mode",
											className: `${isMobileNoteOpen ? "order-4 sm:order-3 w-full sm:w-auto grid sm:inline-grid" : "inline-grid"} grid-cols-3 vade-segmented-track gap-0.5 shrink-0`,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													role: "tab",
													"aria-selected": effectiveNoteMode === "read",
													"data-testid": "study-note-mode-read-btn",
													onClick: handleDoneEditing,
													className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${effectiveNoteMode === "read" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Read" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													role: "tab",
													"aria-selected": effectiveNoteMode === "split",
													"data-testid": "study-note-mode-split-btn",
													onClick: () => handleEnterEditMode("split"),
													className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${effectiveNoteMode === "split" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Columns2, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Split" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													role: "tab",
													"aria-selected": effectiveNoteMode === "edit",
													"data-testid": "study-note-mode-edit-btn",
													onClick: () => handleEnterEditMode("edit"),
													className: `w-full min-h-[34px] sm:min-h-[32px] min-w-0 px-2 lg:px-2.5 rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap overflow-hidden ${effectiveNoteMode === "edit" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
														className: "w-3.5 h-3.5 shrink-0",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"data-testid": "study-note-overflow-btn",
											onClick: () => setShowOverflowSheet(true),
											"aria-label": "More note actions and options",
											title: "More note actions",
											className: `vade-icon-btn ${isMobileNoteOpen ? "order-3 sm:order-4" : ""}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
												className: "w-4 h-4",
												"aria-hidden": "true"
											})
										})
									]
								})]
							}),
							findBarOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"data-testid": "study-note-find-bar",
								className: `${isMobileNoteOpen ? "px-3 py-2 border-b" : "px-3 py-2 rounded-xl border"} border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-subtle)] eink:bg-white eink-dark:bg-black flex items-center gap-2`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: findInputRef,
										type: "text",
										value: findQuery,
										onChange: (e) => setFindQuery(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter") {
												e.preventDefault();
												handleJumpFindMatch(findMatchIdx + (e.shiftKey ? -1 : 1));
											} else if (e.key === "Escape") {
												e.preventDefault();
												setFindBarOpen(false);
											}
										},
										placeholder: "Find in this note...",
										"aria-label": "Find text in current note",
										"data-testid": "study-note-find-input",
										className: "vade-borderless-input flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-none"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap",
										children: findQuery.trim() ? findMatches.length > 0 ? `${Math.min(findMatchIdx + 1, findMatches.length)}/${findMatches.length}` : "0 matches" : ""
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 shrink-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"data-testid": "study-note-find-prev",
												disabled: findMatches.length === 0,
												onClick: () => handleJumpFindMatch(findMatchIdx - 1),
												"aria-label": "Previous match",
												className: "vade-icon-btn !w-8 !h-8",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												"data-testid": "study-note-find-next",
												disabled: findMatches.length === 0,
												onClick: () => handleJumpFindMatch(findMatchIdx + 1),
												"aria-label": "Next match",
												className: "vade-icon-btn !w-8 !h-8",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setFindBarOpen(false),
												"aria-label": "Close find bar",
												className: "vade-icon-btn !w-8 !h-8",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												})
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: isMobileNoteOpen ? "relative flex-1 min-h-0 flex flex-col overflow-hidden" : "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									style: isMobileNoteOpen && bottomInset > 0 ? { paddingBottom: `${bottomInset + (isEditingNote ? 88 : isNoteDockActive ? 104 : 28)}px` } : void 0,
									className: isMobileNoteOpen ? `flex-1 overflow-y-auto overscroll-contain ${isEditingNote ? "pb-24" : isNoteDockActive ? "pb-28" : "pb-12"}` : `space-y-4 ${isNoteDockActive ? "pb-24" : ""}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: isMobileNoteOpen ? "mx-auto max-w-[70ch] px-4 sm:px-6 pt-5 space-y-5" : "space-y-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [isEditingNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: titleInputRef,
												type: "text",
												value: activeNote.title,
												onChange: (e) => handleUpdateActiveNote({ title: e.target.value }, false),
												placeholder: "Note title...",
												"aria-label": "Study note title",
												"data-testid": "study-note-title-input",
												className: "vade-borderless-input w-full bg-transparent font-display text-2xl sm:text-[1.65rem] font-semibold text-[var(--vade-ink)] eink:text-black eink-dark:text-white placeholder:text-slate-400 border-b border-transparent focus:border-[var(--vade-accent-border)] pb-1 transition-colors focus:outline-hidden focus-visible:outline-none"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
												"data-testid": "study-note-read-title",
												className: "font-display text-2xl sm:text-[1.65rem] font-semibold leading-tight text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
												children: activeNote.title || "Untitled Note"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "mt-1.5 text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 flex flex-wrap items-center gap-x-2 gap-y-0.5",
												children: [
													activeNotebookMeta && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "w-2 h-2 rounded-full border border-black/20 shrink-0",
															style: { backgroundColor: STUDY_NOTEBOOK_COLOR_META[activeNotebookMeta.color].swatchHex },
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: activeNotebookMeta.name })]
													}),
													activeFolderLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [activeNotebookMeta ? "· " : "", activeFolderLabel] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														activeNotebookMeta || activeFolderLabel ? "· " : "",
														"Updated",
														" ",
														new Date(activeNote.updatedAt).toLocaleString(void 0, {
															month: "short",
															day: "numeric",
															hour: "2-digit",
															minute: "2-digit"
														})
													] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
														"· ",
														wordCount,
														" words"
													] }),
													activeNote.tags.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", activeNote.tags.map((t) => `#${t}`).join(" ")] })
												]
											})] }),
											effectiveNoteMode === "read" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												ref: readPreviewRef,
												"data-testid": "study-note-preview",
												"data-paper-mode": toPaperMode(displayTheme),
												"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
												className: "relative min-h-[220px]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteStyledCanvas, {
													appearance: effectiveNoteAppearance,
													headerLabel: activeNotebookMeta?.name,
													headerMeta: activeFolderLabel || `${wordCount} words`,
													children: activeNote.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
														text: activeNote.content,
														variant: "default",
														displayTheme,
														noteMediaList: noteMediaMeta,
														noteFolderSegments: activeFolderSegments,
														onRelinkMissingMedia: onSaveNoteMediaAsset ? handleRelinkMissingMedia : void 0,
														onImportMediaPdfToLibrary,
														bionicConfig,
														resolveEmbedNote: resolveEmbedNoteForReader,
														wordPacerEnabled: isNoteDockActive && !focusReadOpen,
														pacerPageNumber: 1,
														pacerCursorStore,
														pacerChunkSize: pacerConfig.chunkSize,
														isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
														onPacerWordsChange: focusReadOpen ? void 0 : handleNotePacerWordsChange,
														onPacerSelectWord: handleNoteSelectWord,
														wikilinkExists: (target) => linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target)),
														onToggleTaskLine: handleToggleChecklistAtLine,
														onResizeTable: handleResizeTableInActiveNote,
														onWikilinkClick: (target) => handleOpenOrCreateWikilinkTarget(target),
														onTagClick: (tag) => {
															setActiveTag(tag);
															setMobilePane("browse");
														},
														onBookCitationClick: (bookId, pageNumber, topicId) => onOpenLocation(bookId, pageNumber, topicId),
														highlightQuery: findBarOpen ? findQuery : "",
														activeHighlightIndex: findMatchIdx
													}, activeNote.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "py-8 border-t border-b border-[var(--vade-border-subtle)] eink:border-black/30 eink-dark:border-white/30 text-center space-y-4",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																className: "text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
																children: [
																	"This note is blank. Start writing in Markdown, use ",
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
																		className: "font-mono-num",
																		children: "/"
																	}),
																	" for commands, or pick a clinical template."
																]
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "flex flex-wrap items-center justify-center gap-2",
																children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																	type: "button",
																	onClick: () => handleEnterEditMode("edit"),
																	className: "vade-btn-primary",
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
																		className: "w-3.5 h-3.5",
																		"aria-hidden": "true"
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Start Writing" })]
																})
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																className: "flex flex-wrap items-center justify-center gap-1.5 pt-1",
																children: CLINICAL_NOTE_TEMPLATES.map((tpl) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
																	type: "button",
																	"data-testid": `blank-note-template-${tpl.id}`,
																	onClick: () => handleApplyTemplateToActiveNote(tpl),
																	className: "vade-btn-secondary !min-h-[34px] !px-3 !py-1.5 text-xs",
																	children: tpl.label
																}, tpl.id))
															})
														]
													})
												}), rulerConfig.enabled && !isMobileNoteOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
													config: rulerConfig,
													paperMode: toPaperMode(displayTheme),
													readerHandedness,
													reflowMode: true,
													zoom: 1,
													reflowMetrics: {
														fontSize: 15,
														lineHeight: 1.65
													},
													topInset: 8,
													bottomInset: 8,
													onChangeConfig: handleUpdateRulerConfig
												})]
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "space-y-3",
												children: [isDesktopSplit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteDockedToolbar, {
													canUndo,
													canRedo,
													onUndo: handleUndoEdit,
													onRedo: handleRedoEdit,
													onFormat: handleApplyMarkdownEdit,
													activeFormats,
													onInsertCalloutPreset: handleInsertCalloutPreset,
													onOpenCalloutPicker: handleOpenCalloutPicker,
													onOpenTableBuilder: handleOpenTableBuilder,
													onOpenTemplates: () => setTemplatesModalOpen(true),
													onOpenAppearance: () => setAppearanceOpen(true),
													onInsertWikilink: handleInsertWikilinkFromToolbar,
													onInsertBookCitation: () => setShowCitePicker(true),
													onInsertHighlight: () => setShowHighlightPicker(true),
													onInsertMedia: onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : void 0,
													dockedOnMobile: false
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: effectiveNoteMode === "split" ? "grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 items-start" : "",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: `relative rounded-xl transition-colors ${isDraggingMedia ? "ring-2 ring-[var(--vade-accent)] bg-[var(--vade-accent-soft)]/35" : ""}`,
														onDragOver: (e) => {
															if (!onSaveNoteMediaAsset) return;
															if (e.dataTransfer?.types?.includes("Files")) {
																e.preventDefault();
																setIsDraggingMedia(true);
															}
														},
														onDragLeave: (e) => {
															if (e.currentTarget === e.target || !e.currentTarget.contains(e.relatedTarget)) setIsDraggingMedia(false);
														},
														onDrop: (e) => {
															setIsDraggingMedia(false);
															if (!onSaveNoteMediaAsset) return;
															const files = e.dataTransfer?.files;
															if (files && files.length > 0) {
																e.preventDefault();
																handleAttachMediaFiles(files);
															}
														},
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
																ref: textareaRef,
																...PROSE_IME_PROPS,
																value: activeNote.content,
																onChange: (e) => handleTextareaChange(e.target.value, e.target.selectionStart, e.target.selectionEnd),
																onPaste: (e) => {
																	if (!onSaveNoteMediaAsset) return;
																	const dt = e.clipboardData;
																	if (!dt) return;
																	const pastedFiles = [];
																	if (dt.files && dt.files.length > 0) for (let i = 0; i < dt.files.length; i++) {
																		const f = dt.files[i];
																		if (f && classifyNoteMediaFile(f.name, f.type)) pastedFiles.push(f);
																	}
																	else if (dt.items && dt.items.length > 0) for (let i = 0; i < dt.items.length; i++) {
																		const item = dt.items[i];
																		if (item.kind === "file") {
																			const f = item.getAsFile();
																			if (f && classifyNoteMediaFile(f.name, f.type)) pastedFiles.push(f);
																		}
																	}
																	if (pastedFiles.length > 0) {
																		e.preventDefault();
																		handleAttachMediaFiles(pastedFiles);
																	}
																},
																onKeyDown: (e) => {
																	if (autocompleteTrigger && autocompleteOptions.length > 0) {
																		if (e.key === "ArrowDown") {
																			e.preventDefault();
																			setAutocompleteIdx((i) => (i + 1) % autocompleteOptions.length);
																			return;
																		}
																		if (e.key === "ArrowUp") {
																			e.preventDefault();
																			setAutocompleteIdx((i) => (i - 1 + autocompleteOptions.length) % autocompleteOptions.length);
																			return;
																		}
																		if (e.key === "Enter" || e.key === "Tab") {
																			e.preventDefault();
																			const chosen = autocompleteOptions[autocompleteIdx] ?? autocompleteOptions[0];
																			if (chosen) handleCommitAutocompleteSelection(chosen);
																			return;
																		}
																		if (e.key === "Escape") {
																			e.preventDefault();
																			setAutocompleteTrigger(null);
																			return;
																		}
																	}
																	if (slashTrigger && slashOptions.length > 0) {
																		if (e.key === "ArrowDown") {
																			e.preventDefault();
																			setSlashIdx((i) => (i + 1) % slashOptions.length);
																			return;
																		}
																		if (e.key === "ArrowUp") {
																			e.preventDefault();
																			setSlashIdx((i) => (i - 1 + slashOptions.length) % slashOptions.length);
																			return;
																		}
																		if (e.key === "Enter" || e.key === "Tab") {
																			e.preventDefault();
																			const chosen = slashOptions[slashIdx] ?? slashOptions[0];
																			if (chosen) handleCommitSlashCommand(chosen);
																			return;
																		}
																		if (e.key === "Escape") {
																			e.preventDefault();
																			setSlashTrigger(null);
																			return;
																		}
																	}
																	if ((e.metaKey || e.ctrlKey) && !e.altKey) {
																		const k = e.key.toLowerCase();
																		if (k === "z") {
																			e.preventDefault();
																			if (e.shiftKey) handleRedoEdit();
																			else handleUndoEdit();
																		} else if (k === "y") {
																			e.preventDefault();
																			handleRedoEdit();
																		} else if (k === "b") {
																			e.preventDefault();
																			handleApplyMarkdownEdit("bold");
																		} else if (k === "i") {
																			e.preventDefault();
																			handleApplyMarkdownEdit("italic");
																		}
																	}
																},
																onKeyUp: (e) => {
																	setCursorRange({
																		start: e.currentTarget.selectionStart ?? e.currentTarget.value.length,
																		end: e.currentTarget.selectionEnd ?? e.currentTarget.value.length
																	});
																	if ((autocompleteTrigger || slashTrigger) && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === "Tab" || e.key === "Escape")) return;
																	const pos = e.currentTarget.selectionStart ?? e.currentTarget.value.length;
																	const nextAuto = detectEditorAutocompleteTrigger(e.currentTarget.value, pos);
																	setAutocompleteTrigger(nextAuto);
																	setSlashTrigger(nextAuto ? null : detectSlashCommandTrigger(e.currentTarget.value, pos));
																},
																onSelect: (e) => {
																	setCursorRange({
																		start: e.currentTarget.selectionStart ?? 0,
																		end: e.currentTarget.selectionEnd ?? 0
																	});
																},
																onScroll: handleSplitEditorScroll,
																onBlur: () => {
																	onSaveNoteImmediate(activeNote);
																	markSavedFeedback(true);
																	window.setTimeout(() => {
																		setAutocompleteTrigger(null);
																		setSlashTrigger(null);
																	}, 160);
																},
																placeholder: "Write study pearls, checklists (- [ ]), or tables in Markdown. Type / for commands & templates, [[ to link, or # for tags...",
																"aria-label": "Study note Markdown content",
																"data-testid": "study-note-body-textarea",
																rows: isMobileNoteOpen ? effectiveNoteMode === "split" ? 8 : 14 : effectiveNoteMode === "split" ? 16 : 13,
																className: `w-full text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 focus:outline-none focus-visible:outline-none ${effectiveNoteAppearance.fontPreset === "mono" ? "[font-family:var(--font-mono)]" : ""} ${isMobileNoteOpen ? effectiveNoteMode === "split" ? "min-h-[26dvh] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-3 resize-y" : "vade-borderless-input min-h-[42dvh] bg-transparent border-0 p-0 resize-none" : effectiveNoteMode === "split" ? "min-h-[380px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y" : "min-h-[280px] rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-slate-50/40 dark:bg-[#0E1217] eink:bg-white eink-dark:bg-black p-4 focus:ring-2 focus:ring-[var(--vade-accent-ring)] resize-y"}`
															}),
															autocompleteTrigger && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																"data-testid": "wikilink-autocomplete-menu",
																role: "listbox",
																"aria-label": autocompleteTrigger.kind === "wikilink" ? "Note link suggestions" : "Tag suggestions",
																style: isMobileNoteOpen ? { bottom: `${(bottomInset || 0) + 54}px` } : void 0,
																className: isMobileNoteOpen ? "fixed left-2 right-2 z-40 max-h-[205px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl divide-y divide-[var(--vade-border-subtle)]" : "sticky bottom-2 z-30 mt-2 max-h-[220px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)]",
																children: autocompleteOptions.length > 0 ? autocompleteOptions.map((opt, idx) => {
																	const selected = idx === autocompleteIdx;
																	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		role: "option",
																		"aria-selected": selected,
																		onMouseEnter: () => setAutocompleteIdx(idx),
																		onMouseDown: (e) => {
																			e.preventDefault();
																			handleCommitAutocompleteSelection(opt);
																		},
																		className: `w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-left text-xs transition-colors ${selected ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"} ${opt.isCreate ? "font-semibold" : ""}`,
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																			className: "inline-flex items-center gap-2 min-w-0",
																			children: [opt.isCreate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
																				className: "w-3.5 h-3.5 shrink-0",
																				"aria-hidden": "true"
																			}) : opt.kind === "tag" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hash, {
																				className: "w-3.5 h-3.5 shrink-0 opacity-75",
																				"aria-hidden": "true"
																			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																				className: "truncate",
																				children: opt.label
																			})]
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-mono-num opacity-70 shrink-0",
																			children: opt.sublabel
																		})]
																	}, opt.key);
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																	className: "px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400",
																	children: autocompleteTrigger.kind === "wikilink" ? "Type a note title to link or create a new note..." : "Type a tag name (e.g. #airway)..."
																})
															}),
															!autocompleteTrigger && slashTrigger && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																"data-testid": "slash-command-menu",
																role: "listbox",
																"aria-label": "Slash commands and clinical templates",
																style: isMobileNoteOpen ? { bottom: `${(bottomInset || 0) + 54}px` } : void 0,
																className: isMobileNoteOpen ? "fixed left-2 right-2 z-40 max-h-[225px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-xl divide-y divide-[var(--vade-border-subtle)]" : "sticky bottom-2 z-30 mt-2 max-h-[240px] overflow-y-auto rounded-xl border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black shadow-lg divide-y divide-[var(--vade-border-subtle)]",
																children: slashOptions.length > 0 ? slashOptions.map((cmd, idx) => {
																	const selected = idx === slashIdx;
																	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
																		type: "button",
																		role: "option",
																		"aria-selected": selected,
																		"data-testid": `slash-cmd-${cmd.id}`,
																		onMouseEnter: () => setSlashIdx(idx),
																		onMouseDown: (e) => {
																			e.preventDefault();
																			handleCommitSlashCommand(cmd);
																		},
																		className: `w-full px-3.5 py-2.5 min-h-[42px] flex items-center justify-between gap-2 text-left text-xs transition-colors ${selected ? "bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : "text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white hover:bg-[var(--vade-surface-hover)]"}`,
																		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "truncate font-medium",
																			children: cmd.label
																		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																			className: "text-[11px] font-mono-num opacity-70 shrink-0",
																			children: cmd.sublabel
																		})]
																	}, cmd.id);
																}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
																	className: "px-3.5 py-2.5 text-xs text-slate-500 dark:text-slate-400",
																	children: [
																		"No matching slash commands for “/",
																		slashTrigger.query,
																		"”"
																	]
																})
															})
														]
													}), effectiveNoteMode === "split" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														ref: readPreviewRef,
														"data-testid": "study-note-split-preview",
														"data-paper-mode": toPaperMode(displayTheme),
														"data-bionic-dim": bionicConfig.dimSuffix ? "true" : "false",
														className: "min-h-[220px] lg:min-h-[380px] max-h-[44dvh] lg:max-h-[68vh] overflow-y-auto overscroll-contain rounded-xl border border-[var(--vade-border-subtle)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white bg-[var(--vade-surface-canvas)]/55 dark:bg-[#0D1116]/75 eink:bg-white eink-dark:bg-black p-3.5 sm:p-4",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteStyledCanvas, {
															appearance: effectiveNoteAppearance,
															compact: !isDesktopSplit,
															headerLabel: activeNotebookMeta?.name,
															headerMeta: activeFolderLabel ?? void 0,
															children: activeNote.content.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
																text: activeNote.content,
																variant: "default",
																displayTheme,
																noteMediaList: noteMediaMeta,
																noteFolderSegments: activeFolderSegments,
																onRelinkMissingMedia: onSaveNoteMediaAsset ? handleRelinkMissingMedia : void 0,
																onImportMediaPdfToLibrary,
																bionicConfig,
																resolveEmbedNote: resolveEmbedNoteForReader,
																isEinkMode: displayTheme === "eink" || displayTheme === "eink-dark",
																wikilinkExists: (target) => linkGraph.byNormalizedTitle.has(normalizeNoteTitleKey(target)),
																onToggleTaskLine: handleToggleChecklistAtLine,
																onResizeTable: handleResizeTableInActiveNote,
																onWikilinkClick: (target) => handleOpenOrCreateWikilinkTarget(target),
																onTagClick: (tag) => setActiveTag(tag),
																onBookCitationClick: (bookId, pageNumber, topicId) => onOpenLocation(bookId, pageNumber, topicId),
																highlightQuery: findBarOpen ? findQuery : "",
																activeHighlightIndex: findMatchIdx
															}, activeNote.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-xs italic text-slate-400 dark:text-slate-500",
																children: "Live Markdown, MathJax, tables, and callouts render here as you write."
															})
														})
													})]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteConnectionsPanel, {
												note: activeNote,
												outgoingLinks: activeNoteGraph.outgoing,
												backlinks: activeNoteGraph.backlinks,
												booksById,
												onOpenBookCitation: onOpenLocation,
												onRemoveCitation: (citationId) => handleUpdateActiveNote({ bookCitations: activeNote.bookCitations.filter((c) => c.id !== citationId) }, true),
												onOpenCitePicker: () => setShowCitePicker(true),
												onSelectOrCreateNoteByTitle: handleOpenOrCreateWikilinkTarget,
												onOpenNoteById: (noteId) => openExistingNoteInReadMode(noteId, { pushHistory: true })
											})
										]
									})
								}), rulerConfig.enabled && isMobileNoteOpen && effectiveNoteMode === "read" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderFocusRuler, {
									config: rulerConfig,
									paperMode: toPaperMode(displayTheme),
									readerHandedness,
									reflowMode: true,
									zoom: 1,
									reflowMetrics: {
										fontSize: 15,
										lineHeight: 1.65
									},
									topInset: 8,
									bottomInset: isNoteDockActive ? 92 : 16,
									onChangeConfig: handleUpdateRulerConfig
								})]
							}),
							!isDesktopSplit && isEditingNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteDockedToolbar, {
								canUndo,
								canRedo,
								onUndo: handleUndoEdit,
								onRedo: handleRedoEdit,
								onFormat: handleApplyMarkdownEdit,
								activeFormats,
								onInsertCalloutPreset: handleInsertCalloutPreset,
								onOpenCalloutPicker: handleOpenCalloutPicker,
								onOpenTableBuilder: handleOpenTableBuilder,
								onOpenTemplates: () => setTemplatesModalOpen(true),
								onOpenAppearance: () => setAppearanceOpen(true),
								onInsertWikilink: handleInsertWikilinkFromToolbar,
								onInsertBookCitation: () => setShowCitePicker(true),
								onInsertHighlight: () => setShowHighlightPicker(true),
								onInsertMedia: onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : void 0,
								isKeyboardOpen,
								bottomInset,
								dockedOnMobile: true
							}),
							onSaveNoteMediaAsset && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								ref: mediaInputRef,
								type: "file",
								multiple: true,
								accept: ".png,.jpg,.jpeg,.webp,.gif,.svg,.bmp,.avif,.mp3,.wav,.m4a,.ogg,.oga,.opus,.aac,.flac,.weba,.mp4,.m4v,.webm,.mov,.ogv,.pdf,image/*,audio/*,video/*,application/pdf",
								"data-testid": "study-note-media-input",
								className: "hidden",
								onChange: (e) => {
									const files = e.target.files;
									if (files && files.length > 0) handleAttachMediaFiles(files);
									e.target.value = "";
								}
							})
						]
					})
				})]
			}),
			isNoteDockActive && !focusReadOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderWordPacerDock, {
				config: {
					...pacerConfig,
					enabled: true
				},
				paperMode: toPaperMode(displayTheme),
				isPlaying: pacerIsPlaying,
				chromeVisible: false,
				activePage: 1,
				totalPages: 1,
				activePageWordCount: noteWordsCount,
				hasScannedNoWords: noteWordsCount === 0,
				dockMode: localSpeechPrefs.dockMode,
				speechPrefs: localSpeechPrefs,
				speechStatus: noteSpeechStatus,
				speechActiveSource: noteSpeechSource,
				onChangeDockMode: handleChangeNoteDockMode,
				onToggleSpeechPlay: handleToggleNoteSpeechPlay,
				onSpeechStepPrevWord: () => handleNoteSpeechStepWord(-1),
				onSpeechStepNextWord: () => handleNoteSpeechStepWord(1),
				onSpeechStepPrevSentence: () => handleNoteSpeechStepSentence(-1),
				onSpeechStepNextSentence: () => handleNoteSpeechStepSentence(1),
				onSetSpeechRate: (nextRate) => updateNoteSpeechPrefs((prev) => ({
					...prev,
					rate: clampSpeechRate(nextRate)
				})),
				onTogglePlay: handleToggleNotePacerPlay,
				onStepPrev: () => handleStepNotePacer(-1),
				onStepNext: () => handleStepNotePacer(1),
				onStepPrevSentence: () => handleStepNotePacerSentence(-1),
				onStepNextSentence: () => handleStepNotePacerSentence(1),
				onAdjustWpm: handleAdjustNotePacerWpm,
				onCycleChunkSize: handleCycleNotePacerChunkSize,
				onSkipToNextReadablePage: () => {},
				onClose: handleCloseNoteDock,
				contextLabel: "note"
			}),
			activeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteOverflowSheet, {
				open: showOverflowSheet,
				onClose: () => setShowOverflowSheet(false),
				note: activeNote,
				notebooks,
				availableFolders: availableFoldersForActiveNote,
				bionicEnabled: bionicConfig.enabled,
				rulerEnabled: rulerConfig.enabled,
				followListenOpen: noteDockOpen,
				canCreateFlashcard: Boolean(onCreateFlashcardFromNote),
				copiedJustNow: copiedNoteId === activeNote.id,
				onChangeNotebook: (nextNbId) => {
					const curFolder = activeNote.folderId ? folders.find((f) => f.id === activeNote.folderId) : void 0;
					const keepFolder = curFolder && (!curFolder.notebookId || curFolder.notebookId === nextNbId);
					handleUpdateActiveNote({
						notebookId: nextNbId,
						folderId: keepFolder ? activeNote.folderId : void 0
					}, true);
				},
				onChangeFolder: (nextFolderId) => handleUpdateActiveNote({ folderId: nextFolderId }, true),
				onToggleBionic: handleToggleBionicNotes,
				onToggleRuler: () => handleUpdateRulerConfig((prev) => ({
					...prev,
					enabled: !prev.enabled
				})),
				onToggleFollowListen: handleToggleFollowListenDock,
				onOpenFocusRead: () => {
					setFocusHistoryIds([]);
					setFocusReadOpen(true);
				},
				onOpenFind: () => {
					setFindBarOpen(true);
					window.setTimeout(() => {
						findInputRef.current?.focus();
						findInputRef.current?.select();
					}, 35);
				},
				onCreateFlashcard: handleCreateFlashcardFromActiveNote,
				onTogglePin: () => handleUpdateActiveNote({ pinned: !activeNote.pinned }, true),
				onCopyMarkdown: () => void handleCopyActiveNoteMarkdown(),
				onExportMarkdown: () => void handleExportActiveNoteMarkdown(),
				onAttachMedia: onSaveNoteMediaAsset ? () => mediaInputRef.current?.click() : void 0,
				onDeleteNote: () => {
					onDeleteNote(activeNote.id);
					setActiveNoteId(null);
					setMobilePane("browse");
					onNotify?.({
						tone: "info",
						message: "Deleted study note."
					});
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyVaultDrawerSheet, {
				open: showVaultDrawer,
				onClose: () => setShowVaultDrawer(false),
				notebooks,
				folders,
				folderTree,
				tagStats,
				totalNotesCount: notes.length,
				dailyNoteCount,
				unfiledNoteCount,
				noteCountsByNotebook,
				activeNotebookId,
				activeFolderId,
				activeTag,
				onSelectNotebook: (nbId) => {
					setActiveNotebookId(nbId);
					setActiveFolderId("all");
				},
				onSelectFolder: (fldId) => setActiveFolderId(fldId),
				onSelectTag: (tag) => setActiveTag(tag),
				onDeleteNotebook: (nbId) => {
					onDeleteNotebook(nbId);
					if (activeNotebookId === nbId) setActiveNotebookId("all");
				},
				showNewNotebookForm,
				onToggleNewNotebookForm: () => setShowNewNotebookForm((v) => !v),
				newNotebookName,
				onChangeNewNotebookName: setNewNotebookName,
				newNotebookColor,
				onChangeNewNotebookColor: setNewNotebookColor,
				onSubmitNewNotebook: handleCreateNotebookSubmit,
				showNewFolderForm,
				newFolderParentId,
				onStartNewFolder: (parentId) => {
					setNewFolderParentId(parentId);
					setShowNewFolderForm(true);
				},
				onCancelNewFolder: () => {
					setShowNewFolderForm(false);
					setNewFolderParentId(null);
				},
				newFolderName,
				onChangeNewFolderName: setNewFolderName,
				onSubmitNewFolder: handleCreateFolderSubmit,
				renderFolderTree: renderFolderTreeNodes(folderTree, true),
				onOpenObsidianImport: onImportVault ? () => setShowObsidianImport(true) : void 0,
				onExportVaultCollection: () => void handleExportVaultCollection(),
				onExportVaultZip: () => void handleExportVaultZip(),
				canExportNotes: notes.length > 0
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextbookCitationPickerModal, {
				open: showCitePicker,
				books,
				onClose: () => setShowCitePicker(false),
				onAddCitation: handleAddCitation
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HighlightPickerModal, {
				open: showHighlightPicker,
				annotations,
				books,
				onClose: () => setShowHighlightPicker(false),
				onInsertHighlight: handleInsertPickedHighlight
			}),
			onImportVault && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObsidianImportModal, {
				open: showObsidianImport,
				existingNotebooks: notebooks,
				existingFolders: folders,
				existingNotes: notes,
				existingMedia: noteMediaMeta,
				onClose: () => setShowObsidianImport(false),
				onConfirmImport: async (plan) => {
					await onImportVault(plan);
					const importedNotes = [...plan.notesToCreate, ...plan.notesToUpdate];
					const count = importedNotes.length;
					const mediaCount = plan.mediaToSave?.length ?? 0;
					const folderCount = plan.foldersToCreate.length;
					onNotify?.({
						tone: "success",
						message: mediaCount > 0 ? `Imported ${count} note${count === 1 ? "" : "s"} across ${folderCount} folder${folderCount === 1 ? "" : "s"} and ${mediaCount} attachment${mediaCount === 1 ? "" : "s"}.` : folderCount > 0 ? `Imported ${count} note${count === 1 ? "" : "s"} across ${folderCount} folder${folderCount === 1 ? "" : "s"}.` : `Imported ${count} note${count === 1 ? "" : "s"} from Obsidian vault.`
					});
					if (plan.foldersToCreate.length > 0) setExpandedFolderIds((prev) => {
						const next = new Set(prev);
						for (const f of plan.foldersToCreate) next.add(f.id);
						return next;
					});
					const targetNotebookIds = new Set(importedNotes.map((n) => n.notebookId).filter((id) => Boolean(id)));
					if (targetNotebookIds.size === 1) setActiveNotebookId(Array.from(targetNotebookIds)[0]);
					else if (targetNotebookIds.size > 1) setActiveNotebookId("all");
					setActiveFolderId("all");
					setIncludeSubfolderNotes(false);
					const openedNote = plan.notesToCreate[0] ?? plan.notesToUpdate[0];
					if (openedNote && count === 1 && folderCount === 0) openExistingNoteInReadMode(openedNote.id);
					else {
						if (openedNote) {
							setActiveNoteId(openedNote.id);
							setNoteMode("read");
						}
						setMobilePane("browse");
					}
				}
			}),
			activeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteFocusReadModal, {
				open: focusReadOpen,
				note: activeNote,
				displayTheme,
				activeNotebookMeta,
				activeFolderLabel,
				wordCount,
				noteMediaMeta,
				activeFolderSegments,
				noteFontSize,
				bionicConfig,
				rulerConfig,
				readerHandedness,
				effectiveNoteAppearance,
				noteOutline,
				showFocusOutlineMenu,
				setShowFocusOutlineMenu,
				focusOutlineMenuRef,
				focusOutlineDropdownRef,
				focusPreviewRef,
				focusHistoryIds,
				onPopHistory: () => {
					const prevId = focusHistoryIds[focusHistoryIds.length - 1];
					setFocusHistoryIds((h) => h.slice(0, -1));
					if (prevId) setActiveNoteId(prevId);
				},
				onClose: () => setFocusReadOpen(false),
				onSelectOutlineItem: handleSelectOutlineItem,
				onAdjustNoteFontSize: handleAdjustNoteFontSize,
				onToggleBionicNotes: handleToggleBionicNotes,
				onUpdateRulerConfig: handleUpdateRulerConfig,
				onTopListenButtonClick: handleTopListenButtonClick,
				onOpenAppearance: () => setAppearanceOpen(true),
				onCreateFlashcard: onCreateFlashcardFromNote ? handleCreateFlashcardFromActiveNote : void 0,
				isNoteDockActive,
				noteDockOpen,
				isSpeechActive,
				isSpeakingThisNote,
				pacerIsPlaying,
				pacerConfig,
				pacerCursorStore,
				noteWordsCount,
				localSpeechPrefs,
				noteSpeechStatus,
				noteSpeechSource,
				onChangeNoteDockMode: handleChangeNoteDockMode,
				onToggleNoteSpeechPlay: handleToggleNoteSpeechPlay,
				onNoteSpeechStepWord: handleNoteSpeechStepWord,
				onNoteSpeechStepSentence: handleNoteSpeechStepSentence,
				onUpdateNoteSpeechPrefs: updateNoteSpeechPrefs,
				onToggleNotePacerPlay: handleToggleNotePacerPlay,
				onStepNotePacer: handleStepNotePacer,
				onStepNotePacerSentence: handleStepNotePacerSentence,
				onAdjustNotePacerWpm: handleAdjustNotePacerWpm,
				onCycleNotePacerChunkSize: handleCycleNotePacerChunkSize,
				onCloseNoteDock: handleCloseNoteDock,
				onNotePacerWordsChange: handleNotePacerWordsChange,
				onNoteSelectWord: handleNoteSelectWord,
				onRelinkMissingMedia: onSaveNoteMediaAsset ? handleRelinkMissingMedia : void 0,
				onImportMediaPdfToLibrary,
				resolveEmbedNote: resolveEmbedNoteForReader,
				wikilinkExists: (normalizedKey) => linkGraph.byNormalizedTitle.has(normalizedKey),
				onToggleChecklistAtLine: handleToggleChecklistAtLine,
				onFocusOpenWikilink: handleFocusOpenWikilink,
				onSelectTagFromFocus: (tag) => {
					setActiveTag(tag);
					setFocusReadOpen(false);
					setMobilePane("browse");
				},
				findBarOpen,
				findQuery,
				findMatchIdx,
				onOpenLocation
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBuilderPopover, {
				open: tableBuilderOpen,
				initialDraft: detectedTable?.draft ?? null,
				isEditingExisting: Boolean(detectedTable),
				onClose: () => {
					setTableBuilderOpen(false);
					setDetectedTable(null);
				},
				onConfirm: handleConfirmTableBuilder
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalloutPickerPopover, {
				open: calloutPickerOpen,
				initialBody: calloutInitialBody,
				onClose: () => setCalloutPickerOpen(false),
				onInsert: handleInsertCustomCallout
			}),
			activeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NoteAppearancePopover, {
				open: appearanceOpen,
				appearance: effectiveNoteAppearance,
				hasPerNoteOverride: Boolean(activeNote.appearance),
				onChange: (next) => handleUpdateActiveNote({ appearance: next }, true),
				onSaveAsWorkspaceDefault: (next) => {
					const saved = saveWorkspaceNoteAppearance(next);
					setWorkspaceDefaultAppearance(saved);
					onNotify?.({
						tone: "success",
						message: "Saved default note styling."
					});
				},
				onResetToDefault: () => handleUpdateActiveNote({ appearance: void 0 }, true),
				onClose: () => setAppearanceOpen(false)
			}),
			activeNote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNoteTemplatesModal, {
				open: templatesModalOpen,
				onClose: () => setTemplatesModalOpen(false),
				onSelectTemplate: handleApplyTemplateToActiveNote
			})
		]
	});
};
// src/components/NotebookView.tsx
var COLOR_ORDER = [
	"rose",
	"amber",
	"sage",
	"slate",
	"violet",
	"peach"
];
var NOTEBOOK_PAGE_STEP = 40;
var noop = () => {};
var NotebookView = ({ books, annotations, studyNotebooks = [], studyNoteFolders = [], studyNotes = [], noteMediaMeta = [], displayTheme, readerHandedness, speechPreferences, onUpdateSpeechPreferences, onNoteSpeechDockActiveChange, externalActiveNoteId, onClearExternalActiveNoteId, onMobileFullScreenChange, onSaveStudyNotebook = noop, onDeleteStudyNotebook = noop, onSaveStudyNoteFolder = noop, onDeleteStudyNoteFolder = noop, onSaveStudyNoteImmediate = noop, onScheduleStudyNoteAutosave = noop, onDeleteStudyNote = noop, onSaveNoteMediaAsset, onImportMediaPdfToLibrary, onOpenOrCreateDailyStudyNote, onImportStudyVault, onCreateFlashcardFromNote, onSendEntryToStudyNote, onOpenLocation, onCreateCardFromEntry, onOpenSmartClozeFromEntry, onDeleteAnnotation, onNotify }) => {
	const [mode, setMode] = (0, import_react.useState)(() => externalActiveNoteId ? "notes" : getNotebookViewSession().mode);
	const [selectedBookId, setSelectedBookId] = (0, import_react.useState)(() => getNotebookViewSession().selectedBookId);
	const [selectedColor, setSelectedColor] = (0, import_react.useState)(() => getNotebookViewSession().selectedColor);
	const [selectedKind, setSelectedKind] = (0, import_react.useState)(() => getNotebookViewSession().selectedKind);
	const [bookGroupBy, setBookGroupBy] = (0, import_react.useState)(() => getNotebookViewSession().bookGroupBy);
	const [expandedTopicIdsByBook, setExpandedTopicIdsByBook] = (0, import_react.useState)(() => getNotebookViewSession().expandedTopicIdsByBook);
	const [expandedCardIds, setExpandedCardIds] = (0, import_react.useState)(() => new Set(getNotebookViewSession().expandedHighlightCardIds));
	const [showShelfMatchingPassages, setShowShelfMatchingPassages] = (0, import_react.useState)(false);
	const [searchQuery, setSearchQuery] = (0, import_react.useState)(() => getNotebookViewSession().searchQuery);
	const deferredSearchQuery = (0, import_react.useDeferredValue)(searchQuery);
	const [visibleEntryLimit, setVisibleEntryLimit] = (0, import_react.useState)(() => getNotebookViewSession().visibleEntryLimit);
	const [showMobileFilters, setShowMobileFilters] = (0, import_react.useState)(false);
	const [isMobileNoteFocused, setIsMobileNoteFocused] = (0, import_react.useState)(false);
	const [copiedNotice, setCopiedNotice] = (0, import_react.useState)(false);
	const [cardCreatedId, setCardCreatedId] = (0, import_react.useState)(null);
	const copiedTimerRef = (0, import_react.useRef)(null);
	const cardCreatedTimerRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		onMobileFullScreenChange?.(mode === "notes" && isMobileNoteFocused);
		return () => onMobileFullScreenChange?.(false);
	}, [
		mode,
		isMobileNoteFocused,
		onMobileFullScreenChange
	]);
	(0, import_react.useEffect)(() => {
		return () => {
			if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
			if (cardCreatedTimerRef.current !== null) window.clearTimeout(cardCreatedTimerRef.current);
		};
	}, []);
	const prevFilterSigRef = (0, import_react.useRef)(`${selectedBookId}|${selectedColor}|${selectedKind}|${bookGroupBy}|${deferredSearchQuery}`);
	(0, import_react.useEffect)(() => {
		const nextSig = `${selectedBookId}|${selectedColor}|${selectedKind}|${bookGroupBy}|${deferredSearchQuery}`;
		if (prevFilterSigRef.current !== nextSig) {
			prevFilterSigRef.current = nextSig;
			setVisibleEntryLimit(NOTEBOOK_PAGE_STEP);
		}
	}, [
		selectedBookId,
		selectedColor,
		selectedKind,
		bookGroupBy,
		deferredSearchQuery
	]);
	(0, import_react.useEffect)(() => {
		if (externalActiveNoteId) setMode("notes");
	}, [externalActiveNoteId]);
	(0, import_react.useEffect)(() => {
		updateNotebookViewSession({
			mode,
			selectedBookId,
			selectedColor,
			selectedKind,
			bookGroupBy,
			expandedTopicIdsByBook,
			expandedHighlightCardIds: Array.from(expandedCardIds),
			searchQuery,
			visibleEntryLimit
		});
	}, [
		mode,
		selectedBookId,
		selectedColor,
		selectedKind,
		bookGroupBy,
		expandedTopicIdsByBook,
		expandedCardIds,
		searchQuery,
		visibleEntryLimit
	]);
	useBackHandler(() => {
		if (mode === "highlights" && selectedBookId !== "all") {
			setSelectedBookId("all");
			return true;
		}
		return false;
	}, mode === "highlights" && selectedBookId !== "all", { dismissOnEscape: false });
	(0, import_react.useEffect)(() => attachWindowScrollPreservation(() => getNotebookViewSession().scrollY, (scrollY) => updateNotebookViewSession({ scrollY })), []);
	const isShelfView = selectedBookId === "all";
	const isSearchActive = deferredSearchQuery.trim().length > 0;
	const activeBookMeta = (0, import_react.useMemo)(() => selectedBookId !== "all" ? books.find((b) => b.id === selectedBookId) ?? null : null, [books, selectedBookId]);
	const activeFilterCount = (selectedColor !== "all" ? 1 : 0) + (selectedKind !== "all" ? 1 : 0) + (!isShelfView && bookGroupBy !== "chapter" ? 1 : 0);
	const { entries, groups } = (0, import_react.useMemo)(() => filterAndGroupNotebookEntries({
		annotations,
		books,
		bookId: selectedBookId,
		color: selectedColor,
		kind: selectedKind,
		query: deferredSearchQuery,
		groupBy: isShelfView ? "chapter" : bookGroupBy
	}), [
		annotations,
		books,
		selectedBookId,
		selectedColor,
		selectedKind,
		deferredSearchQuery,
		isShelfView,
		bookGroupBy
	]);
	const shelfSummaries = (0, import_react.useMemo)(() => buildTextbookHighlightSummaries(entries, books), [entries, books]);
	const activeBookTitle = (0, import_react.useMemo)(() => {
		if (isShelfView) return "";
		return activeBookMeta?.title ?? entries[0]?.bookTitle ?? "Selected Textbook";
	}, [
		isShelfView,
		activeBookMeta,
		entries
	]);
	const effectiveExpandedTopicIds = (0, import_react.useMemo)(() => {
		if (groups.length === 0) return /* @__PURE__ */ new Set();
		if (isSearchActive) return new Set(groups.map((g) => g.id));
		const saved = expandedTopicIdsByBook[selectedBookId];
		if (saved) return new Set(saved);
		return new Set(getDefaultExpandedTopicGroupIds(groups, false));
	}, [
		groups,
		isSearchActive,
		expandedTopicIdsByBook,
		selectedBookId
	]);
	const allTopicsExpanded = groups.length > 0 && groups.every((g) => effectiveExpandedTopicIds.has(g.id));
	const allCardsExpanded = entries.length > 0 && entries.every((e) => expandedCardIds.has(e.annotation.id));
	const toggleTopicSection = (topicGroupId) => {
		setExpandedTopicIdsByBook((prev) => {
			const base = prev[selectedBookId] ?? getDefaultExpandedTopicGroupIds(groups, isSearchActive);
			const nextSet = new Set(base);
			if (nextSet.has(topicGroupId)) nextSet.delete(topicGroupId);
			else nextSet.add(topicGroupId);
			return {
				...prev,
				[selectedBookId]: Array.from(nextSet)
			};
		});
	};
	const toggleAllTopics = () => {
		setExpandedTopicIdsByBook((prev) => ({
			...prev,
			[selectedBookId]: allTopicsExpanded ? [] : groups.map((g) => g.id)
		}));
	};
	const toggleHighlightCard = (annotationId) => {
		setExpandedCardIds((prev) => {
			const next = new Set(prev);
			if (next.has(annotationId)) next.delete(annotationId);
			else next.add(annotationId);
			return next;
		});
	};
	const toggleAllVisibleCards = () => {
		setExpandedCardIds((prev) => {
			const next = new Set(prev);
			if (allCardsExpanded) for (const e of entries) next.delete(e.annotation.id);
			else for (const e of entries) next.add(e.annotation.id);
			return next;
		});
	};
	const openTextbookOnShelf = (bookId) => {
		setSelectedBookId(bookId);
		setShowShelfMatchingPassages(false);
		if (typeof window !== "undefined" && typeof window.scrollTo === "function") window.scrollTo({
			top: 0,
			behavior: "auto"
		});
	};
	const visibleGroups = (0, import_react.useMemo)(() => {
		if (entries.length <= visibleEntryLimit) return groups;
		const sliced = [];
		let remaining = visibleEntryLimit;
		for (const group of groups) {
			if (remaining <= 0) break;
			if (group.entries.length <= remaining) {
				sliced.push(group);
				remaining -= group.entries.length;
			} else {
				sliced.push({
					...group,
					entries: group.entries.slice(0, remaining)
				});
				remaining = 0;
			}
		}
		return sliced;
	}, [
		groups,
		entries.length,
		visibleEntryLimit
	]);
	const filterSummary = (0, import_react.useMemo)(() => {
		const parts = [];
		if (selectedBookId !== "all") {
			const b = books.find((x) => x.id === selectedBookId);
			if (b) parts.push(b.title);
		}
		if (selectedColor !== "all") parts.push(HIGHLIGHT_SEMANTIC_META[selectedColor].label);
		if (selectedKind !== "all") parts.push(selectedKind);
		if (searchQuery.trim()) parts.push(`"${searchQuery.trim()}"`);
		return parts.length > 0 ? parts.join(" · ") : "All textbooks & highlights";
	}, [
		books,
		selectedBookId,
		selectedColor,
		selectedKind,
		searchQuery
	]);
	const handleExportMarkdown = async () => {
		const markdown = exportNotebookToMarkdown(groups, { filterSummary });
		const fileName = `vade-clinical-notebook-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.md`;
		if (!isNativeAndroid()) {
			const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
			const file = new File([blob], fileName, { type: "text/markdown" });
			if (typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) try {
				await navigator.share({
					files: [file],
					title: "Vade Clinical Pearls Notebook",
					text: `${entries.length} clinical highlights & notes exported for Obsidian / Markdown`
				});
				return;
			} catch {}
		}
		await saveTextFileWithAndroidSafFallback(fileName, markdown, "text/markdown");
		onNotify?.({
			tone: "success",
			message: `Exported ${entries.length} notebook ${entries.length === 1 ? "entry" : "entries"} to Markdown.`
		});
	};
	const handleCopyMarkdown = async () => {
		const markdown = exportNotebookToMarkdown(groups, { filterSummary });
		if (await copyTextWithFallback(markdown)) {
			setCopiedNotice(true);
			onNotify?.({
				tone: "success",
				message: "Copied clinical notebook Markdown to clipboard."
			});
			if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
			copiedTimerRef.current = window.setTimeout(() => setCopiedNotice(false), 2200);
		} else handleExportMarkdown();
	};
	const hideOuterHeaderOnMobile = mode === "notes" && isMobileNoteFocused;
	const renderHighlightCard = (entry, options) => {
		const isCardExpanded = expandedCardIds.has(entry.annotation.id);
		const created = cardCreatedId === entry.annotation.id;
		const cardHeaderLabel = options?.headerLabel ?? entry.colorMeta.shortLabel;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			"data-testid": `highlight-card-${entry.annotation.id}`,
			className: "rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex flex-col justify-between min-w-0 overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				"aria-expanded": isCardExpanded,
				onClick: () => toggleHighlightCard(entry.annotation.id),
				className: "w-full p-3.5 sm:p-4 text-left hover:bg-[var(--vade-surface-hover)]/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white truncate min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 eink:border-black eink-dark:border-white",
								style: { backgroundColor: entry.colorMeta.swatchHex },
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: cardHeaderLabel
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 font-mono-num shrink-0 whitespace-nowrap",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"p. ",
								entry.pageNumber,
								" · ",
								entry.annotation.kind,
								entry.noteText ? " · Note" : ""
							] }), isCardExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
								className: "w-3.5 h-3.5 opacity-75",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "w-3.5 h-3.5 opacity-75",
								"aria-hidden": "true"
							})]
						})]
					}),
					options?.showTopicSubtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xs font-medium text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white truncate",
						children: entry.chapterTitle
					}),
					entry.excerpt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("blockquote", {
						className: `mt-2 text-sm leading-relaxed text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white break-words ${isCardExpanded ? "" : "line-clamp-2"}`,
						children: [
							"“",
							entry.excerpt,
							"”"
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-xs italic text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
						children: ["Highlighted passage on page ", entry.pageNumber]
					}),
					entry.noteText && !isCardExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 line-clamp-1",
						children: ["Note: ", entry.noteText]
					})
				]
			}), isCardExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-3.5 sm:px-4 pb-3.5 space-y-3",
				children: [entry.noteText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white text-xs leading-relaxed text-slate-700 dark:text-slate-200 eink:text-black eink-dark:text-white space-y-1 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-semibold text-slate-800 dark:text-slate-100 eink:text-black eink-dark:text-white",
						children: "Note"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarkdownRichText, {
						text: entry.noteText,
						variant: "note"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-2.5 border-t border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5 min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									onOpenLocation(entry.bookId, entry.pageNumber, entry.topicId);
								},
								className: "vade-btn-secondary text-xs min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num truncate",
									children: ["p.", entry.pageNumber]
								})]
							}),
							onSendEntryToStudyNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `notebook-send-to-note-${entry.annotation.id}`,
								onClick: (e) => {
									e.stopPropagation();
									onSendEntryToStudyNote(entry);
								},
								className: "vade-btn-secondary text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "To Note" })]
							}),
							onOpenSmartClozeFromEntry && (entry.excerpt || entry.noteText) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"data-testid": `notebook-smart-cloze-${entry.annotation.id}`,
								onClick: (e) => {
									e.stopPropagation();
									onOpenSmartClozeFromEntry(entry);
								},
								className: "vade-btn-secondary text-xs font-semibold border-[var(--vade-accent-border)] text-[var(--vade-accent-text)]",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cloze" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: (e) => {
									e.stopPropagation();
									onCreateCardFromEntry(entry);
									setCardCreatedId(entry.annotation.id);
									onNotify?.({
										tone: "success",
										message: `Added flashcard from ${entry.bookTitle} (p. ${entry.pageNumber}).`
									});
									if (cardCreatedTimerRef.current !== null) window.clearTimeout(cardCreatedTimerRef.current);
									cardCreatedTimerRef.current = window.setTimeout(() => setCardCreatedId(null), 1800);
								},
								className: "vade-btn-ghost text-xs font-semibold text-[var(--vade-accent-muted)]",
								children: created ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Added" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
									className: "w-3.5 h-3.5 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "+ Card" })] })
							})
						]
					}), entry.annotation.source === "vade" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Delete highlight from notebook",
						onClick: (e) => {
							e.stopPropagation();
							onDeleteAnnotation(entry.annotation.id);
						},
						className: "vade-icon-btn text-slate-400 hover:text-rose-600 dark:hover:text-rose-400",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
					})]
				})]
			})]
		}, entry.annotation.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "notebook-view",
		className: hideOuterHeaderOnMobile ? "mx-auto w-full max-w-6xl lg:px-8 lg:pt-6 lg:pb-12" : "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-3.5 sm:pt-6 pb-[calc(6.5rem+max(0.5rem,env(safe-area-inset-bottom,0px),var(--safe-area-inset-bottom,0px)))] md:pb-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `${hideOuterHeaderOnMobile ? "hidden lg:flex" : "flex"} flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 pb-3 sm:pb-4 border-b border-[var(--vade-border-subtle)] eink:border-b-[1.5px] eink:border-black eink-dark:border-b-[1.5px] eink-dark:border-white`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display vade-fluid-heading font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
					children: "Clinical Notebook"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs font-mono-num text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300",
					children: mode === "notes" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: studyNotes.length }),
						" ",
						studyNotes.length === 1 ? "note" : "notes",
						" ·",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: studyNotebooks.length }),
						" ",
						studyNotebooks.length === 1 ? "notebook" : "notebooks"
					] }) : isShelfView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: entries.length }),
						" ",
						entries.length === 1 ? "passage" : "passages",
						" ·",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: shelfSummaries.length }),
						" ",
						shelfSummaries.length === 1 ? "textbook" : "textbooks"
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: entries.length }),
						" ",
						entries.length === 1 ? "passage" : "passages",
						" ·",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: groups.length }),
						" ",
						bookGroupBy === "color" ? groups.length === 1 ? "category" : "categories" : groups.length === 1 ? "topic" : "topics"
					] })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 w-full sm:w-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "tablist",
					"aria-label": "Notebook workspace mode",
					className: "vade-segmented-track grid grid-cols-2 w-full sm:w-auto sm:inline-grid gap-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": mode === "notes",
						"data-testid": "notebook-mode-notes",
						onClick: () => setMode("notes"),
						className: `relative inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${mode === "notes" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NotebookPen, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Study Notes" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						role: "tab",
						"aria-selected": mode === "highlights",
						"data-testid": "notebook-mode-highlights",
						onClick: () => setMode("highlights"),
						className: `relative inline-flex items-center justify-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${mode === "highlights" ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
							className: "w-3.5 h-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Book Highlights" })]
					})]
				}), mode === "highlights" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: entries.length === 0,
					onClick: () => void handleCopyMarkdown(),
					"data-testid": "notebook-copy-md-btn",
					className: "vade-btn-secondary vade-fluid-btn",
					children: [copiedNotice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedNotice ? "Copied" : "Copy .md" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: entries.length === 0,
					onClick: () => void handleExportMarkdown(),
					"data-testid": "notebook-export-md-btn",
					className: "vade-btn-primary vade-fluid-btn",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Export .md" })]
				})] })]
			})]
		}), mode === "notes" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudyNotesWorkspace, {
			books,
			annotations,
			notebooks: studyNotebooks,
			folders: studyNoteFolders,
			notes: studyNotes,
			noteMediaMeta,
			displayTheme,
			readerHandedness,
			speechPreferences,
			onUpdateSpeechPreferences,
			onNoteSpeechDockActiveChange,
			externalActiveNoteId,
			onClearExternalActiveNoteId,
			onMobileFullScreenChange: setIsMobileNoteFocused,
			onSaveNotebook: onSaveStudyNotebook,
			onDeleteNotebook: onDeleteStudyNotebook,
			onSaveFolder: onSaveStudyNoteFolder,
			onDeleteFolder: onDeleteStudyNoteFolder,
			onSaveNoteImmediate: onSaveStudyNoteImmediate,
			onScheduleNoteAutosave: onScheduleStudyNoteAutosave,
			onDeleteNote: onDeleteStudyNote,
			onSaveNoteMediaAsset,
			onImportMediaPdfToLibrary,
			onOpenOrCreateDailyNote: onOpenOrCreateDailyStudyNote ?? (() => ensureDailyStudyLogNote({
				notes: studyNotes,
				notebooks: studyNotebooks
			}).note),
			onImportVault: onImportStudyVault,
			onCreateFlashcardFromNote,
			onOpenLocation,
			onNotify
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			!isShelfView && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "highlights-book-header",
				className: "mt-4 pb-3 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white flex flex-wrap items-center justify-between gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "highlights-back-to-shelf-btn",
						onClick: () => setSelectedBookId("all"),
						className: "vade-btn-secondary min-h-[40px] px-3 text-xs shrink-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "All Textbooks" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-base sm:text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
							children: activeBookTitle
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "font-mono-num text-[11px] text-slate-500 dark:text-slate-400",
							children: [
								entries.length,
								" ",
								entries.length === 1 ? "entry" : "entries",
								bookGroupBy !== "book" ? ` · ${groups.length} ${bookGroupBy === "color" ? "colors" : "topics"}` : ""
							]
						})]
					})]
				}), entries.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 shrink-0",
					children: [bookGroupBy !== "book" && groups.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "toggle-all-topics-btn",
						onClick: toggleAllTopics,
						className: "vade-btn-ghost min-h-[38px] px-3 text-xs font-medium whitespace-nowrap",
						children: allTopicsExpanded ? "Collapse Topics" : "Expand Topics"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"data-testid": "toggle-all-cards-btn",
						onClick: toggleAllVisibleCards,
						className: "vade-btn-ghost min-h-[38px] px-3 text-xs font-medium whitespace-nowrap",
						children: allCardsExpanded ? "Compact Cards" : "Expand Cards"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 md:grid-cols-12 gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `${isShelfView ? "md:col-span-12" : "md:col-span-7"} flex items-center gap-2 min-w-0`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1 flex items-center min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "w-4 h-4 text-slate-400 dark:text-slate-500 eink:text-black eink-dark:text-white absolute left-3.5 pointer-events-none",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: isShelfView ? "Search textbooks, topics, drugs, highlights..." : `Filter highlights in ${activeBookTitle}...`,
								"aria-label": "Filter clinical notebook",
								className: "w-full min-h-[44px] pl-10 pr-3 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white text-xs sm:text-sm text-slate-900 dark:text-slate-100 eink:text-black eink-dark:text-white placeholder:text-slate-400 eink:placeholder:text-neutral-600 eink-dark:placeholder:text-neutral-400"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": "notebook-filters-toggle",
							"aria-expanded": showMobileFilters,
							onClick: () => setShowMobileFilters((v) => !v),
							className: `vade-btn-secondary md:hidden text-xs ${showMobileFilters || activeFilterCount > 0 ? "border-[var(--vade-accent-border)] eink:border-black eink-dark:border-white bg-[var(--vade-accent-soft)] eink:bg-black eink-dark:bg-white text-[var(--vade-accent-text)] eink:text-white eink-dark:text-black" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Filters", activeFilterCount > 0 ? ` (${activeFilterCount})` : ""] })]
						})]
					}), !isShelfView && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						role: "group",
						"aria-label": "Group textbook highlights by",
						className: `${showMobileFilters ? "grid" : "hidden"} md:grid md:col-span-5 grid-cols-3 gap-1 vade-segmented-track`,
						children: [
							{
								id: "chapter",
								label: "Topic"
							},
							{
								id: "color",
								label: "Color"
							},
							{
								id: "book",
								label: "Page Order"
							}
						].map((opt) => {
							const active = bookGroupBy === opt.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setBookGroupBy(opt.id),
								className: `relative min-h-[34px] min-w-0 px-1.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap truncate before:content-[''] before:absolute before:-inset-y-1.5 before:inset-x-0 ${active ? "bg-white dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-[#14191F] dark:text-white eink:text-white eink-dark:text-black shadow-xs font-semibold" : "text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-900 dark:hover:text-white eink:hover:text-black eink-dark:hover:text-white"}`,
								children: opt.label
							}, opt.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-testid": "notebook-filters-panel",
					className: `${showMobileFilters ? "flex" : "hidden"} md:flex flex-wrap items-center justify-between gap-2`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						role: "group",
						"aria-label": "Filter by highlight color",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedColor("all"),
							className: `relative min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${selectedColor === "all" ? "bg-[var(--vade-accent)] border-[var(--vade-accent)] text-[var(--vade-on-accent)] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black font-semibold" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-600 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
							children: "All Colors"
						}), COLOR_ORDER.map((colorKey) => {
							const meta = HIGHLIGHT_SEMANTIC_META[colorKey];
							const active = selectedColor === colorKey;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setSelectedColor(active ? "all" : colorKey),
								className: `relative inline-flex items-center gap-1.5 min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${active ? "bg-[#14191F] border-[#14191F] text-white dark:bg-[#F1F5F9] dark:border-[#F1F5F9] dark:text-[#0B0E11] eink:bg-black eink:border-black eink:text-white eink-dark:bg-white eink-dark:border-white eink-dark:text-black font-semibold" : "bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border-[var(--vade-border)] eink:border-black eink-dark:border-white text-slate-700 dark:text-slate-300 eink:text-black eink-dark:text-white"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 eink:border-black eink-dark:border-white",
									style: { backgroundColor: meta.swatchHex },
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: meta.shortLabel })]
							}, colorKey);
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-1 text-xs",
						children: [
							{
								id: "all",
								label: "All"
							},
							{
								id: "highlight",
								label: "Highlights"
							},
							{
								id: "underline",
								label: "Underlines"
							},
							{
								id: "note",
								label: "Notes"
							}
						].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedKind(k.id),
							className: `relative min-h-[34px] px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap before:content-[''] before:absolute before:-inset-y-1 before:inset-x-0 ${selectedKind === k.id ? "bg-slate-200/80 dark:bg-[#232C37] eink:bg-black eink-dark:bg-white text-slate-900 dark:text-white eink:text-white eink-dark:text-black font-semibold" : "text-slate-500 dark:text-slate-400 eink:text-black eink-dark:text-white hover:text-slate-800 dark:hover:text-slate-200 eink:hover:text-black eink-dark:hover:text-white"}`,
							children: k.label
						}, k.id))
					})]
				})]
			}),
			entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-8 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlighter, {
					className: "w-8 h-8 mx-auto text-slate-300 dark:text-slate-600 eink:text-black eink-dark:text-white",
					"aria-hidden": "true"
				}), annotations.some((a) => a.kind !== "ink") && (selectedBookId !== "all" || selectedColor !== "all" || selectedKind !== "all" || searchQuery.trim().length > 0) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-3 font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
						children: "No matching highlights or notes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
						children: selectedBookId !== "all" ? `No highlights match your active filters inside ${activeBookTitle}.` : "None of your saved passages match the active filters."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap items-center justify-center gap-2",
						children: [selectedBookId !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSelectedBookId("all"),
							className: "vade-btn-secondary text-xs",
							children: "Back to all textbooks"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setSelectedColor("all");
								setSelectedKind("all");
								setSearchQuery("");
							},
							className: "vade-btn-primary text-xs",
							children: "Clear filters"
						})]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-3 font-display text-lg font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white",
					children: "No highlights captured here yet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 eink:text-neutral-800 eink-dark:text-neutral-300 max-w-md mx-auto",
					children: "Highlight or underline passages while reading any textbook. Color-code Red Flags (Rose), Core Concepts (Amber), or Pharmacology (Violet) and organize them by textbook and topic."
				})] })]
			}) : isShelfView ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 space-y-5",
				"data-testid": "highlights-textbook-shelf",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300",
							children: isSearchActive ? `Matching textbooks (${shelfSummaries.length})` : `Select a textbook to browse by topic (${shelfSummaries.length})`
						}), isSearchActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"data-testid": "toggle-shelf-matching-passages-btn",
							onClick: () => setShowShelfMatchingPassages((v) => !v),
							className: "vade-btn-secondary min-h-[36px] px-3 text-xs",
							children: showShelfMatchingPassages ? "Hide matching passages" : `Show ${entries.length} matching ${entries.length === 1 ? "passage" : "passages"}`
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3",
						children: shelfSummaries.map((summary) => {
							const metaParts = [];
							if (summary.highlightCount > 0) metaParts.push(`${summary.highlightCount} ${summary.highlightCount === 1 ? "highlight" : "highlights"}`);
							if (summary.underlineCount > 0) metaParts.push(`${summary.underlineCount} ${summary.underlineCount === 1 ? "underline" : "underlines"}`);
							if (summary.withNoteCount > 0 || summary.stickyNoteCount > 0) {
								const noteTotal = Math.max(summary.withNoteCount, summary.stickyNoteCount);
								metaParts.push(`${noteTotal} ${noteTotal === 1 ? "note" : "notes"}`);
							}
							metaParts.push(`${summary.topicCount} ${summary.topicCount === 1 ? "topic" : "topics"}`);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"data-testid": `highlight-shelf-card-${summary.bookId}`,
								onClick: () => openTextbookOnShelf(summary.bookId),
								className: "group text-left rounded-2xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white p-4 sm:p-5 flex flex-col justify-between gap-3.5 min-h-[120px] hover:bg-[var(--vade-surface-hover)] hover:border-[var(--vade-accent-border)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "font-display text-base sm:text-lg font-medium leading-snug text-[var(--vade-ink)] eink:text-black eink-dark:text-white line-clamp-2",
											children: summary.bookTitle
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1.5 text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 leading-relaxed",
											children: metaParts.join(" · ")
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 font-mono-num text-xs font-semibold text-[var(--vade-accent-text)] shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: summary.totalCount }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
											className: "w-4 h-4 text-slate-400 group-hover:text-[var(--vade-accent-text)] transition-colors",
											"aria-hidden": "true"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-1.5 w-full rounded-full overflow-hidden flex bg-slate-100 dark:bg-[#1E252D] eink:bg-neutral-200 eink-dark:bg-neutral-800",
										"aria-hidden": "true",
										children: COLOR_ORDER.map((colorKey) => {
											const count = summary.colorCounts[colorKey] ?? 0;
											if (count === 0) return null;
											const pct = count / Math.max(1, summary.totalCount) * 100;
											return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: {
												width: `${pct}%`,
												backgroundColor: HIGHLIGHT_SEMANTIC_META[colorKey].swatchHex
											} }, colorKey);
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-mono-num text-[11px] text-slate-400 dark:text-slate-500 truncate",
										children: ["Starts p. ", summary.firstPageNumber]
									})]
								})]
							}, summary.bookId);
						})
					}),
					isSearchActive && showShelfMatchingPassages && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-2 space-y-4",
						children: [visibleGroups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline justify-between gap-2 pb-1.5 border-b border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
										children: group.title
									}), group.subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-500 dark:text-slate-400 eink:text-neutral-700 eink-dark:text-neutral-300 truncate",
										children: group.subtitle
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono-num text-xs text-slate-500 shrink-0",
									children: group.entries.length
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-1 md:grid-cols-2 gap-2.5",
								children: group.entries.map((entry) => renderHighlightCard(entry))
							})]
						}, group.id)), entries.length > visibleEntryLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-center pt-1",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => setVisibleEntryLimit((limit) => limit + NOTEBOOK_PAGE_STEP),
								className: "vade-btn-secondary text-xs",
								children: [
									"Show more (",
									entries.length - visibleEntryLimit,
									" remaining)"
								]
							})
						})]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3.5",
				"data-testid": "highlights-book-topics",
				children: [(bookGroupBy === "book" ? visibleGroups : groups).map((group) => {
					const showAccordionHeader = bookGroupBy !== "book";
					const isTopicExpanded = !showAccordionHeader || effectiveExpandedTopicIds.has(group.id);
					const pageLabel = group.minPage !== void 0 && group.maxPage !== void 0 ? group.minPage === group.maxPage ? `p. ${group.minPage}` : `pp. ${group.minPage}–${group.maxPage}` : "";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-2.5",
						children: [showAccordionHeader && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-expanded": isTopicExpanded,
							"data-testid": `topic-accordion-${group.id}`,
							onClick: () => toggleTopicSection(group.id),
							className: "w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--vade-surface-card)] eink:bg-white eink-dark:bg-black border border-[var(--vade-border)] eink:border-[1.5px] eink:border-black eink-dark:border-[1.5px] eink-dark:border-white flex items-center justify-between gap-3 text-left hover:bg-[var(--vade-surface-hover)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vade-accent-ring)]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2.5 min-w-0 flex-1",
								children: [isTopicExpanded ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {
									className: "w-4 h-4 text-[var(--vade-accent-text)] shrink-0",
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "w-4 h-4 text-slate-400 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-display text-sm sm:text-base font-medium text-[var(--vade-ink)] eink:text-black eink-dark:text-white truncate",
									children: group.title
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num text-xs text-slate-500 dark:text-slate-400 shrink-0 whitespace-nowrap",
								children: [pageLabel ? `${pageLabel} · ` : "", group.entries.length]
							})]
						}), isTopicExpanded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-2.5",
							children: group.entries.map((entry) => renderHighlightCard(entry, {
								headerLabel: bookGroupBy === "color" ? entry.chapterTitle : entry.colorMeta.shortLabel,
								showTopicSubtitle: bookGroupBy === "book"
							}))
						})]
					}, group.id);
				}), bookGroupBy === "book" && entries.length > visibleEntryLimit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex justify-center pt-1",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setVisibleEntryLimit((limit) => limit + NOTEBOOK_PAGE_STEP),
						className: "vade-btn-secondary text-xs",
						children: [
							"Show more (",
							entries.length - visibleEntryLimit,
							" remaining)"
						]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 rounded-xl bg-slate-50 dark:bg-[#12171D] eink:bg-white eink-dark:bg-black border border-[var(--vade-border-subtle)] eink:border-black eink-dark:border-white px-4 py-3 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 eink:text-black eink-dark:text-neutral-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
					className: "w-4 h-4 text-[var(--vade-accent-muted)] eink:text-black eink-dark:text-white shrink-0 mt-0.5",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-slate-800 dark:text-slate-200 eink:text-black eink-dark:text-white",
							children: "Obsidian & Logseq Tip:"
						}),
						" ",
						"Exports include YAML frontmatter and semantic tags (",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#red-flag"
						}),
						",",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#core-concept"
						}),
						", ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "font-mono-num",
							children: "#pharmacology"
						}),
						") so your clinical pearls automatically link inside your vault."
					]
				})]
			})
		] })]
	});
};
export { NotebookView };
