/**
 * Offline Anki `.apkg` Export & Import engine for Vade.
 *
 * Lazily loads `sql.js` only when a user imports or exports a deck so cold-start
 * bundle size stays untouched. Supports Basic Q&A, Cloze (`{{c1::...}}`), and
 * Image Occlusion (bundled image + inline SVG mask overlay).
 */

import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import type { ImageOcclusionMask, StudyCard } from '../types/vade';

const FIELD_SEP = '\x1f';
const BASIC_MODEL_ID = 1710000001001;
const CLOZE_MODEL_ID = 1710000001002;
const DEFAULT_DECK_ID = 1710000002001;

type SqlJsStatic = Awaited<ReturnType<typeof import('sql.js').default>>;

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = import('sql.js').then((mod) => {
      const init = mod.default;
      const isNode =
        typeof process !== 'undefined' &&
        Boolean(process.versions && process.versions.node) &&
        typeof window === 'undefined';
      return init(
        isNode
          ? undefined
          : {
              locateFile: (file: string) => (file.endsWith('.wasm') ? '/sql-wasm.wasm' : file),
            }
      );
    });
  }
  return sqlJsPromise;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function unescapeHtmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const ALLOWED_EXPORT_IMAGE_EXTS = new Set(['png', 'jpg', 'webp', 'gif']);
const MAX_APKG_ENTRIES = 5000;
const MAX_APKG_ENTRY_BYTES = 16 * 1024 * 1024;
const MAX_APKG_TOTAL_BYTES = 64 * 1024 * 1024;

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function dataUrlToBytes(dataUrl: string): { bytes: Uint8Array; ext: string } | null {
  const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return null;
  const rawSubtype = match[1].toLowerCase();
  const ext = rawSubtype === 'jpeg' ? 'jpg' : rawSubtype;
  if (!ALLOWED_EXPORT_IMAGE_EXTS.has(ext)) return null;
  const binaryStr =
    typeof atob === 'function'
      ? atob(match[2])
      : Buffer.from(match[2], 'base64').toString('binary');
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return { bytes, ext };
}

function bytesToDataUrl(bytes: Uint8Array, fileName: string): string | null {
  const lower = fileName.toLowerCase();
  const mime = lower.endsWith('.webp')
    ? 'image/webp'
    : lower.endsWith('.jpg') || lower.endsWith('.jpeg')
    ? 'image/jpeg'
    : lower.endsWith('.gif')
    ? 'image/gif'
    : lower.endsWith('.png')
    ? 'image/png'
    : null;
  if (!mime) return null;
  let base64 = '';
  if (typeof Buffer !== 'undefined') {
    base64 = Buffer.from(bytes).toString('base64');
  } else {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
    }
    base64 = btoa(bin);
  }
  return `data:${mime};base64,${base64}`;
}

function clampPct(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  return (safe * 100).toFixed(2);
}

function buildOcclusionSvgMarkup(
  masks: ReadonlyArray<ImageOcclusionMask>,
  activeMaskId?: string
): string {
  const rects = masks
    .map((m) => {
      const isTarget = !activeMaskId || m.id === activeMaskId;
      const fill = isTarget ? '#D97706' : '#334155';
      const opacity = isTarget ? '0.96' : '0.88';
      const x = clampPct(m.x);
      const y = clampPct(m.y);
      const w = clampPct(m.width);
      const h = clampPct(m.height);
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" fill="${fill}" fill-opacity="${opacity}" stroke="#1E293B" stroke-width="0.6"/>`;
    })
    .join('');
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">${rects}</svg>`;
}

function simpleChecksum(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function isClozeCardText(text: string): boolean {
  return /\{\{c\d+::[^}]+\}\}/i.test(text);
}

function buildNoteGuid(id: string): string {
  const cleaned = id.replace(/[^A-Za-z0-9]/g, '');
  return (cleaned.slice(0, 10) || 'vade000001').padEnd(10, '0');
}

