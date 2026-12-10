import { slugify } from '@/lib/news/slug';

export const MAX_TOTAL_UPLOAD_SIZE_BYTES = 8 * 1024 * 1024;
const DOCUMENT_MIME_PREFIX = 'application/';
const TEXT_MIME_PREFIX = 'text/';
const IMAGE_MIME_PREFIX = 'image/';

const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.oasis.opendocument.text',
  'application/vnd.oasis.opendocument.spreadsheet',
  'text/plain',
  'text/csv',
]);

const isImageFile = (file: File): boolean =>
  file.type.startsWith(IMAGE_MIME_PREFIX);

export const validateDocumentFiles = (files: File[]): true | string => {
  const containsImage = files.some(isImageFile);
  if (containsImage) {
    return 'Bij "Bestanden" zijn alleen documenten toegestaan (geen foto\'s).';
  }

  const containsInvalidDocumentType = files.some(file => {
    if (!file.type) {
      return false;
    }

    if (ALLOWED_DOCUMENT_MIME_TYPES.has(file.type)) {
      return false;
    }

    return !(
      file.type.startsWith(DOCUMENT_MIME_PREFIX) ||
      file.type.startsWith(TEXT_MIME_PREFIX)
    );
  });

  if (containsInvalidDocumentType) {
    return 'Niet-ondersteund documenttype in "Bestanden".';
  }

  return true;
};

export const validatePhotoFiles = (files: File[]): true | string => {
  const containsNonImage = files.some(file => !isImageFile(file));
  if (containsNonImage) {
    return 'Bij "Foto\'s" zijn alleen afbeeldingsbestanden toegestaan.';
  }

  return true;
};

export const validateUploadFiles = (fileList?: FileList): true | string => {
  if (!fileList || fileList.length === 0) {
    return 'Minimaal 1 bestand is verplicht';
  }

  const totalSize = Array.from(fileList).reduce(
    (total, file) => total + file.size,
    0,
  );

  if (totalSize > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
    return 'Totale bestandsgrootte is te groot. Upload maximaal 8 MB in totaal.';
  }

  return true;
};

export const validateDamageUploadGroups = (
  documentFiles: File[],
  photoFiles: File[],
): true | string => {
  if (documentFiles.length === 0 && photoFiles.length === 0) {
    return 'Voeg minimaal 1 document of foto toe.';
  }

  const documentsValidation = validateDocumentFiles(documentFiles);
  if (documentsValidation !== true) {
    return documentsValidation;
  }

  const photosValidation = validatePhotoFiles(photoFiles);
  if (photosValidation !== true) {
    return photosValidation;
  }

  const totalSize = [...documentFiles, ...photoFiles].reduce(
    (total, file) => total + file.size,
    0,
  );

  if (totalSize > MAX_TOTAL_UPLOAD_SIZE_BYTES) {
    return 'Totale bestandsgrootte is te groot. Upload maximaal 8 MB in totaal.';
  }

  return true;
};

export const getUploadHttpErrorMessage = (status: number): string => {
  if (status === 413) {
    return 'De upload is te groot voor de server. Verklein uw bestanden en probeer opnieuw.';
  }

  if (status === 405) {
    return 'De schade uploaddienst is momenteel niet beschikbaar (endpoint niet geactiveerd). Probeer het later opnieuw.';
  }

  return `Serverfout (${status}). Probeer het opnieuw.`;
};

// ---------------------------------------------------------------------------
// News CMS uploads (Payload collections `afbeeldingen` and `bijlagen`).
// These checks read the file content, not the name or the browser's type.
// ---------------------------------------------------------------------------

/**
 * Safe stored file name: the base name as a slug (lowercase a-z, 0-9 and
 * hyphens) plus the lowercased extension, e.g. "Foto Één.JPG" becomes
 * "foto-een.jpg". Payload adds -1, -2 … itself when the name is taken.
 */
export function toSafeUploadFileName(name: string): string {
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
  const safeBase = slugify(base, 60) || 'bestand';
  return extension ? `${safeBase}.${extension}` : safeBase;
}

export const NEWS_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const NEWS_ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024;
export const NEWS_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const NEWS_ATTACHMENT_MIME_TYPES = ['application/pdf'];

export const NEWS_IMAGE_ERROR =
  'Gebruik een JPG-, PNG- of WebP-bestand van maximaal 5 MB.';
export const NEWS_ATTACHMENT_ERROR =
  'Gebruik een PDF-bestand van maximaal 10 MB.';

/** Bytes needed to recognise every type below. */
export const UPLOAD_SNIFF_BYTES = 12;

const startsWithBytes = (data: Uint8Array, bytes: number[], offset = 0) =>
  data.length >= offset + bytes.length &&
  bytes.every((byte, index) => data[offset + index] === byte);

/** Detects JPEG, PNG or WebP from the first bytes; null for anything else. */
export function detectNewsImageType(data: Uint8Array): string | null {
  if (startsWithBytes(data, [0xff, 0xd8, 0xff])) {
    return 'image/jpeg';
  }
  if (startsWithBytes(data, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return 'image/png';
  }
  // RIFF....WEBP
  if (
    startsWithBytes(data, [0x52, 0x49, 0x46, 0x46]) &&
    startsWithBytes(data, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return 'image/webp';
  }
  return null;
}

/** A PDF starts with `%PDF-`. */
export function isPdfContent(data: Uint8Array): boolean {
  return startsWithBytes(data, [0x25, 0x50, 0x44, 0x46, 0x2d]);
}

type UploadCheckInput = {
  /** The first bytes of the file (at least UPLOAD_SNIFF_BYTES). */
  head: Uint8Array;
  size: number;
};

export function validateNewsImageUpload({
  head,
  size,
}: UploadCheckInput): true | string {
  if (size > NEWS_IMAGE_MAX_BYTES || detectNewsImageType(head) === null) {
    return NEWS_IMAGE_ERROR;
  }
  return true;
}

export function validateNewsAttachmentUpload({
  head,
  size,
}: UploadCheckInput): true | string {
  if (size > NEWS_ATTACHMENT_MAX_BYTES || !isPdfContent(head)) {
    return NEWS_ATTACHMENT_ERROR;
  }
  return true;
}
