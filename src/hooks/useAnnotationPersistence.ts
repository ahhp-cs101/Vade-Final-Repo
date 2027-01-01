import { useCallback } from 'react';
import type { PdfAnnotation, TextbookMeta } from '../types/vade';
import { recordSyncTombstone } from '../lib/syncTombstones';
import {
  deleteAnnotation,
  saveAnnotation,
  commitAnnotatedPdf,
  saveBookMeta,
} from '../lib/vadeStorage';

interface AnnotationPersistenceOptions {
  setAllAnnotations: React.Dispatch<React.SetStateAction<PdfAnnotation[]>>;
  booksRef: React.RefObject<TextbookMeta[]>;
  setBooks: React.Dispatch<React.SetStateAction<TextbookMeta[]>>;
  allAnnotationsRef: React.RefObject<PdfAnnotation[]>;
}

export function useAnnotationPersistence({
  setAllAnnotations,
  booksRef,
  setBooks,
  allAnnotationsRef,
}: AnnotationPersistenceOptions) {
  const handleAddAnnotation = useCallback((ann: PdfAnnotation) => {
    setAllAnnotations((prev) => [ann, ...prev]);
    void saveAnnotation(ann);
    const targetBook = booksRef.current.find((b) => b.id === ann.bookId);
    if (targetBook && ann.source === 'vade' && !ann.syncedToPdf) {
      const updated: TextbookMeta = {
        ...targetBook,
        unsavedAnnotationCount: (targetBook.unsavedAnnotationCount || 0) + 1,
      };
      setBooks((prev) => prev.map((b) => (b.id === ann.bookId ? updated : b)));
      void saveBookMeta(updated);
    }
  }, []);

  const handleUpdateAnnotation = useCallback((updatedAnn: PdfAnnotation) => {
    const previous = allAnnotationsRef.current.find((a) => a.id === updatedAnn.id);
    const becameUnsynced = Boolean(
      previous && previous.source === 'vade' && previous.syncedToPdf && !updatedAnn.syncedToPdf,
    );

    setAllAnnotations((prev) => prev.map((a) => (a.id === updatedAnn.id ? updatedAnn : a)));
    void saveAnnotation(updatedAnn);

    if (becameUnsynced) {
      const targetBook = booksRef.current.find((b) => b.id === updatedAnn.bookId);
      if (targetBook) {
        const nextBook: TextbookMeta = {
          ...targetBook,
          unsavedAnnotationCount: (targetBook.unsavedAnnotationCount || 0) + 1,
        };
        booksRef.current = booksRef.current.map((b) => (b.id === nextBook.id ? nextBook : b));
        setBooks((prev) => prev.map((b) => (b.id === updatedAnn.bookId ? nextBook : b)));
        void saveBookMeta(nextBook);
      }
    }
  }, []);

  const handleDeleteAnnotation = useCallback((id: string) => {
    const target = allAnnotationsRef.current.find((a) => a.id === id);
    setAllAnnotations((prev) => prev.filter((a) => a.id !== id));
    recordSyncTombstone('annotation', id);
    void deleteAnnotation(id);

    if (target && target.source === 'vade' && !target.syncedToPdf) {
      const targetBook = booksRef.current.find((b) => b.id === target.bookId);
      if (targetBook) {
        const updated: TextbookMeta = {
          ...targetBook,
          unsavedAnnotationCount: Math.max(0, (targetBook.unsavedAnnotationCount || 0) - 1),
        };
        setBooks((prev) => prev.map((b) => (b.id === target.bookId ? updated : b)));
        void saveBookMeta(updated);
      }
    }
  }, []);

  const handleMarkAnnotationsSynced = useCallback(
    async (source: TextbookMeta, output: Blob | number, embedded: PdfAnnotation[]) => {
      const { markSynced, ...fields } = await commitAnnotatedPdf(source, output, embedded);
      const unsavedAnnotationCount = allAnnotationsRef.current.filter(
        (a) => a.bookId === source.id && a.source === 'vade' && !markSynced(a).syncedToPdf,
      ).length;
      setAllAnnotations((prev) => prev.map(markSynced));
      setBooks((prev) =>
        prev.map((book) =>
          book.id === source.id ? { ...book, ...fields, unsavedAnnotationCount } : book,
        ),
      );
    },
    [],
  );

  return {
    handleAddAnnotation,
    handleUpdateAnnotation,
    handleDeleteAnnotation,
    handleMarkAnnotationsSynced,
  };
}
