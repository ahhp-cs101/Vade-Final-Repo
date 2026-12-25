import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import type { ImageOcclusionMask, StudyCard } from '../types/vade';
import { isClozeCardText, normalizeMarkdownClozeText, stripClozeSyntax } from './smartClozeEngine';

export interface AnkiExtractedMediaAsset {
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
}

export interface ImportedAnkiCardDraft {
  bookId: string;
  bookTitle: string;
  topicId: string;
  topicTitle: string;
  pageNumber: number;
  front: string;
  back: string;
  imageAsset?: AnkiExtractedMediaAsset;
  occlusionMasks?: ImageOcclusionMask[];
  activeOcclusionMaskId?: string;
}

export interface ExportApkgParams {
  cards: StudyCard[];
  deckName: string;
  getImageBlob: (blobId: string) => Promise<Blob | null | undefined>;
}

export interface ImportApkgOptions {
  existingCards?: StudyCard[];
  fallbackBookTitle?: string;
}

export interface ImportApkgResult {
  deckName: string;
  importedCards: ImportedAnkiCardDraft[];
  skippedDuplicateCount: number;
  mediaCount: number;
  noteCount: number;
}

const BASIC_MODEL_ID = 1710000001001;
const CLOZE_MODEL_ID = 1710000001002;
const VADE_DEFAULT_DECK_ID = 1710000002001;
const FIELD_SEPARATOR = '\x1f';

type SqlJsModule = typeof import('sql.js');
type SqlJsStaticType = Awaited<ReturnType<SqlJsModule['default']>>;

let sqlJsPromise: Promise<SqlJsStaticType> | null = null;

async function resolveSqlWasmBinary(): Promise<Uint8Array | null> {
  if (typeof process !== 'undefined' && process.versions?.node) {
    try {
      const fs = await import('node:fs');
      const path = await import('node:path');
      const wasmPath = path.resolve(process.cwd(), 'node_modules/sql.js/dist/sql-wasm.wasm');
      if (fs.existsSync(wasmPath)) {
        return new Uint8Array(fs.readFileSync(wasmPath));
      }
    } catch {
      // Fallback to locateFile below
    }
  }
  return null;
}

export async function loadSqlJs(): Promise<SqlJsStaticType> {
  if (!sqlJsPromise) {
    sqlJsPromise = (async () => {
      const mod = await import('sql.js');
      const initFn =
        typeof mod.default === 'function'
          ? mod.default
          : ((mod as unknown as { initSqlJs?: SqlJsModule['default'] }).initSqlJs ?? mod.default);

      const nodeWasmBinary = await resolveSqlWasmBinary();
      if (nodeWasmBinary) {
        const wasmCopy = new Uint8Array(nodeWasmBinary.byteLength);
        wasmCopy.set(nodeWasmBinary);
        return initFn({
          wasmBinary: wasmCopy.buffer,
        });
      }

      return initFn({
        locateFile: (file: string) => (file.endsWith('.wasm') ? '/sql-wasm.wasm' : `/${file}`),
      });
    })().catch((err) => {
      sqlJsPromise = null;
      throw err;
    });
  }
  return sqlJsPromise;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec) || 32))
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCharCode(parseInt(hex, 16) || 32));
}

function markdownTextToAnkiHtml(md: string): string {
  const escaped = escapeHtml(md.trim());
  return escaped
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\r\n?/g, '\n')
    .replace(/\n/g, '<br>');
}

