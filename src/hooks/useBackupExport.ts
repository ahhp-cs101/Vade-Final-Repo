import React, { useState } from 'react';
import type {
  PdfAnnotation,
  ReadingSessionLog,
  StudyCard,
  StudyNote,
  StudyNoteFolder,
  StudyNotebook,
  StudyNoteMediaMeta,
  TextbookMeta,
} from '../types/vade';
import {
  formatBackupTimestampSlug,
  validateVadeBackup,
  streamSerializeVadeBackupToGzipSink,
  streamSerializeVadeBackupToSink,
} from '../lib/backupRestore';
import { readPortableStudy } from '../lib/portableStudy';
import { verifiedExport } from '../lib/verifiedExport';
import { saveBinaryFileWithAndroidSafFallback } from '../lib/nativeSafBridge';
import { triggerWebBinaryDownload } from '../lib/searchIndexBackup';
import { formatFileSize } from '../lib/topicEngine';
import {
  getAllCardImageBlobs,
  getAllNoteMediaBlobs,
  getIndexedPagesForBook,
} from '../lib/vadeStorage';
import { blobToDataUrl } from '../lib/cardImageCodec';
import { loadSpeechPreferences } from '../lib/speechPreferences';
import { getAllDurableOcrCorrections } from '../lib/ocrCorrections';
import { buildVadeBackupPayload } from '../lib/backupRestore';
import {
  isNativeAndroid,
  isUserCancelledSafError,
  openNativeChunkedWriteSession,
} from '../lib/nativeSafBridge';

export const LAST_BACKUP_KEY = 'vade_last_backup_at';

interface BackupExportOptions {
  setBusy: React.Dispatch<React.SetStateAction<boolean>>;
  setErrorMsg: React.Dispatch<React.SetStateAction<string | null>>;
  setSuccessMsg: React.Dispatch<React.SetStateAction<string | null>>;
  setExportProgressLabel: React.Dispatch<React.SetStateAction<string | null>>;
  books: TextbookMeta[];
  annotations: PdfAnnotation[];
  cards: StudyCard[];
  logs: ReadingSessionLog[];
  studyNotebooks: StudyNotebook[];
  studyNoteFolders: StudyNoteFolder[];
  studyNotes: StudyNote[];
  notesLoaded?: boolean;
  ensureNotesLoaded?: () => Promise<StudyNote[]>;
  noteMediaMeta: StudyNoteMediaMeta[];
  setLastBackupAt: React.Dispatch<React.SetStateAction<number | null>>;
}

