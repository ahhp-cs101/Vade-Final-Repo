import { useCallback, useRef, useState } from 'react';
import type { PdfAnnotation } from '../types/vade';
import {
  describeAnnotationHistoryStep,
  EMPTY_ANNOTATION_HISTORY,
  popRedoAnnotationAction,
  popUndoAnnotationAction,
  pushAnnotationAction,
  type AnnotationHistoryAction,
  type AnnotationHistoryState,
} from '../lib/annotationHistory';

export interface UseReaderAnnotationHistoryOptions {
  onAddAnnotation: (ann: PdfAnnotation) => void;
  onUpdateAnnotation: (ann: PdfAnnotation) => void;
  onDeleteAnnotation: (annotationId: string) => void;
  onClearAnnotationSelection?: (deletedIds: ReadonlySet<string>) => void;
  onUpdateSelectedAnnotation?: (updated: PdfAnnotation) => void;
  onFlashNotice: (
    msg: string,
    opts?: { canUndo?: boolean; actionLabel?: string; onAction?: () => void }
  ) => void;
}

export function useReaderAnnotationHistory({
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onClearAnnotationSelection,
  onUpdateSelectedAnnotation,
  onFlashNotice,
}: UseReaderAnnotationHistoryOptions) {
  const [annotHistory, setAnnotHistory] = useState<AnnotationHistoryState>(
    EMPTY_ANNOTATION_HISTORY
  );
  const annotHistoryRef = useRef<AnnotationHistoryState>(annotHistory);
  annotHistoryRef.current = annotHistory;

  const pushAnnotationHistory = useCallback((action: AnnotationHistoryAction) => {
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
          onClearAnnotationSelection?.(new Set([action.ann.id]));
        } else {
          onAddAnnotation(action.ann);
        }
      } else if (action.type === 'add-batch') {
        const ids = new Set(action.anns.map((a) => a.id));
        if (direction === 'undo') {
          for (const ann of action.anns) {
            onDeleteAnnotation(ann.id);
          }
          onClearAnnotationSelection?.(ids);
        } else {
          for (const ann of action.anns) {
            onAddAnnotation(ann);
          }
        }
      } else if (action.type === 'delete') {
        if (direction === 'undo') {
          onAddAnnotation(action.ann);
        } else {
          onDeleteAnnotation(action.ann.id);
          onClearAnnotationSelection?.(new Set([action.ann.id]));
        }
      } else {
        const targetAnn = direction === 'undo' ? action.before : action.after;
        onUpdateAnnotation(targetAnn);
        onUpdateSelectedAnnotation?.(targetAnn);
      }
      onFlashNotice(describeAnnotationHistoryStep(action, direction));
    },
    [
      onAddAnnotation,
      onDeleteAnnotation,
      onUpdateAnnotation,
      onClearAnnotationSelection,
      onUpdateSelectedAnnotation,
      onFlashNotice,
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

  return {
    annotHistory,
    canUndoAnnot: annotHistory.undo.length > 0,
    canRedoAnnot: annotHistory.redo.length > 0,
    pushAnnotationHistory,
    resetAnnotationHistory,
    handleUndoAnnotation,
    handleRedoAnnotation,
  };
}
