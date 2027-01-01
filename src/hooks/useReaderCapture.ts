import { useCallback, useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import type { ImageOcclusionMask, StudyNote, StudyNoteMediaMeta, TextbookMeta, TopicSection } from '../types/vade';
import type { SendToStudyNotePayload } from '../components/SendToStudyNoteModal';
import type {
  ReaderCardComposerModalProps, ReaderSnipDestinationModalProps, ReaderSnipDraft as SnipDraft,
} from '../components/reader/ReaderOverlays';
import { buildOcclusionStudyCards, type NewStudyCardDraft, type OcclusionCardMode } from '../lib/imageOcclusion';
import { imageUrlToWebpDraft } from '../lib/cardImageCodec';
import { saveCardImageBlob } from '../lib/vadeStorage';
import { findTopicForPage } from '../lib/topicEngine';
import { createVaultEntityId } from '../lib/studyNotesVault';
import { loadOrGetNoteMediaUrl } from '../lib/noteMediaCache';
import { renderPdfPageRegionDataUrl } from '../lib/pdfReaderEngine';
import type { ReflowPdfRect } from '../lib/pdfReflowEngine';
import { appendFigureToNote, selectCaptureNote } from '../lib/readerCapture';

interface ReflowCrop {
  imageUrl: string;
  pageNumber: number;
  caption?: string;
  kind: 'figure' | 'table';
  pdfRect?: ReflowPdfRect;
}

export interface CaptureActions {
  loadNotes?: () => Promise<StudyNote[]>;
  onAddCard: (card: NewStudyCardDraft) => void;
  onAddCards: (cards: NewStudyCardDraft[]) => void;
  onSendToStudyNote?: (payload: SendToStudyNotePayload) => void;
  onSaveNoteMediaAsset?: (
    blob: Blob,
    options: { fileName: string; mimeType?: string; vaultPath?: string }
  ) => Promise<StudyNoteMediaMeta>;
  onSaveStudyNoteImmediate?: (note: StudyNote) => void;
  onOpenOrCreateDailyStudyNote?: () => StudyNote;
  onOpenStudyNote?: (noteId: string) => void;
}

interface CaptureOptions extends CaptureActions {
  book: TextbookMeta;
  pdfDoc: PDFDocumentProxy | null;
  activeTopicId?: string;
  currentTopic?: TopicSection;
  pageNumber: number;
  activeDrawerNoteId: string | null;
  studyNotes: StudyNote[];
  onEditNote: (id: string) => void;
  onFinishSnip: () => void;
  flashNotice: (message: string, options?: { actionLabel?: string; onAction?: () => void }) => void;
}

/** Owns one reader's capture session, including preview URLs transferred between dialogs. */
export function useReaderCapture({
  loadNotes,
  book, pdfDoc, activeTopicId, currentTopic, pageNumber, activeDrawerNoteId, studyNotes,
  onAddCard, onAddCards, onSendToStudyNote, onSaveNoteMediaAsset, onSaveStudyNoteImmediate,
  onOpenOrCreateDailyStudyNote, onOpenStudyNote, onEditNote, onFinishSnip, flashNotice,
}: CaptureOptions) {
  const [showCardModal, setShowCardModal] = useState(false);
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');
  const [snipDraft, setSnipDraft] = useState<SnipDraft | null>(null);
  const [snipTargetPage, setSnipTargetPage] = useState<number | null>(null);
  const [snipDestination, setSnipDestination] = useState<{
    draft: SnipDraft;
    pageNumber: number;
    caption?: string;
    noteText: string;
  } | null>(null);
  const [snipDestSaving, setSnipDestSaving] = useState(false);
  const [occlusionMasks, setOcclusionMasks] = useState<ImageOcclusionMask[]>([]);
  const [occlusionCardMode, setOcclusionCardMode] = useState<OcclusionCardMode>('all_in_one');
  const [cardSaving, setCardSaving] = useState(false);
  const [cardError, setCardError] = useState('');

  // A dialog handoff moves the same URL between states in one commit. Release
  // only previews that neither dialog owns, never inside React state updaters.
  const previews = useRef(new Set<string>());
  const editorUrl = snipDraft?.previewUrl;
  const destinationUrl = snipDestination?.draft.previewUrl;
  useEffect(() => {
    const next = new Set<string>();
    if (editorUrl) next.add(editorUrl);
    if (destinationUrl) next.add(destinationUrl);
    for (const url of previews.current) {
      if (!next.has(url)) URL.revokeObjectURL(url);
    }
    previews.current = next;
  }, [editorUrl, destinationUrl]);
  useEffect(() => () => {
    for (const url of previews.current) URL.revokeObjectURL(url);
    previews.current.clear();
  }, []);

  const clearSnipDraft = useCallback(() => {
    setSnipDraft(null);
    setSnipTargetPage(null);
    setOcclusionMasks([]);
    setOcclusionCardMode('all_in_one');
  }, []);

  const openNewCard = useCallback((front = '', back = '') => {
    setCardFront(front);
    setCardBack(back);
    clearSnipDraft();
    setCardError('');
    setShowCardModal(true);
  }, [clearSnipDraft]);

  const openCardModalFromHighlight = useCallback(
    (highlightedText: string, pageNum: number) => {
      const cleaned = highlightedText.trim();
      const cueLabel = currentTopic?.title ?? book.title;
      openNewCard(cleaned ? `Key takeaway from ${cueLabel} (p. ${pageNum}):` : '', cleaned);
    },
    [currentTopic?.title, book.title, openNewCard]
  );

  const openSnipDraftInOcclusionEditor = useCallback(
    (draft: SnipDraft, targetPage: number, caption?: string, noteText?: string) => {
      const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId);
      clearSnipDraft();
      setSnipDraft(draft);
      setSnipTargetPage(targetPage);
      setCardFront(
        caption?.trim()
          ? `${caption.trim()} — identify key structures/steps (p. ${targetPage})`
          : targetTopic
          ? `Recall the key labels/steps in ${targetTopic.title} (p. ${targetPage})`
          : `Clinical figure from ${book.title} (p. ${targetPage})`
      );
      setCardBack(noteText?.trim() ?? '');
      setCardError('');
      setShowCardModal(true);
    },
    [activeTopicId, book.title, book.topics, clearSnipDraft]
  );

  const handleSnipCommitted = useCallback(
    (draft: SnipDraft, targetPage: number, caption?: string) => {
      setSnipDestination({
        draft,
        pageNumber: targetPage,
        caption,
        noteText: caption?.trim() ?? '',
      });
      onFinishSnip();
    },
    [onFinishSnip]
  );

  const saveSnipDraftToMediaAsset = useCallback(
    async (draft: SnipDraft, targetPage: number, caption?: string) => {
      if (!onSaveNoteMediaAsset) {
        throw new Error('Note media storage is unavailable.');
      }
      const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId);
      const rawStem = (caption?.trim() || targetTopic?.title || book.title || 'pdf-snip')
        .replace(/[^a-zA-Z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 36);
      const ext =
        draft.mimeType === 'image/png'
          ? 'png'
          : draft.mimeType === 'image/jpeg'
          ? 'jpg'
          : 'webp';
      const fileName = `${rawStem || 'pdf-snip'}-p${targetPage}.${ext}`;
      return onSaveNoteMediaAsset(draft.blob, {
        fileName,
        mimeType: draft.mimeType || 'image/webp',
      });
    },
    [activeTopicId, book.title, book.topics, onSaveNoteMediaAsset]
  );

  const insertSnipDraftIntoFloatingStudyNote = useCallback(
    async (params: {
      draft: SnipDraft;
      targetPage: number;
      caption?: string;
      noteText?: string;
    }): Promise<boolean> => {
      if (!onSaveNoteMediaAsset) return false;
      const { draft, targetPage, caption, noteText } = params;
      const targetTopic = findTopicForPage(book.topics, targetPage, activeTopicId);
      const notes = loadNotes ? await loadNotes() : studyNotes;
      const savedMeta = await saveSnipDraftToMediaAsset(draft, targetPage, caption);
      const cleanNote = noteText?.replace(/\r\n?/g, '\n').trim() ?? '';
      const cleanCaption =
        caption?.trim() ||
        (cleanNote ? cleanNote.split('\n')[0].slice(0, 60) : `${book.title} (p. ${targetPage})`);

      if (onSaveStudyNoteImmediate && onOpenOrCreateDailyStudyNote) {
        const targetNote = selectCaptureNote(notes, activeDrawerNoteId, book.id)
          ?? onOpenOrCreateDailyStudyNote();
        const citationRecord = {
          id: createVaultEntityId('cit'),
          bookId: book.id,
          bookTitle: book.title,
          pageNumber: targetPage,
          topicId: targetTopic?.id,
          topicTitle: targetTopic?.title,
        };
        const updatedNote = appendFigureToNote(
          targetNote, savedMeta, citationRecord, cleanCaption, cleanNote, Date.now()
        );
        onSaveStudyNoteImmediate(updatedNote);
        onEditNote(updatedNote.id);
        flashNotice(`Added figure from p. ${targetPage} to "${updatedNote.title}"`, {
          actionLabel: onOpenStudyNote ? 'Open Tab' : undefined,
          onAction: onOpenStudyNote ? () => onOpenStudyNote(updatedNote.id) : undefined,
        });
        return true;
      }

      if (onSendToStudyNote) {
        const previewUrl = await loadOrGetNoteMediaUrl(savedMeta.id);
        onSendToStudyNote({
          bookId: book.id,
          bookTitle: book.title,
          pageNumber: targetPage,
          topicId: targetTopic?.id,
          topicTitle: targetTopic?.title,
          existingNoteText: cleanNote || undefined,
          mediaEmbed: {
            mediaId: savedMeta.id,
            fileName: savedMeta.fileName,
            kind: savedMeta.kind,
            caption: cleanCaption,
            previewUrl,
          },
        });
        return true;
      }

      return false;
    },
    [
      activeDrawerNoteId,
      activeTopicId,
      book.id,
      book.title,
      book.topics,
      flashNotice,
      onEditNote,
      onOpenOrCreateDailyStudyNote,
      onOpenStudyNote,
      onSaveNoteMediaAsset,
      onSaveStudyNoteImmediate,
      onSendToStudyNote,
      saveSnipDraftToMediaAsset,
      loadNotes,
      studyNotes,
    ]
  );

  const resolveCropToSnipDraft = useCallback(
    async (crop: ReflowCrop): Promise<SnipDraft> => {
      if (crop.pdfRect && pdfDoc) {
        try {
          const rendered = await renderPdfPageRegionDataUrl(pdfDoc, crop.pageNumber, {
            pdfRect: crop.pdfRect,
            desiredScale: 2.5,
          });
          return await imageUrlToWebpDraft(rendered.dataUrl, 0.85);
        } catch {
          // Fall back cleanly to the already-rendered preview URL
        }
      }
      return imageUrlToWebpDraft(crop.imageUrl, 0.85);
    },
    [pdfDoc]
  );

  const handleSendReflowCropToStudyNote = useCallback(
    (crop: ReflowCrop) => {
      void (async () => {
        // Direct reflow insertion bypasses both dialogs.
        let draft: SnipDraft | undefined;
        try {
          draft = await resolveCropToSnipDraft(crop);
          const inserted = await insertSnipDraftIntoFloatingStudyNote({
            draft,
            targetPage: crop.pageNumber,
            caption: crop.caption,
          });
          if (!inserted) {
            flashNotice('Study Note storage is unavailable for image crops.');
          }
        } catch {
          flashNotice('Could not capture figure crop. Please try again.');
        } finally {
          if (draft?.previewUrl) URL.revokeObjectURL(draft.previewUrl);
        }
      })();
    },
    [flashNotice, insertSnipDraftIntoFloatingStudyNote, resolveCropToSnipDraft]
  );

  const handleCreateOcclusionFromReflowCrop = useCallback(
    (crop: ReflowCrop) => {
      void (async () => {
        try {
          const draft = await resolveCropToSnipDraft(crop);
          openSnipDraftInOcclusionEditor(draft, crop.pageNumber, crop.caption);
        } catch {
          flashNotice('Could not open figure in Image Occlusion editor.');
        }
      })();
    },
    [flashNotice, openSnipDraftInOcclusionEditor, resolveCropToSnipDraft]
  );

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasMasks = Boolean(snipDraft && occlusionMasks.length > 0);
    if (cardFront.trim().length < 4 || (!hasMasks && cardBack.trim().length < 4)) {
      setCardError(
        hasMasks
          ? 'Please add a short clinical prompt (at least 4 characters).'
          : 'Please add both a clinical prompt and answer (at least 4 characters each).'
      );
      return;
    }

    const effectivePage = snipDraft && snipTargetPage !== null ? snipTargetPage : pageNumber;
    const effectiveTopic = findTopicForPage(book.topics, effectivePage, activeTopicId);

    setCardSaving(true);
    try {
      let imageBlobId: string | undefined;
      if (snipDraft) {
        imageBlobId = `cimg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        await saveCardImageBlob(imageBlobId, snipDraft.blob);
      }

      const drafts = buildOcclusionStudyCards({
        baseDraft: {
          bookId: book.id,
          bookTitle: book.title,
          topicId: effectiveTopic?.id ?? `${book.id}_p${effectivePage}`,
          topicTitle: effectiveTopic?.title ?? `Page ${effectivePage}`,
          pageNumber: effectivePage,
          front: cardFront.trim(),
          back: cardBack.trim(),
          imageBlobId,
        },
        masks: snipDraft ? occlusionMasks : [],
        mode: occlusionCardMode,
      });

      if (drafts.length > 1) {
        onAddCards(drafts);
      } else if (drafts.length === 1) {
        onAddCard(drafts[0]);
      }

      setShowCardModal(false);
      setCardFront('');
      setCardBack('');
      clearSnipDraft();
      flashNotice(
        drafts.length > 1
          ? `Saved ${drafts.length} image-occlusion flashcards (WebP)`
          : hasMasks
          ? 'Image occlusion card saved to your recall deck (WebP)'
          : 'Clinical pearl saved to your spaced-review deck'
      );
    } catch {
      setCardError('Could not save diagram image locally. Please try again.');
    } finally {
      setCardSaving(false);
    }
  };

  const handleSaveSnipToNote = async () => {
    const draft = snipDraft;
    if (!draft || !onSaveNoteMediaAsset) return;
    const effectivePage = snipTargetPage ?? pageNumber;
    setCardSaving(true);
    try {
      const inserted = await insertSnipDraftIntoFloatingStudyNote({
        draft,
        targetPage: effectivePage,
        noteText: cardBack.trim() || undefined,
      });
      if (inserted) {
        setShowCardModal(false);
        setCardFront('');
        setCardBack('');
        clearSnipDraft();
      } else {
        setCardError('Could not save snipped image to Study Notes. Please try again.');
      }
    } catch {
      setCardError('Could not save snipped image to Study Notes. Please try again.');
    } finally {
      setCardSaving(false);
    }
  };


  const sendToNote = async () => {
    if (!snipDestination) return;
    setSnipDestSaving(true);
    try {
      const inserted = await insertSnipDraftIntoFloatingStudyNote({
        draft: snipDestination.draft,
        targetPage: snipDestination.pageNumber,
        caption: snipDestination.caption,
        noteText: snipDestination.noteText,
      });
      if (inserted) {
        setSnipDestination(null);
      } else {
        flashNotice('Study Note storage is unavailable.');
      }
    } catch {
      flashNotice('Could not insert figure crop into Study Notes.');
    } finally {
      setSnipDestSaving(false);
    }
  };

  const chooseDifferentNote = async () => {
    if (!snipDestination || !onSendToStudyNote) return;
    setSnipDestSaving(true);
    try {
      const targetPage = snipDestination.pageNumber;
      const savedMeta = await saveSnipDraftToMediaAsset(
        snipDestination.draft,
        targetPage,
        snipDestination.caption
      );
      const previewUrl = await loadOrGetNoteMediaUrl(savedMeta.id);
      const targetTopic = findTopicForPage(
        book.topics,
        targetPage,
        activeTopicId
      );
      const noteText = snipDestination.noteText.trim() || undefined;
      setSnipDestination(null);
      onSendToStudyNote({
        bookId: book.id,
        bookTitle: book.title,
        pageNumber: targetPage,
        topicId: targetTopic?.id,
        topicTitle: targetTopic?.title,
        existingNoteText: noteText,
        mediaEmbed: {
          mediaId: savedMeta.id,
          fileName: savedMeta.fileName,
          kind: savedMeta.kind,
          caption: snipDestination.caption ?? `${book.title} (p. ${targetPage})`,
          previewUrl,
        },
      });
    } catch {
      flashNotice('Could not save snipped image to Study Notes.');
    } finally {
      setSnipDestSaving(false);
    }
  };

  const destination: ReaderSnipDestinationModalProps = {
    open: Boolean(snipDestination),
    bookTitle: book.title,
    topicTitle: snipDestination
      ? findTopicForPage(book.topics, snipDestination.pageNumber, activeTopicId)?.title
      : undefined,
    pageNumber: snipDestination?.pageNumber ?? pageNumber,
    snipDraft: snipDestination?.draft ?? null,
    noteText: snipDestination?.noteText ?? '',
    saving: snipDestSaving,
    onChangeNoteText: noteText => setSnipDestination(prev => prev ? { ...prev, noteText } : null),
    onSendToStudyNote: sendToNote,
    onChooseDifferentNote: onSendToStudyNote && onSaveNoteMediaAsset ? chooseDifferentNote : undefined,
    onOpenOcclusionEditor: () => {
      if (!snipDestination) return;
      const { draft, pageNumber: destPage, caption, noteText } = snipDestination;
      setSnipDestination(null);
      openSnipDraftInOcclusionEditor(draft, destPage, caption, noteText);
    },
    onClose: () => setSnipDestination(null),
  };

  const composer: ReaderCardComposerModalProps = {
    open: showCardModal,
    bookTitle: book.title,
    currentTopicTitle: (snipDraft && snipTargetPage !== null
      ? findTopicForPage(book.topics, snipTargetPage, activeTopicId)?.title
      : undefined) ?? currentTopic?.title,
    pageNumber: snipDraft && snipTargetPage !== null ? snipTargetPage : pageNumber,
    snipDraft, occlusionMasks, occlusionCardMode, cardFront, cardBack, cardError, cardSaving,
    onChangeOcclusionMasks: setOcclusionMasks,
    onChangeOcclusionCardMode: setOcclusionCardMode,
    onChangeCardFront: setCardFront,
    onChangeCardBack: setCardBack,
    onClearCardError: () => setCardError(''),
    onSaveSnipToNote: onSaveNoteMediaAsset &&
      (onSendToStudyNote || (onSaveStudyNoteImmediate && onOpenOrCreateDailyStudyNote))
      ? handleSaveSnipToNote : undefined,
    onClose: () => {
      setShowCardModal(false);
      clearSnipDraft();
    },
    onSubmit: handleSaveCard,
  };

  return {
    destination, composer, openNewCard, openCardModalFromHighlight, handleSnipCommitted,
    handleSendReflowCropToStudyNote, handleCreateOcclusionFromReflowCrop,
  };
}