export function useBackupExport({
  setBusy,
  setErrorMsg,
  setSuccessMsg,
  setExportProgressLabel,
  books,
  annotations,
  cards,
  logs,
  studyNotebooks,
  studyNoteFolders,
  studyNotes,
  notesLoaded = true,
  ensureNotesLoaded,
  noteMediaMeta,
  setLastBackupAt,
}: BackupExportOptions) {
  const [includeSearchIndex, setIncludeSearchIndex] = useState(false);
  const [protectedExport, setProtectedExport] = useState(false);
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');

  const [verifyExport, setVerifyExport] = useState(false);

  const handleExportBackup = async () => {
    setBusy(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    setExportProgressLabel(
      includeSearchIndex ? 'Compressing combined backup…' : 'Preparing backup…',
    );
    try {
      const now = Date.now();
      const timestampSlug = formatBackupTimestampSlug(now);
      const imageBlobMap = await getAllCardImageBlobs();
      const hasCardImages = Object.keys(imageBlobMap).length > 0;
      const noteMediaBlobMap = await getAllNoteMediaBlobs();
      const hasNoteMedia = Object.keys(noteMediaBlobMap).length > 0;

      const streamOptions: Parameters<typeof streamSerializeVadeBackupToSink>[2] = {
        nowMs: now,
        ...(hasCardImages
          ? {
              streamCardImages: {
                blobs: imageBlobMap,
                encodeBlob: blobToDataUrl,
                onImageProgress: (done: number, total: number) =>
                  setExportProgressLabel(`Encoding diagrams (${done}/${total})…`),
              },
            }
          : {}),
        ...(hasNoteMedia
          ? {
              streamNoteMedia: {
                blobs: noteMediaBlobMap,
                encodeBlob: blobToDataUrl,
                onMediaProgress: (done: number, total: number) =>
                  setExportProgressLabel(`Encoding note media (${done}/${total})…`),
              },
            }
          : {}),
        ...(includeSearchIndex
          ? {
              loadBookPages: getIndexedPagesForBook,
              onIndexProgress: (booksDone: number, totalBooks: number) =>
                setExportProgressLabel(`Compressing search text (${booksDone}/${totalBooks})…`),
            }
          : {}),
      };

      let exportNotes = studyNotes;
      if (!notesLoaded) {
        if (!ensureNotesLoaded) {
          throw new Error('Study notes are still loading. Wait before exporting a backup.');
        }
        setExportProgressLabel('Loading study notes…');
        exportNotes = await ensureNotesLoaded();
      }
      const speechCustomRules = loadSpeechPreferences().customPronunciations;
      const ocrCorrections = await getAllDurableOcrCorrections();
      const snapshotCore = {
        studyPreferences: readPortableStudy(),
        books,
        annotations,
        cards,
        logs,
        studyNotebooks,
        studyNoteFolders,
        studyNotes: exportNotes,
        noteMediaMeta,
        speechCustomRules,
        ocrCorrections,
      };
      validateVadeBackup(buildVadeBackupPayload(snapshotCore, now));
      const missingImages = cards.filter(
        (c) => c.imageBlobId && !c.imageDataUrl && !imageBlobMap[c.imageBlobId],
      );
      const missingMedia = noteMediaMeta.filter((m) => !noteMediaBlobMap[m.id]);
      const missingCount = missingImages.length + missingMedia.length;
      let savedLabel = `vade-backup-${timestampSlug}.json`;
      let stats: { bytesWritten: number; exportedIndexPages: number; exportedIndexBooks: number };

      if (protectedExport || verifyExport) {
        if (protectedExport && (password.length < 12 || password !== repeat))
          throw Error('Use at least 12 characters and matching passwords.');
        const { info, output } = await verifiedExport(
          snapshotCore,
          { ...streamOptions, preferGzip: includeSearchIndex || protectedExport },
          protectedExport ? password : undefined,
          () => setExportProgressLabel('Verifying generated archive…'),
        );
        const saved = await saveBinaryFileWithAndroidSafFallback(
          `vade-backup-${timestampSlug}${protectedExport ? '.vade-sec' : info.extension}`,
          output,
          protectedExport ? 'application/octet-stream' : info.mimeType.split(';')[0],
        );
        if (saved.cancelled) return;
        stats = { ...info, bytesWritten: output.length };
        savedLabel = saved.fileName;
        setPassword('');
        setRepeat('');
      } else if (includeSearchIndex) {
        if (isNativeAndroid()) {
          const session = await openNativeChunkedWriteSession();
          try {
            const gzStats = await streamSerializeVadeBackupToGzipSink(
              snapshotCore,
              async (chunk) => {
                await session.write(chunk);
              },
              { ...streamOptions, preferGzip: true },
            );
            stats = gzStats;
            const fileName = `vade-backup-${timestampSlug}${gzStats.extension}`;
            const cleanMime = gzStats.mimeType.split(';')[0].trim() || 'application/gzip';
            const saved = await session.commitAsDocument(fileName, cleanMime);
            savedLabel = saved.fileName || fileName;
          } catch (err) {
            await session.abort();
            throw err;
          }
        } else {
          const chunks: Uint8Array[] = [];
          const gzStats = await streamSerializeVadeBackupToGzipSink(
            snapshotCore,
            (chunk) => {
              chunks.push(chunk.slice());
            },
            { ...streamOptions, preferGzip: true },
          );
          stats = gzStats;
          const fileName = `vade-backup-${timestampSlug}${gzStats.extension}`;
          savedLabel = fileName;
          triggerWebBinaryDownload(fileName, chunks, gzStats.mimeType);
        }
      } else {
        const fileName = `vade-backup-${timestampSlug}.json`;
        savedLabel = fileName;
        if (isNativeAndroid()) {
          const session = await openNativeChunkedWriteSession();
          try {
            stats = await streamSerializeVadeBackupToSink(
              snapshotCore,
              async (chunk) => {
                await session.write(chunk);
              },
              streamOptions,
            );
            const saved = await session.commitAsDocument(fileName, 'application/json');
            savedLabel = saved.fileName || fileName;
          } catch (err) {
            await session.abort();
            throw err;
          }
        } else {
          const parts: BlobPart[] = [];
          stats = await streamSerializeVadeBackupToSink(
            snapshotCore,
            (chunk) => {
              const copy = new Uint8Array(chunk.byteLength);
              copy.set(chunk);
              parts.push(copy.buffer);
            },
            streamOptions,
          );
          const blob = new Blob(parts, { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          a.rel = 'noopener';
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.setTimeout(() => URL.revokeObjectURL(url), 15_000);
        }
      }

      const verification = missingCount
        ? `Warning: ${missingCount} referenced attachments missing.`
        : 'Records and attachment references checked.';
      const actionVerb = `${protectedExport || verifyExport ? 'Generated archive verified. ' : ''}${verification} ${isNativeAndroid() ? 'Saved backup to' : 'Download requested for'}`;
      const ocrNote =
        ocrCorrections.length > 0
          ? ` Includes ${ocrCorrections.length} OCR fix${ocrCorrections.length === 1 ? '' : 'es'}.`
          : '';
      if (includeSearchIndex) {
        if (stats.exportedIndexPages > 0) {
          setSuccessMsg(
            `${actionVerb} ${savedLabel} (${formatFileSize(stats.bytesWritten)} · ${stats.exportedIndexPages.toLocaleString()} indexed pp. across ${stats.exportedIndexBooks} textbook${stats.exportedIndexBooks === 1 ? '' : 's'}).${ocrNote}`,
          );
        } else {
          setSuccessMsg(
            `${actionVerb} ${savedLabel} (${formatFileSize(stats.bytesWritten)}). No offline search index pages existed yet, so only workspace data was bundled.${ocrNote}`,
          );
        }
      } else {
        setSuccessMsg(`${actionVerb} ${savedLabel}.${ocrNote}`);
      }

      setLastBackupAt(now);
      try {
        localStorage.setItem(LAST_BACKUP_KEY, String(now));
        const rawHistory = JSON.parse(localStorage.getItem('vade_export_history') ?? '[]');
        const history = Array.isArray(rawHistory) ? rawHistory : [];
        localStorage.setItem(
          'vade_export_history',
          JSON.stringify(
            [
              {
                at: now,
                bytes: stats.bytesWritten,
                verified: verifyExport || protectedExport,
                protectedExport,
                missingCount,
              },
              ...history,
            ].slice(0, 20),
          ),
        );
      } catch {
        // Ignore private browsing quota errors
      }
    } catch (err) {
      if (!isUserCancelledSafError(err)) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to export backup.');
      }
    } finally {
      setBusy(false);
      setExportProgressLabel(null);
    }
  };

  return {
    setPassword,
    setRepeat,
    protectedExport,
    verifyExport,
    setVerifyExport,
    setProtectedExport,
    password,
    repeat,
    includeSearchIndex,
    setIncludeSearchIndex,
    handleExportBackup,
  };
}
