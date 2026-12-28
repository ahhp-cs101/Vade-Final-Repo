import { useCallback, useEffect, useRef, useState } from 'react';
import type { PdfAnnotation } from '../types/vade';
import {
  EMPTY_ANNOTATION_HISTORY,
  describeAnnotationHistoryStep,
  popRedoAnnotationAction,
  popUndoAnnotationAction,
  pushAnnotationAction,
  type AnnotationHistoryAction,
  type AnnotationHistoryState,
} from '../lib/annotationHistory';

export interface UseReaderAnnotationHistoryOptions {
  bookKey: string;
  annotations: PdfAnnotation[];
  onAddAnnotation: (ann: PdfAnnotation) => void;
  onUpdateAnnotation: (ann: PdfAnnotation) => void;
  onDeleteAnnotation: (id: string) => void;
  setActiveAnnotNoteId: React.Dispatch<React.SetStateAction<string | null>>;
  setReflowSelectedAnnot: React.Dispatch<React.SetStateAction<PdfAnnotation | null>>;
  flashNotice: (message: string, opts?: { canUndo?: boolean; actionLabel?: string; onAction?: () => void }) => void;
}

/**
 * Manages the PDF reader's undo/redo annotation stack, keeping mutation
 * replay, selection cleanup, and toast feedback encapsulated outside PdfReaderView.
 */
export function useReaderAnnotationHistory({
  bookKey, annotations,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  setActiveAnnotNoteId,
  setReflowSelectedAnnot,
  flashNotice,
}: UseReaderAnnotationHistoryOptions) {
  const key = `vade_annotation_history_v1:${bookKey}`;
  const signature = () => JSON.stringify(annotations.map((a) => JSON.stringify([a.id,a.updatedAt ?? a.createdAt,a.syncedToPdf])).sort());
  const [annotHistory, setAnnotHistory] = useState<AnnotationHistoryState>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null');
      if (saved && saved.signature === signature() && Array.isArray(saved.history.undo) && Array.isArray(saved.history.redo)) return saved.history;
    } catch { /* No usable history. */ }
    return EMPTY_ANNOTATION_HISTORY;
  });
  useEffect(() => {
    try {
      const history = { undo: annotHistory.undo.slice(-25), redo: annotHistory.redo.slice(-25) };
      const raw = JSON.stringify({ signature: signature(), history });
      if (raw.length <= 120_000 && (history.undo.length || history.redo.length)) localStorage.setItem(key,raw);
      else localStorage.removeItem(key);
    } catch { /* Retain session undo when storage is limited. */ }
  }, [key,annotHistory,annotations]);
  const annotHistoryRef = useRef<AnnotationHistoryState>(annotHistory);
  annotHistoryRef.current = annotHistory;

  const pushHistoryAction = useCallback((action: AnnotationHistoryAction) => {
    setAnnotHistory((prev) => {
      const next = pushAnnotationAction(prev, action);
      annotHistoryRef.current = next;
      return next;
    });
  }, []);

  const resetAnnotationHistory = useCallback(() => {
    annotHistoryRef.current = EMPTY_ANNOTATION_HISTORY;
    setAnnotHistory(EMPTY_ANNOTATION_HISTORY);
  }, []);

  const applyAnnotationHistoryMutation = useCallback(
    (action: AnnotationHistoryAction, direction: 'undo' | 'redo') => {
      if (action.type === 'add') {
        if (direction === 'undo') {
          onDeleteAnnotation(action.ann.id);
          setActiveAnnotNoteId((prev) => (prev === action.ann.id ? null : prev));
          setReflowSelectedAnnot((prev) => (prev?.id === action.ann.id ? null : prev));
        } else {
          onAddAnnotation({ ...action.ann, updatedAt: Date.now() });
        }
      } else if (action.type === 'add-batch') {
        const ids = new Set(action.anns.map((a) => a.id));
        if (direction === 'undo') {
          for (const ann of action.anns) {
            onDeleteAnnotation(ann.id);
          }
          setActiveAnnotNoteId((prev) => (prev && ids.has(prev) ? null : prev));
          setReflowSelectedAnnot((prev) => (prev && ids.has(prev.id) ? null : prev));
        } else {
          for (const ann of action.anns) {
            onAddAnnotation({ ...ann, updatedAt: Date.now() });
          }
        }
      } else if (action.type === 'delete') {
        if (direction === 'undo') {
          onAddAnnotation({ ...action.ann, updatedAt: Date.now() });
        } else {
          onDeleteAnnotation(action.ann.id);
          setActiveAnnotNoteId((prev) => (prev === action.ann.id ? null : prev));
          setReflowSelectedAnnot((prev) => (prev?.id === action.ann.id ? null : prev));
        }
      } else {
        const targetAnn = { ...(direction === 'undo' ? action.before : action.after), updatedAt: Date.now(), syncedToPdf:false };
        onUpdateAnnotation(targetAnn);
        setReflowSelectedAnnot((prev) => (prev?.id === targetAnn.id ? targetAnn : prev));
      }
      flashNotice(describeAnnotationHistoryStep(action, direction));
    },
    [
      onAddAnnotation,
      onDeleteAnnotation,
      onUpdateAnnotation,
      setActiveAnnotNoteId,
      setReflowSelectedAnnot,
      flashNotice,
    ]
  );

  const handleUndoAnnotation = useCallback(() => {
    const { action, next } = popUndoAnnotationAction(annotHistoryRef.current);
    if (!action) return;
    annotHistoryRef.current = next;
    setAnnotHistory(next);
    applyAnnotationHistoryMutation(action, 'undo');
  }, [applyAnnotationHistoryMutation]);

  const handleRedoAnnotation = useCallback(() => {
    const { action, next } = popRedoAnnotationAction(annotHistoryRef.current);
    if (!action) return;
    annotHistoryRef.current = next;
    setAnnotHistory(next);
    applyAnnotationHistoryMutation(action, 'redo');
  }, [applyAnnotationHistoryMutation]);

  const undoAnnotRef = useRef(handleUndoAnnotation);
  undoAnnotRef.current = handleUndoAnnotation;
  const redoAnnotRef = useRef(handleRedoAnnotation);
  redoAnnotRef.current = handleRedoAnnotation;

  return {
    annotHistory,
    setAnnotHistory,
    annotHistoryRef,
    canUndoAnnot: annotHistory.undo.length > 0,
    canRedoAnnot: annotHistory.redo.length > 0,
    pushHistoryAction,
    resetAnnotationHistory,
    handleUndoAnnotation,
    handleRedoAnnotation,
    undoAnnotRef,
    redoAnnotRef,
  };
}