function createCollectionTables(db: InstanceType<SqlJsStatic['Database']>): void {
  db.run(`
    CREATE TABLE col (
      id integer primary key,
      crt integer not null,
      mod integer not null,
      scm integer not null,
      ver integer not null,
      dty integer not null,
      usn integer not null,
      ls integer not null,
      conf text not null,
      models text not null,
      decks text not null,
      dconf text not null,
      tags text not null
    );
    CREATE TABLE notes (
      id integer primary key,
      guid text not null,
      mid integer not null,
      mod integer not null,
      usn integer not null,
      tags text not null,
      flds text not null,
      sfld text not null,
      csum integer not null,
      flags integer not null,
      data text not null
    );
    CREATE TABLE cards (
      id integer primary key,
      nid integer not null,
      did integer not null,
      ord integer not null,
      mod integer not null,
      usn integer not null,
      type integer not null,
      queue integer not null,
      due integer not null,
      ivl integer not null,
      factor integer not null,
      reps integer not null,
      lapses integer not null,
      left integer not null,
      odue integer not null,
      odid integer not null,
      flags integer not null,
      data text not null
    );
    CREATE TABLE revlog (
      id integer primary key,
      cid integer not null,
      usn integer not null,
      ease integer not null,
      ivl integer not null,
      lastIvl integer not null,
      factor integer not null,
      time integer not null,
      type integer not null
    );
    CREATE TABLE graves (
      usn integer not null,
      oid integer not null,
      type integer not null
    );
  `);
}

export interface ExportApkgOptions {
  deckName?: string;
  cards: ReadonlyArray<StudyCard>;
  /** Optional resolver returning a data URL for cards using `imageBlobId` */
  resolveCardImageDataUrl?: (card: StudyCard) => Promise<string | null> | string | null;
}

export interface ExportApkgResult {
  bytes: Uint8Array;
  exportedCount: number;
  mediaCount: number;
  fileName: string;
}

/**
 * Exports Vade flashcards (Basic, Cloze, and Image Occlusion) to a genuine `.apkg` archive.
 */