function ankiHtmlToMarkdown(html: string): string {
  if (!html) return '';
  let text = html;
  text = text.replace(/<style[\s\S]*?<\/style>/gi, '');
  text = text.replace(/<script[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<\/(?:p|div|h[1-6]|tr)>/gi, '\n');
  text = text.replace(/<li[^>]*>/gi, '\n- ');
  text = text.replace(/<\/li>/gi, '');
  text = text.replace(/<(?:b|strong)[^>]*>([\s\S]*?)<\/(?:b|strong)>/gi, '**$1**');
  text = text.replace(/<(?:i|em)[^>]*>([\s\S]*?)<\/(?:i|em)>/gi, '*$1*');
  text = text.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  text = text.replace(/<(?:td|th)[^>]*>/gi, ' | ');
  text = text.replace(/<img[^>]*>/gi, ' ');
  text = text.replace(/<svg[\s\S]*?<\/svg>/gi, ' ');
  text = text.replace(/<[^>]+>/g, '');
  text = text.replace(/\[sound:[^\]]+\]/gi, '');
  text = decodeHtmlEntities(text);
  return normalizeMarkdownClozeText(
    text
      .split('\n')
      .map((line) => line.replace(/[ \t]+/g, ' ').trim())
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
  );
}

function inferImageExtension(mimeType: string): string {
  const lower = mimeType.toLowerCase();
  if (lower.includes('png')) return 'png';
  if (lower.includes('jpeg') || lower.includes('jpg')) return 'jpg';
  if (lower.includes('gif')) return 'gif';
  if (lower.includes('svg')) return 'svg';
  return 'webp';
}

export function inferImageMimeFromFilename(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/png';
}

function decodeDataUrlToBytes(dataUrl: string): { bytes: Uint8Array; mimeType: string } | null {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/i);
  if (!match) return null;
  const mimeType = match[1] || 'image/png';
  const base64 = match[2];
  if (typeof Buffer !== 'undefined') {
    return { bytes: new Uint8Array(Buffer.from(base64, 'base64')), mimeType };
  }
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return { bytes, mimeType };
}

function computeAnkiFieldChecksum(plainField: string): number {
  let hash = 2166136261;
  for (let i = 0; i < plainField.length; i += 1) {
    hash ^= plainField.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function sanitizeAnkiTag(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_:/-]/g, '');
}

function extractClozeOrds(text: string): number[] {
  const indices = new Set<number>();
  const rx = /\{\{c(\d+)::[^}]+\}\}/gi;
  let match: RegExpExecArray | null;
  while ((match = rx.exec(text)) !== null) {
    const num = parseInt(match[1], 10);
    if (Number.isFinite(num) && num >= 1) {
      indices.add(num - 1);
    }
  }
  return indices.size > 0 ? Array.from(indices).sort((a, b) => a - b) : [0];
}

