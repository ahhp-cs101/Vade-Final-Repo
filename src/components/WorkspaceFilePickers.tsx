import type { useRelinkAndRestore } from '../hooks/useRelinkAndRestore';

interface WorkspaceFilePickersProps {
  relink: Pick<
    ReturnType<typeof useRelinkAndRestore>,
    | 'quickFileInputRef'
    | 'relinkFileInputRef'
    | 'batchRelinkFolderInputRef'
    | 'batchRelinkResolveRef'
    | 'handleImportFiles'
    | 'handleRelinkFileSelected'
    | 'runBatchRelinkWithCandidates'
  >;
  onImportStart: () => void;
}

export function WorkspaceFilePickers({ relink, onImportStart }: WorkspaceFilePickersProps) {
  return (
    <>
      {/* Hidden web file pickers for import, single relink, and folder batch relink */}
      <input
        ref={relink.quickFileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) {
            onImportStart();
            void relink.handleImportFiles(e.target.files);
            e.target.value = '';
          }
        }}
      />
      <input
        ref={relink.relinkFileInputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        data-testid="relink-pdf-file-input"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void relink.handleRelinkFileSelected(file);
            e.target.value = '';
          }
        }}
      />
      <input
        ref={relink.batchRelinkFolderInputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple
        className="hidden"
        data-testid="batch-relink-files-input"
        onChange={(e) => {
          const files = e.target.files ? Array.from(e.target.files) : [];
          e.target.value = '';
          const resolver = relink.batchRelinkResolveRef.current;
          relink.batchRelinkResolveRef.current = null;
          if (resolver) {
            resolver(files);
          } else if (files.length > 0) {
            const candidates = files
              .filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'))
              .map((f, idx) => ({
                id: `${f.name}_${f.size}_${idx}`,
                fileName: f.name,
                fileSizeBytes: f.size,
                file: f,
              }));
            void relink.runBatchRelinkWithCandidates(candidates);
          }
        }}
      />
    </>
  );
}