export async function exportCardsToApkg(options: ExportApkgOptions): Promise<ExportApkgResult> {
  const SQL = await getSqlJs();
  const db = new SQL.Database();
  const nowSec = Math.floor(Date.now() / 1000);
  const deckName = options.deckName?.trim() || 'Vade Clinical Recall';

  try {
    createCollectionTables(db);

    const basicModel = {
      id: BASIC_MODEL_ID,
      name: 'Vade Basic',
      type: 0,
      mod: nowSec,
      usn: -1,
      sortf: 0,
      did: DEFAULT_DECK_ID,
      tmpls: [
        {
          name: 'Card 1',
          ord: 0,
          qfmt: '<div dir="auto">{{Front}}</div>',
          afmt: '{{FrontSide}}<hr id="answer"><div dir="auto">{{Back}}</div>',
          did: null,
          bqfmt: '',
          bafmt: '',
        },
      ],
      flds: [
        { name: 'Front', ord: 0, sticky: false, rtl: false, font: 'Arial', size: 18 },
        { name: 'Back', ord: 1, sticky: false, rtl: false, font: 'Arial', size: 18 },
      ],
      css: '.card{font-family:sans-serif;font-size:18px;text-align:start;unicode-bidi:plaintext;color:#111;background:#fff;line-height:1.5;}',
      latexPre: '',
      latexPost: '',
      req: [[0, 'all', [0]]],
      tags: [],
      vers: [],
    };

    const clozeModel = {
      id: CLOZE_MODEL_ID,
      name: 'Vade Cloze',
      type: 1,
      mod: nowSec,
      usn: -1,
      sortf: 0,
      did: DEFAULT_DECK_ID,
      tmpls: [
        {
          name: 'Cloze',
          ord: 0,
          qfmt: '<div dir="auto">{{cloze:Text}}</div>',
          afmt: '<div dir="auto">{{cloze:Text}}</div><br><br><div dir="auto">{{Extra}}</div>',
          did: null,
          bqfmt: '',
          bafmt: '',
        },
      ],
      flds: [
        { name: 'Text', ord: 0, sticky: false, rtl: false, font: 'Arial', size: 18 },
        { name: 'Extra', ord: 1, sticky: false, rtl: false, font: 'Arial', size: 16 },
      ],
      css: '.card{font-family:sans-serif;font-size:18px;text-align:start;unicode-bidi:plaintext;color:#111;background:#fff;line-height:1.5;}.cloze{font-weight:bold;color:#1e4d45;}',
      latexPre: '',
      latexPost: '',
      req: [[0, 'any', [0]]],
      tags: [],
      vers: [],
    };

    const models = {
      [String(BASIC_MODEL_ID)]: basicModel,
      [String(CLOZE_MODEL_ID)]: clozeModel,
    };

    const decks = {
      '1': { id: 1, name: 'Default', mod: nowSec, usn: 0, lrnToday: [0, 0], revToday: [0, 0], newToday: [0, 0], timeToday: [0, 0], collapsed: false, desc: '', dyn: 0, conf: 1 },
      [String(DEFAULT_DECK_ID)]: {
        id: DEFAULT_DECK_ID,
        name: deckName,
        mod: nowSec,
        usn: -1,
        lrnToday: [0, 0],
        revToday: [0, 0],
        newToday: [0, 0],
        timeToday: [0, 0],
        collapsed: false,
        desc: 'Exported from Vade Clinical Reader',
        dyn: 0,
        conf: 1,
      },
    };

    const dconf = {
      '1': { id: 1, name: 'Default', replayq: true, lapse: { leechFails: 8, minInt: 1, delays: [10], leechAction: 0, mult: 0 }, rev: { perDay: 200, ease4: 1.3, fuzz: 0.05, minSpace: 1, ivlFct: 1, maxIvl: 36500 }, timer: 0, maxTaken: 60, usn: 0, new: { perDay: 20, delays: [1, 10], separate: true, ints: [1, 4, 7], initialFactor: 2500, order: 1 }, mod: nowSec, autoplay: true },
    };

    const conf = {
      nextPos: 1,
      estTimes: true,
      activeDecks: [DEFAULT_DECK_ID],
      sortType: 'noteFld',
      timeLim: 0,
      sortBackwards: false,
      addToCur: true,
      curDeck: DEFAULT_DECK_ID,
      newBury: true,
      newSpread: 0,
      dueCounts: true,
      curModel: String(BASIC_MODEL_ID),
      collapseTime: 1200,
    };

    db.run(
      `INSERT INTO col (id, crt, mod, scm, ver, dty, usn, ls, conf, models, decks, dconf, tags)
       VALUES (1, ?, ?, ?, 11, 0, -1, 0, ?, ?, ?, ?, '{}')`,
      [nowSec, nowSec * 1000, nowSec * 1000, JSON.stringify(conf), JSON.stringify(models), JSON.stringify(decks), JSON.stringify(dconf)]
    );

    const zipEntries: Record<string, Uint8Array> = {};
    const mediaMap: Record<string, string> = {};
    let mediaIdx = 0;
    let baseId = Date.now();

    for (let i = 0; i < options.cards.length; i++) {
      const card = options.cards[i];
      const noteId = baseId + i * 2;
      const cardId = baseId + i * 2 + 1;
      const isCloze = isClozeCardText(card.front);
      const mid = isCloze ? CLOZE_MODEL_ID : BASIC_MODEL_ID;

      let frontHtml = escapeHtml(card.front).replace(/\n/g, '<br>');
      let backHtml = escapeHtml(card.back).replace(/\n/g, '<br>');

      // Embed optional image / occlusion diagram
      const dataUrl =
        card.imageDataUrl ??
        (options.resolveCardImageDataUrl ? await options.resolveCardImageDataUrl(card) : null);
      if (dataUrl) {
        const parsed = dataUrlToBytes(dataUrl);
        if (parsed) {
          const mediaFileName = `vade_${i}_${simpleChecksum(card.id)}.${parsed.ext}`;
          zipEntries[String(mediaIdx)] = parsed.bytes;
          mediaMap[String(mediaIdx)] = mediaFileName;
          mediaIdx++;

          const safeMediaAttr = escapeHtml(mediaFileName);
          if (card.occlusionMasks && card.occlusionMasks.length > 0) {
            const svg = buildOcclusionSvgMarkup(card.occlusionMasks, card.activeOcclusionMaskId);
            frontHtml = `<div style="position:relative;display:inline-block;max-width:100%"><img src="${safeMediaAttr}" style="display:block;max-width:100%;height:auto"/>${svg}</div><div>${frontHtml}</div>`;
            backHtml = `<img src="${safeMediaAttr}" style="max-width:100%;height:auto"/><div>${backHtml}</div>`;
          } else {
            frontHtml = `<img src="${safeMediaAttr}" style="max-width:100%;height:auto"/><div>${frontHtml}</div>`;
          }
        }
      }

      const sourceNote = [card.bookTitle, card.topicTitle, card.pageNumber ? `p. ${card.pageNumber}` : '']
        .filter(Boolean)
        .join(' · ');
      if (sourceNote) {
        backHtml += `<div style="margin-top:10px;font-size:12px;color:#64748b">${escapeHtml(sourceNote)}</div>`;
      }

      const flds = `${frontHtml}${FIELD_SEP}${backHtml}`;
      const sfld = unescapeHtmlToText(frontHtml).slice(0, 120) || 'Vade card';
      const tagSlug = card.topicTitle
        ? card.topicTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 28)
        : '';
      const tags = tagSlug ? ` vade ${tagSlug} ` : ' vade ';

      db.run(
        `INSERT INTO notes (id, guid, mid, mod, usn, tags, flds, sfld, csum, flags, data)
         VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, '')`,
        [noteId, buildNoteGuid(card.id), mid, nowSec, tags, flds, sfld, simpleChecksum(sfld)]
      );

      const ivlDays = Math.max(0, Math.round(card.stabilityDays || 0));
      const cardType = card.reps > 0 ? 2 : 0;
      const factor = Math.round(Math.max(1300, Math.min(3500, 2500 - (card.difficulty - 5) * 150)));
      db.run(
        `INSERT INTO cards (id, nid, did, ord, mod, usn, type, queue, due, ivl, factor, reps, lapses, left, odue, odid, flags, data)
         VALUES (?, ?, ?, 0, ?, -1, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, '')`,
        [cardId, noteId, DEFAULT_DECK_ID, nowSec, cardType, cardType, i + 1, ivlDays, factor, card.reps || 0, card.lapses || 0]
      );
    }

    const dbBytes = db.export();
    zipEntries['collection.anki2'] = dbBytes;
    zipEntries['media'] = strToU8(JSON.stringify(mediaMap));

    const apkgBytes = zipSync(zipEntries, { level: 6 });
    const safeSlug = deckName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'vade-deck';
    return {
      bytes: apkgBytes,
      exportedCount: options.cards.length,
      mediaCount: mediaIdx,
      fileName: `${safeSlug}.apkg`,
    };
  } finally {
    db.close();
  }
}

