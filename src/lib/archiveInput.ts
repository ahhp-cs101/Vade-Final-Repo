/** Use the Android input budget for raw and expanded data on every platform. */
export const MAX_ARCHIVE_BYTES = 256 * 1024 * 1024;

export function checkArchiveSize(bytes: number, limit = MAX_ARCHIVE_BYTES) {
  if (!Number.isSafeInteger(bytes) || bytes < 0 || bytes > limit) {
    throw new RangeError(`Backup or sync data exceeds the ${limit / 1048576} MiB limit.`);
  }
}

export function checkJsonSize(text: string, limit = MAX_ARCHIVE_BYTES) {
  // UTF-8 uses at most three bytes per UTF-16 code unit.
  if (text.length <= limit / 3) return;
  checkArchiveSize(text.length, limit);
  checkArchiveSize(new Blob([text]).size, limit);
}

export async function readBoundedText(stream: ReadableStream<Uint8Array>, limit = MAX_ARCHIVE_BYTES) {
  const reader = stream.getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const parts: string[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      checkArchiveSize(size, limit);
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    return parts.join('');
  } catch (err) {
    void reader.cancel(err).catch(() => {});
    throw err;
  } finally {
    reader.releaseLock();
  }
}

export async function readSyncResponse(response: Response, limit = MAX_ARCHIVE_BYTES) {
  const declared = Number(response.headers.get('Content-Length'));
  if (declared > limit) {
    void response.body?.cancel().catch(() => {});
    checkArchiveSize(declared, limit);
  }
  if (!response.body) throw new Error('Empty WebDAV response.');
  return readBoundedText(response.body, limit);
}

export async function decodeArchive(input: string | Uint8Array | ArrayBuffer, limit = MAX_ARCHIVE_BYTES) {
  if (typeof input === 'string') {
    checkJsonSize(input, limit);
    return input;
  }
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  checkArchiveSize(bytes.byteLength, limit);
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }
  if (typeof DecompressionStream !== 'function') {
    throw new Error('Gzip decompression is unavailable. Use a plain JSON backup or an updated browser.');
  }
  // Limit compressed input per pull as well as total output. Cancellation propagates upstream.
  let offset = 0;
  const source = new ReadableStream<Uint8Array<ArrayBuffer>>({
    pull(controller) {
      if (offset >= bytes.byteLength) return controller.close();
      const next = bytes.slice(offset, offset + 16 * 1024);
      offset += next.length;
      controller.enqueue(next);
    },
  });
  try {
    return await readBoundedText(source.pipeThrough(new DecompressionStream('gzip')), limit);
  } catch (err) {
    if (err instanceof RangeError) throw err;
    throw new Error('Could not decompress gzip backup. The archive may be incomplete or corrupted.');
  }
}
