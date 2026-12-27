



import { open,readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileTypeFromFile } from 'file-type';
import randomUUID from 'crypto';


export type FileKind = 'image' | 'video' | 'audio' | 'document' | 'text' | 'other' | 'unknown';



const TEXT_EXTENSIONS = new Set([
  '.txt', '.csv', '.tsv', '.json', '.md', '.log', '.xml', '.yaml', '.yml',
]);

const OLD_OFFICE_EXTENSIONS = new Set(['.doc', '.xls', '.ppt']);

const DOCUMENT_EXTENSIONS = new Set([
  'pdf', 'docx', 'xlsx', 'pptx', 'odt', 'ods', 'odp', 'rtf', 'epub',
]);
type UUID = `${string}-${string}-${string}-${string}-${string}`;

export function generateTypedUUID(): UUID {
  return crypto.randomUUID();
}
export async function writeNullByteFile(filePath: string): Promise<void> {
  const handle = await open(filePath, 'w');
  const buf = Buffer.alloc(1, 0); // Create a buffer with a single null byte
  await handle.write(buf);
 await handle.close();
}

 export async function readStart(filePath: string, length = 8192): Promise<Buffer> {
  const handle = await open(filePath, 'r');
  try {
    //this is a way to allocate a buffer of a specific length
    const buffer = Buffer.alloc(length);
    const { bytesRead } = await handle.read(buffer, 0, length, 0);
    return buffer.subarray(0, bytesRead);
  } finally {
    await handle.close();
  }
}

export async function classify(filePath: string): Promise<FileKind> {
  const ext = path.extname(filePath).toLowerCase();
  const type = await fileTypeFromFile(filePath);

  if (type) {
    if (type.mime.startsWith('image/')) return 'image';
    if (type.mime.startsWith('video/')) return 'video';
    if (type.mime.startsWith('audio/')) return 'audio';
    if (DOCUMENT_EXTENSIONS.has(type.ext)) return 'document';
    if (type.ext === 'xml' ||TEXT_EXTENSIONS.has(ext)) return 'text';
    if (type.ext !== 'cfb') return 'other';
  }

  const start = await readStart(filePath);

  // .doc, .xls and .ppt share the same signature
  if (OLD_OFFICE_EXTENSIONS.has(ext)) {
    const signature = start.subarray(0, 8).toString('hex');
    return signature === 'd0cf11e0a1b11ae1' ? 'document' : 'unknown';
  }

  // Plain text shouldn't contain null bytes
  if (!TEXT_EXTENSIONS.has(ext) || start.includes(0)) return 'unknown';

  if (ext === '.json') {
    try {
      JSON.parse(await readFile(filePath, 'utf8'));
    } catch {
      return 'unknown';
    }
  }

  return 'text';
}