function buildOcclusionHtml(
  imageFileName: string,
  masks: ImageOcclusionMask[],
  activeMaskId: string | undefined,
  revealBack: boolean
): string {
  const payload = escapeHtml(
    JSON.stringify({
      masks,
      activeMaskId: activeMaskId ?? null,
    })
  );
  const rects = masks
    .map((m) => {
      const x = (m.x * 1000).toFixed(1);
      const y = (m.y * 1000).toFixed(1);
      const w = (m.width * 1000).toFixed(1);
      const h = (m.height * 1000).toFixed(1);
      const isTarget = !activeMaskId || m.id === activeMaskId;
      if (revealBack) {
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="rgba(16,185,129,0.14)" stroke="#059669" stroke-width="5" />`;
      }
      return isTarget
        ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#E11D48" stroke="#9F1239" stroke-width="4" />`
        : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#F59E0B" stroke="#B45309" stroke-width="3" />`;
    })
    .join('');

  return `<div class="vade-io-wrap" data-vade-io="${payload}" style="position:relative;display:inline-block;max-width:100%;"><img src="${escapeHtml(
    imageFileName
  )}" style="display:block;max-width:100%;height:auto;" /><svg class="vade-io-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">${rects}</svg></div>`;
}

export async function exportStudyCardsToApkg(params: ExportApkgParams): Promise<Uint8Array> {
  const SQL = await loadSqlJs();
  const db = new SQL.Database();
  const nowSec = Math.floor(Date.now() / 1000);
  const nowMs = Date.now();
  const deckName = params.deckName.trim() || 'Vade Clinical Deck';

  const mediaMap: Record<string, string> = {};
  const zipEntries: Record<string, Uint8Array> = {};
  let mediaCounter = 0;

  try {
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
        sfld integer not null,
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

    const sharedCss = [
      '.card { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 18px; line-height: 1.5; text-align: start; unicode-bidi: plaintext; color: #14191f; background: #ffffff; padding: 16px; }',
      '.cloze { font-weight: 700; color: #0f766e; }',
      '.vade-source { margin-top: 14px; font-size: 12px; color: #64748b; }',
      'img { max-width: 100%; height: auto; border-radius: 6px; }',
    ].join('\n');

    const models = {
      [String(BASIC_MODEL_ID)]: {
        id: BASIC_MODEL_ID,
        name: 'Vade Clinical Basic',
        type: 0,
        mod: nowSec,
        usn: -1,
        sortf: 0,
        did: VADE_DEFAULT_DECK_ID,
        tmpls: [
          {
            name: 'Card 1',
            ord: 0,
            qfmt: '<div dir="auto">{{Front}}</div>{{#Source}}<div class="vade-source" dir="auto">{{Source}}</div>{{/Source}}',
            afmt: '{{FrontSide}}<hr id="answer"><div dir="auto">{{Back}}</div>',
            bqfmt: '',
            bafmt: '',
            did: null,
          },
        ],
        flds: [
          { name: 'Front', ord: 0, sticky: false, rtl: false, font: 'Arial', size: 18, media: [] },
          { name: 'Back', ord: 1, sticky: false, rtl: false, font: 'Arial', size: 18, media: [] },
          { name: 'Source', ord: 2, sticky: false, rtl: false, font: 'Arial', size: 14, media: [] },
        ],
        css: sharedCss,
        latexPre: '',
        latexPost: '',
        req: [[0, 'all', [0]]],
        tags: [],
        vers: [],
      },
      [String(CLOZE_MODEL_ID)]: {
        id: CLOZE_MODEL_ID,
        name: 'Vade Clinical Cloze',
        type: 1,
        mod: nowSec,
        usn: -1,
        sortf: 0,
        did: VADE_DEFAULT_DECK_ID,
        tmpls: [
          {
            name: 'Cloze',
            ord: 0,
            qfmt: '<div dir="auto">{{cloze:Text}}</div>{{#Source}}<div class="vade-source" dir="auto">{{Source}}</div>{{/Source}}',
            afmt: '<div dir="auto">{{cloze:Text}}</div><br><br><div dir="auto">{{Back Extra}}</div>',
            bqfmt: '',
            bafmt: '',
            did: null,
          },
        ],
        flds: [
          { name: 'Text', ord: 0, sticky: false, rtl: false, font: 'Arial', size: 18, media: [] },
          { name: 'Back Extra', ord: 1, sticky: false, rtl: false, font: 'Arial', size: 18, media: [] },
          { name: 'Source', ord: 2, sticky: false, rtl: false, font: 'Arial', size: 14, media: [] },
        ],
        css: sharedCss,
        latexPre: '',
        latexPost: '',
        req: [[0, 'all', [0]]],
        tags: [],
        vers: [],
      },
    };

    const decks = {
      '1': {
        id: 1,
        name: 'Default',
        mod: nowSec,
        usn: -1,
        lrnToday: [0, 0],
        revToday: [0, 0],
        newToday: [0, 0],
        timeToday: [0, 0],
        collapsed: false,
        browserCollapsed: false,
        desc: '',
        dyn: 0,
        conf: 1,
        extendNew: 10,
        extendRev: 50,
      },
      [String(VADE_DEFAULT_DECK_ID)]: {
        id: VADE_DEFAULT_DECK_ID,
        name: deckName,
        mod: nowSec,
        usn: -1,
        lrnToday: [0, 0],
        revToday: [0, 0],
        newToday: [0, 0],
        timeToday: [0, 0],
        collapsed: false,
        browserCollapsed: false,
        desc: 'Exported from Vade Spaced Recall',
        dyn: 0,
        conf: 1,
        extendNew: 10,
        extendRev: 50,
      },
    };

    const dconf = {
      '1': {
        id: 1,
        name: 'Default',
        mod: nowSec,
        usn: 0,
        maxTaken: 60,
        autoplay: true,
        timer: 0,
        replayq: true,
        new: { bury: true, delays: [1, 10], initialFactor: 2500, ints: [1, 4, 7], order: 1, perDay: 20 },
        rev: { bury: true, ease4: 1.3, fuzz: 0.05, ivlFct: 1, maxIvl: 36500, minSpace: 1, perDay: 200 },
        lapse: { delays: [10], leechAction: 0, leechFails: 8, minInt: 1, mult: 0 },
      },
    };

    const conf = {
      activeDecks: [VADE_DEFAULT_DECK_ID],
      curDeck: VADE_DEFAULT_DECK_ID,
      newSpread: 0,
      collapseTime: 1200,
      timeLim: 0,
      estTimes: true,
      dueCounts: true,
      curModel: String(BASIC_MODEL_ID),
      nextPos: params.cards.length + 1,
      sortType: 'noteFld',
      sortBackwards: false,
      addToCur: true,
    };

    db.run(
      `INSERT INTO col (id, crt, mod, scm, ver, dty, usn, ls, conf, models, decks, dconf, tags)
       VALUES (1, ?, ?, ?, 11, 0, -1, 0, ?, ?, ?, ?, '{}')`,
      [
        nowSec,
        nowMs,
        nowMs,
        JSON.stringify(conf),
        JSON.stringify(models),
        JSON.stringify(decks),
        JSON.stringify(dconf),
      ]
    );

    const insertNote = db.prepare(
      `INSERT INTO notes (id, guid, mid, mod, usn, tags, flds, sfld, csum, flags, data)
       VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, '')`
    );
    const insertCard = db.prepare(
      `INSERT INTO cards (id, nid, did, ord, mod, usn, type, queue, due, ivl, factor, reps, lapses, left, odue, odid, flags, data)
       VALUES (?, ?, ?, ?, ?, -1, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 0, '')`
    );

    let cardSeq = 1;
    for (let i = 0; i < params.cards.length; i += 1) {
      const card = params.cards[i];
      const noteId = nowMs + i * 10 + 1;

      let exportedImageFileName: string | null = null;
      if (card.imageBlobId) {
        const blob = await params.getImageBlob(card.imageBlobId);
        if (blob) {
          const buf = new Uint8Array(await blob.arrayBuffer());
          const ext = inferImageExtension(blob.type || 'image/webp');
          exportedImageFileName = `vade_diagram_${i + 1}.${ext}`;
          const zipKey = String(mediaCounter);
          mediaCounter += 1;
          mediaMap[zipKey] = exportedImageFileName;
          zipEntries[zipKey] = buf;
        }
      } else if (card.imageDataUrl) {
        const decoded = decodeDataUrlToBytes(card.imageDataUrl);
        if (decoded) {
          const ext = inferImageExtension(decoded.mimeType);
          exportedImageFileName = `vade_diagram_${i + 1}.${ext}`;
          const zipKey = String(mediaCounter);
          mediaCounter += 1;
          mediaMap[zipKey] = exportedImageFileName;
          zipEntries[zipKey] = decoded.bytes;
        }
      }

      const isCloze = isClozeCardText(card.front);
      const mid = isCloze ? CLOZE_MODEL_ID : BASIC_MODEL_ID;
      let frontHtml = markdownTextToAnkiHtml(card.front);
      let backHtml = markdownTextToAnkiHtml(card.back);

      if (exportedImageFileName) {
        const masks = card.occlusionMasks ?? [];
        if (masks.length > 0 && !isCloze) {
          frontHtml = `${frontHtml ? `${frontHtml}<br><br>` : ''}${buildOcclusionHtml(
            exportedImageFileName,
            masks,
            card.activeOcclusionMaskId,
            false
          )}`;
          backHtml = `${buildOcclusionHtml(
            exportedImageFileName,
            masks,
            card.activeOcclusionMaskId,
            true
          )}${backHtml ? `<br><br>${backHtml}` : ''}`;
        } else {
          const imgTag = `<br><br><img src="${escapeHtml(exportedImageFileName)}" />`;
          if (isCloze) {
            backHtml = `${backHtml}${imgTag}`;
          } else {
            frontHtml = `${frontHtml}${imgTag}`;
          }
        }
      }

      const sourceLabel = `${card.bookTitle} · ${card.topicTitle}${
        card.bookId === '__study_note__' ? ' · Study Note' : card.pageNumber > 0 ? ` · p. ${card.pageNumber}` : ''
      }`;
      const flds = `${frontHtml}${FIELD_SEPARATOR}${backHtml}${FIELD_SEPARATOR}${escapeHtml(sourceLabel)}`;
      const sfldPlain = stripClozeSyntax(card.front).slice(0, 120);
      const csum = computeAnkiFieldChecksum(sfldPlain);
      const tagTokens = [
        sanitizeAnkiTag(card.bookTitle),
        sanitizeAnkiTag(card.topicTitle),
        card.occlusionMasks?.length ? 'vade_occlusion' : '',
      ].filter(Boolean);
      const tagsStr = tagTokens.length > 0 ? ` ${tagTokens.join(' ')} ` : '';
      const guid = `vade_${card.id.replace(/[^a-zA-Z0-9_-]/g, '')}`.slice(0, 64);

      insertNote.run([noteId, guid, mid, nowSec, tagsStr, flds, sfldPlain, csum]);

      const ords = isCloze ? extractClozeOrds(card.front) : [0];
      const isReviewed = card.reps > 0;
      const ivl = isReviewed ? Math.max(1, Math.round(card.stabilityDays)) : 0;
      const factor = Math.max(1300, Math.min(3000, Math.round((11 - card.difficulty) * 250 + 1300)));
      const dueDaysOffset = Math.max(0, Math.round((card.dueAt - nowMs) / 86_400_000));

      for (const ord of ords) {
        insertCard.run([
          nowMs + cardSeq * 10 + 2,
          noteId,
          VADE_DEFAULT_DECK_ID,
          ord,
          nowSec,
          isReviewed ? 2 : 0,
          isReviewed ? 2 : 0,
          isReviewed ? dueDaysOffset : cardSeq,
          ivl,
          factor,
          card.reps,
          card.lapses,
        ]);
        cardSeq += 1;
      }
    }

    insertNote.free();
    insertCard.free();

    const dbBytes = db.export();
    zipEntries['collection.anki2'] = dbBytes;
    zipEntries['media'] = strToU8(JSON.stringify(mediaMap));
    return zipSync(zipEntries, { level: 6 });
  } finally {
    db.close();
  }
}

interface ParsedVadeOcclusion {
  masks: ImageOcclusionMask[];
  activeMaskId?: string;
}

function parseVadeOcclusionFromHtml(html: string): ParsedVadeOcclusion | null {
  const attrMatch = html.match(/data-vade-io=(?:"([^"]+)"|'([^']+)')/i);
  if (!attrMatch) return null;
  const rawJson = decodeHtmlEntities(attrMatch[1] ?? attrMatch[2] ?? '');
  try {
    const parsed = JSON.parse(rawJson) as {
      masks?: ImageOcclusionMask[];
      activeMaskId?: string | null;
    };
    if (!Array.isArray(parsed.masks) || parsed.masks.length === 0) return null;
    return {
      masks: parsed.masks,
      activeMaskId: parsed.activeMaskId || undefined,
    };
  } catch {
    return null;
  }
}

function extractImageSrcs(html: string): string[] {
  const srcs: string[] = [];
  const rx = /<img[^>]+src=(?:"([^"]+)"|'([^']+)')/gi;
  let m: RegExpExecArray | null;
  while ((m = rx.exec(html)) !== null) {
    const src = decodeHtmlEntities(m[1] ?? m[2] ?? '').trim();
    if (src) srcs.push(src);
  }
  return srcs;
}

