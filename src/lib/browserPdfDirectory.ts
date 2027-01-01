import type { RelinkCandidateFile } from './batchRelink';

export interface BrowserFileHandle {
  kind: 'file';
  name: string;
  getFile: () => Promise<File>;
}

export interface BrowserDirectoryHandle {
  kind?: 'directory';
  name: string;
  values?: () => AsyncIterable<BrowserFileHandle | BrowserDirectoryHandle>;
  getFileHandle: (
    name: string,
    options?: { create?: boolean },
  ) => Promise<{
    createWritable: () => Promise<{
      write: (data: string | Uint8Array | Blob) => Promise<void>;
      close: () => Promise<void>;
    }>;
  }>;
}

declare global {
  interface Window {
    __vadeLaunchTab?: (tab: string) => void;
    __vadeIncomingPdf?: () => void;
    showDirectoryPicker?: (options?: {
      mode?: 'read' | 'readwrite';
    }) => Promise<BrowserDirectoryHandle>;
  }
}

export async function collectPdfsFromBrowserDirectory(
  dirHandle: BrowserDirectoryHandle,
  maxDepth = 4,
): Promise<RelinkCandidateFile[]> {
  const results: RelinkCandidateFile[] = [];
  const walk = async (handle: BrowserDirectoryHandle, depth: number, prefix: string) => {
    if (depth > maxDepth || typeof handle.values !== 'function') return;
    for await (const entry of handle.values()) {
      if (entry.kind === 'directory') {
        await walk(entry, depth + 1, `${prefix}${entry.name}/`);
      } else if (entry.kind === 'file' && entry.name.toLowerCase().endsWith('.pdf')) {
        try {
          const file = await entry.getFile();
          results.push({
            id: `${prefix}${entry.name}_${file.size}`,
            fileName: file.name,
            fileSizeBytes: file.size,
            file,
          });
        } catch {
          // Skip unreadable file entry cleanly
        }
      }
    }
  };
  await walk(dirHandle, 0, '');
  return results;
}