export interface ImportApkgResult {
  cards: StudyCard[];
  deckName: string;
  skippedCount: number;
  mediaCount: number;
}

/**
 * Parses an Anki `.apkg` zip archive into Vade `StudyCard[]` (preserving Cloze syntax
 * and inline media data URLs when present).
 */
export async function importCardsFromApkg(
  apkgBytes: Uint8Array,
  options?: { nowMs?: number; fallbackDeckName?: string }
): Promise<ImportApkgResult> {
  const nowMs = options?.nowMs ?? Date.now();
  let entryCount = 0;
  let totalSize = 0;
  const entries = unzipSync(apkgBytes, {
    filter: (info) => {
      if (entryCount >= MAX_APKG_ENTRIES) return false;
      const sz = typeof info.originalSize === 'number' && info.originalSize >= 0 ? info.originalSize : 0;
      if (sz > MAX_APKG_ENTRY_BYTES || totalSize + sz > MAX_APKG_TOTAL_BYTES) {
        return false;
      }
      entryCount += 1;
      totalSize += sz;
      return true;
    },
  });
  const dbBytes = entries['collection.anki21'] ?? entries['collection.anki2'];
  if (!dbBytes) {
    throw new Error('This file does not contain a valid Anki SQLite collection (collection.anki2).');
  }

  let mediaMap: Record<string, string> = {};
  if (entries['media']) {
    try {
      const parsed: unknown = JSON.parse(strFromU8(entries['media']));
      if (isPlainRecord(parsed)) {
        for (const [k, v] of Object.entries(parsed)) {
          if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
          if (typeof v === 'string' && v.trim().length > 0) {
            mediaMap[k] = v;
          }
        }
      }
    } catch {
      mediaMap = {};
    }
  }
  const mediaByFileName = new Map<string, Uint8Array>();
  for (const [zipKey, fileName] of Object.entries(mediaMap)) {
    const fileBytes = entries[zipKey];
    if (fileBytes && fileName) {
      mediaByFileName.set(fileName, fileBytes);
    }
  }

  const SQL = await getSqlJs();
  const db = new SQL.Database(dbBytes);

  try {
    let deckName = options?.fallbackDeckName?.trim() || 'Imported Anki Deck';
    try {
      const colRes = db.exec('SELECT decks FROM col LIMIT 1');
      const rawDecks = colRes[0]?.values?.[0]?.[0];
      if (typeof rawDecks === 'string') {
        const parsedDecks = JSON.parse(rawDecks) as Record<string, { name?: string }>;
        const nonDefault = Object.values(parsedDecks).find(
          (d) => d?.name && d.name !== 'Default'
        );
        if (nonDefault?.name) {
          deckName = nonDefault.name;
        }
      }
    } catch {
      // Keep fallback name
    }

    const noteRows = db.exec('SELECT id, flds, tags FROM notes');
    const values = noteRows[0]?.values ?? [];
    const cards: StudyCard[] = [];
    let skippedCount = 0;
    const bookId = `anki_${simpleChecksum(deckName).toString(36)}`;

    for (let i = 0; i < values.length; i++) {
      const row = values[i];
      const rawFlds = typeof row[1] === 'string' ? row[1] : '';
      const fields = rawFlds.split(FIELD_SEP);
      const rawFront = fields[0] ?? '';
      const rawBack = fields[1] ?? '';

      const imgMatch = rawFront.match(/<img[^>]+src=["']([^"']+)["']/i) ??
        rawBack.match(/<img[^>]+src=["']([^"']+)["']/i);
      let imageDataUrl: string | undefined;
      if (imgMatch?.[1]) {
        const fileBytes = mediaByFileName.get(imgMatch[1]);
        if (fileBytes && fileBytes.byteLength <= 4 * 1024 * 1024) {
          imageDataUrl = bytesToDataUrl(fileBytes, imgMatch[1]) ?? undefined;
        }
      }

      const front = unescapeHtmlToText(rawFront);
      const back = unescapeHtmlToText(rawBack);
      if (!front && !imageDataUrl) {
        skippedCount++;
        continue;
      }

      cards.push({
        id: `anki_card_${nowMs}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        bookId,
        bookTitle: deckName,
        topicId: `${bookId}_imported`,
        topicTitle: deckName,
        pageNumber: 1,
        front: front || 'Image card',
        back: back || (isClozeCardText(front) ? '' : 'Review details in Anki'),
        ...(imageDataUrl ? { imageDataUrl } : undefined),
        createdAt: nowMs + i,
        stabilityDays: 0,
        difficulty: 5,
        reps: 0,
        lapses: 0,
        dueAt: nowMs,
      });
    }

    return {
      cards,
      deckName,
      skippedCount,
      mediaCount: mediaByFileName.size,
    };
  } finally {
    db.close();
  }
}

export function triggerBinaryDownload(bytes: Uint8Array, fileName: string, mimeType = 'application/octet-stream'): void {
  const safeCopy = new Uint8Array(bytes.byteLength);
  safeCopy.set(bytes);
  const blob = new Blob([safeCopy], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