function parseSvgOcclusionRects(svgBytes: Uint8Array): ImageOcclusionMask[] {
  const svg = strFromU8(svgBytes);
  let width = 1000;
  let height = 1000;
  const viewBoxMatch = svg.match(/viewBox=["']\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*["']/i);
  if (viewBoxMatch) {
    width = Math.max(1, parseFloat(viewBoxMatch[3]) || 1000);
    height = Math.max(1, parseFloat(viewBoxMatch[4]) || 1000);
  } else {
    const wMatch = svg.match(/\bwidth=["']([\d.]+)/i);
    const hMatch = svg.match(/\bheight=["']([\d.]+)/i);
    if (wMatch && hMatch) {
      width = Math.max(1, parseFloat(wMatch[1]) || 1000);
      height = Math.max(1, parseFloat(hMatch[1]) || 1000);
    }
  }

  const masks: ImageOcclusionMask[] = [];
  const rectRx = /<rect\b([^>]*)>/gi;
  let match: RegExpExecArray | null;
  let idx = 1;
  while ((match = rectRx.exec(svg)) !== null) {
    const attrs = match[1];
    const x = parseFloat(attrs.match(/\bx=["']([\d.-]+)/i)?.[1] ?? '0');
    const y = parseFloat(attrs.match(/\by=["']([\d.-]+)/i)?.[1] ?? '0');
    const rw = parseFloat(attrs.match(/\bwidth=["']([\d.-]+)/i)?.[1] ?? '0');
    const rh = parseFloat(attrs.match(/\bheight=["']([\d.-]+)/i)?.[1] ?? '0');
    if (rw <= 0 || rh <= 0) continue;
    masks.push({
      id: `anki_io_${idx}`,
      x: Math.max(0, Math.min(1, x / width)),
      y: Math.max(0, Math.min(1, y / height)),
      width: Math.max(0.01, Math.min(1, rw / width)),
      height: Math.max(0.01, Math.min(1, rh / height)),
    });
    idx += 1;
  }
  return masks;
}

function normalizeDedupKey(front: string, back: string, imageName?: string): string {
  const f = stripClozeSyntax(front).toLowerCase().replace(/\s+/g, ' ').trim();
  const b = stripClozeSyntax(back).toLowerCase().replace(/\s+/g, ' ').trim();
  return `${f}||${b}||${imageName?.toLowerCase() ?? ''}`;
}

export async function importStudyCardsFromApkg(
  bytes: Uint8Array,
  options?: ImportApkgOptions
): Promise<ImportApkgResult> {
  let entryCount = 0;
  let totalSize = 0;
  const archive = unzipSync(bytes, {
    filter: (info) => {
      if (entryCount >= 5000) return false;
      const sz = typeof info.originalSize === 'number' && info.originalSize >= 0 ? info.originalSize : 0;
      if (sz > 32 * 1024 * 1024 || totalSize + sz > 96 * 1024 * 1024) return false;
      entryCount += 1;
      totalSize += sz;
      return true;
    },
  });
  const collectionBytes = archive['collection.anki21'] ?? archive['collection.anki2'];

  if (!collectionBytes) {
    if (archive['collection.anki21b']) {
      throw new Error(
        'This .apkg uses Anki 2.1.50+ compressed (zstd) packaging. In Anki Desktop, re-export with "Support older Anki versions" checked.'
      );
    }
    throw new Error('Invalid .apkg archive: missing collection.anki2 database.');
  }

  const isPlainRecord = (v: unknown): v is Record<string, unknown> =>
    Boolean(v) && typeof v === 'object' && !Array.isArray(v);

  const mediaByFileName = new Map<string, AnkiExtractedMediaAsset>();
  const mediaManifestBytes = archive['media'];
  if (mediaManifestBytes) {
    try {
      const manifest: unknown = JSON.parse(strFromU8(mediaManifestBytes));
      if (isPlainRecord(manifest)) {
        for (const [zipKey, rawFileName] of Object.entries(manifest)) {
          if (zipKey === '__proto__' || zipKey === 'constructor' || zipKey === 'prototype') continue;
          if (typeof rawFileName !== 'string' || !rawFileName.trim()) continue;
          const fileBytes = archive[zipKey];
          if (!fileBytes) continue;
          mediaByFileName.set(rawFileName, {
            fileName: rawFileName,
            mimeType: inferImageMimeFromFilename(rawFileName),
            bytes: fileBytes,
          });
        }
      }
    } catch {
      // Malformed media manifest shouldn't abort text card import
    }
  }

  const SQL = await loadSqlJs();
  const db = new SQL.Database(collectionBytes);

  try {
    const colRows = db.exec('SELECT models, decks FROM col LIMIT 1');
    const modelsJson = String(colRows[0]?.values[0]?.[0] ?? '{}');
    const decksJson = String(colRows[0]?.values[0]?.[1] ?? '{}');
    const rawModels: unknown = JSON.parse(modelsJson);
    const rawDecks: unknown = JSON.parse(decksJson);
    const models = (isPlainRecord(rawModels) ? rawModels : {}) as Record<
      string,
      { name?: string; type?: number; flds?: Array<{ name?: string }> }
    >;
    const decks = (isPlainRecord(rawDecks) ? rawDecks : {}) as Record<
      string,
      { id?: number; name?: string }
    >;

    const deckNames = new Map<string, string>();
    let fallbackDeckName = options?.fallbackBookTitle ?? 'Anki Imported Deck';
    for (const [id, d] of Object.entries(decks)) {
      if (d?.name) {
        deckNames.set(id, d.name);
        if (id !== '1' && fallbackDeckName === 'Anki Imported Deck') {
          fallbackDeckName = d.name;
        }
      }
    }

    const noteRows = db.exec(`
      SELECT
        n.id,
        n.mid,
        n.flds,
        n.tags,
        c.did,
        c.ord
      FROM notes n
      LEFT JOIN cards c ON c.nid = n.id
      GROUP BY n.id
      ORDER BY n.id ASC
    `);

    const rows = noteRows[0]?.values ?? [];
    if (rows.length === 0 && archive['collection.anki21b']) {
      throw new Error(
        'This .apkg contains zstd-compressed Anki 2.1.50+ data. Re-export from Anki with "Support older Anki versions" enabled.'
      );
    }

    const existingKeys = new Set<string>(
      (options?.existingCards ?? []).map((c) => normalizeDedupKey(c.front, c.back))
    );

    const importedCards: ImportedAnkiCardDraft[] = [];
    let skippedDuplicateCount = 0;

    for (const row of rows) {
      const mid = String(row[1] ?? '');
      const rawFlds = String(row[2] ?? '');
      const rawTags = String(row[3] ?? '').trim();
      const did = String(row[4] ?? '1');

      const model = models[mid];
      const fieldValues = rawFlds.split(FIELD_SEPARATOR);
      const deckName = deckNames.get(did) || fallbackDeckName;
      const modelName = model?.name || 'Anki Note';
      const isClozeModel = model?.type === 1 || fieldValues.some((f) => isClozeCardText(f));

      let frontRaw = fieldValues[0] ?? '';
      let backRaw = fieldValues.slice(1).filter(Boolean).join('\n\n');

      // Image Occlusion Enhanced commonly puts Image in field 1 or 2 and Question Mask / Answer Mask SVG in separate fields
      const fieldNames = (model?.flds ?? []).map((f) => (f.name ?? '').toLowerCase());
      const ioImageFieldIdx = fieldNames.findIndex((n) => n === 'image');
      const sourceFieldIdx = fieldNames.findIndex((n) => n === 'source');
      const backFieldIndices = fieldValues
        .map((_val, idx) => idx)
        .filter((idx) => idx > 0 && idx !== sourceFieldIdx && idx !== ioImageFieldIdx);

      if (ioImageFieldIdx >= 0 && fieldValues[ioImageFieldIdx]) {
        const headerIdx = fieldNames.findIndex((n) => n === 'header');
        const extraIdx = fieldNames.findIndex((n) => n === 'extra' || n === 'remarks');
        frontRaw = [fieldValues[headerIdx], fieldValues[ioImageFieldIdx]].filter(Boolean).join('\n');
        backRaw = [fieldValues[extraIdx]].filter(Boolean).join('\n');
      } else {
        backRaw = backFieldIndices.map((idx) => fieldValues[idx]).filter(Boolean).join('\n\n');
      }

      const sourceMetaText =
        sourceFieldIdx >= 0 && fieldValues[sourceFieldIdx]
          ? ankiHtmlToMarkdown(fieldValues[sourceFieldIdx])
          : '';

      const vadeIo =
        parseVadeOcclusionFromHtml(frontRaw) ?? parseVadeOcclusionFromHtml(backRaw);
      const allSrcs = [...extractImageSrcs(frontRaw), ...extractImageSrcs(backRaw)];

      let primaryImageAsset: AnkiExtractedMediaAsset | undefined;
      let fallbackSvgMasks: ImageOcclusionMask[] = [];

      for (const src of allSrcs) {
        const asset = mediaByFileName.get(src);
        if (!asset) continue;
        if (asset.mimeType === 'image/svg+xml' || src.toLowerCase().endsWith('.svg')) {
          if (fallbackSvgMasks.length === 0) {
            fallbackSvgMasks = parseSvgOcclusionRects(asset.bytes);
          }
          continue;
        }
        if (!primaryImageAsset) {
          primaryImageAsset = asset;
        }
      }

      let front = ankiHtmlToMarkdown(frontRaw);
      let back = ankiHtmlToMarkdown(backRaw);

      if (!front && primaryImageAsset) {
        front = 'Identify the occluded region on the clinical diagram.';
      }
      if (!front && !back) continue;
      if (!back) {
        back = isClozeModel ? stripClozeSyntax(front) : 'See highlighted diagram / context.';
      }

      const genericDiagramCard =
        front === 'Identify the occluded region on the clinical diagram.' &&
        back === 'See highlighted diagram / context.';
      const specificKey = normalizeDedupKey(front, back);
      const mediaKey = primaryImageAsset
        ? normalizeDedupKey(front, back, primaryImageAsset.fileName)
        : specificKey;
      const dedupKey = genericDiagramCard ? mediaKey : specificKey;
      if (existingKeys.has(dedupKey)) {
        skippedDuplicateCount += 1;
        continue;
      }
      existingKeys.add(dedupKey);

      const cleanTopicTag = rawTags
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t && !t.startsWith('vade_'))[0];

      const sourceParts = sourceMetaText
        ? sourceMetaText.split(/\s*·\s*/).map((s) => s.trim()).filter(Boolean)
        : [];
      const pagePartMatch = sourceParts[sourceParts.length - 1]?.match(/^p\.\s*(\d+)$/i);
      const parsedPageNumber = pagePartMatch ? Math.max(1, parseInt(pagePartMatch[1], 10)) : 1;
      const parsedTopic =
        (sourceParts.length >= 2 ? sourceParts[1] : '') || cleanTopicTag || modelName;
      const parsedBookTitle =
        (sourceParts.length >= 1 && sourceParts[0] !== 'Study Note' ? sourceParts[0] : '') ||
        deckName;

      const masks = vadeIo?.masks ?? (fallbackSvgMasks.length > 0 ? fallbackSvgMasks : undefined);
      importedCards.push({
        bookId: 'manual',
        bookTitle: parsedBookTitle,
        topicId: 'anki_import',
        topicTitle: parsedTopic,
        pageNumber: parsedPageNumber,
        front,
        back,
        ...(primaryImageAsset ? { imageAsset: primaryImageAsset } : {}),
        ...(masks && masks.length > 0 ? { occlusionMasks: masks } : {}),
        ...(vadeIo?.activeMaskId ? { activeOcclusionMaskId: vadeIo.activeMaskId } : {}),
      });
    }

    return {
      deckName: fallbackDeckName,
      importedCards,
      skippedDuplicateCount,
      mediaCount: mediaByFileName.size,
      noteCount: rows.length,
    };
  } finally {
    db.close();
  }
}
