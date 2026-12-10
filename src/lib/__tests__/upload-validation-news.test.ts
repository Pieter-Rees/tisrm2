import {
  NEWS_ATTACHMENT_ERROR,
  NEWS_ATTACHMENT_MAX_BYTES,
  NEWS_IMAGE_ERROR,
  NEWS_IMAGE_MAX_BYTES,
  detectNewsImageType,
  isPdfContent,
  toSafeUploadFileName,
  validateNewsAttachmentUpload,
  validateNewsImageUpload,
} from '@/lib/upload-validation';

const bytes = (...values: number[]) => {
  const head = new Uint8Array(12);
  head.set(values);
  return head;
};
const ascii = (text: string) => {
  const head = new Uint8Array(12);
  head.set(Array.from(text).map(c => c.charCodeAt(0)));
  return head;
};

const JPEG = bytes(0xff, 0xd8, 0xff, 0xe0);
const PNG = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
const WEBP = ascii('RIFF\0\0\0\0WEBP');
const GIF = ascii('GIF89a');
const SVG = ascii('<svg xmlns=');
const HEIC = bytes(0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63);
const EXE = ascii('MZ\x90\x00');
const WAV = ascii('RIFF\0\0\0\0WAVE');

describe('detectNewsImageType', () => {
  it('recognises JPEG, PNG and WebP', () => {
    expect(detectNewsImageType(JPEG)).toBe('image/jpeg');
    expect(detectNewsImageType(PNG)).toBe('image/png');
    expect(detectNewsImageType(WEBP)).toBe('image/webp');
  });

  it.each([
    ['GIF', GIF],
    ['SVG', SVG],
    ['HEIC', HEIC],
    ['renamed exe', EXE],
    ['RIFF but not WebP', WAV],
    ['empty', new Uint8Array()],
    ['truncated JPEG', new Uint8Array([0xff, 0xd8])],
  ])('refuses %s', (_n, data) => {
    expect(detectNewsImageType(data)).toBeNull();
  });
});

describe('isPdfContent', () => {
  it('requires %PDF-', () => {
    expect(isPdfContent(ascii('%PDF-1.7'))).toBe(true);
    expect(isPdfContent(ascii('%PDF'))).toBe(false);
    expect(isPdfContent(ascii(' %PDF-1.7'))).toBe(false);
    expect(isPdfContent(EXE)).toBe(false);
    expect(isPdfContent(new Uint8Array())).toBe(false);
  });
});

describe('validateNewsImageUpload', () => {
  it('accepts valid images within the size limit', () => {
    expect(validateNewsImageUpload({ head: JPEG, size: 1000 })).toBe(true);
    expect(validateNewsImageUpload({ head: PNG, size: NEWS_IMAGE_MAX_BYTES })).toBe(true);
  });

  it('refuses too large files and wrong content', () => {
    expect(validateNewsImageUpload({ head: JPEG, size: NEWS_IMAGE_MAX_BYTES + 1 })).toBe(
      NEWS_IMAGE_ERROR,
    );
    for (const head of [GIF, SVG, HEIC, EXE]) {
      expect(validateNewsImageUpload({ head, size: 10 })).toBe(NEWS_IMAGE_ERROR);
    }
  });
});

describe('validateNewsAttachmentUpload', () => {
  it('accepts a PDF within the limit', () => {
    expect(validateNewsAttachmentUpload({ head: ascii('%PDF-1.4'), size: 100 })).toBe(true);
    expect(
      validateNewsAttachmentUpload({
        head: ascii('%PDF-1.4'),
        size: NEWS_ATTACHMENT_MAX_BYTES,
      }),
    ).toBe(true);
  });

  it('refuses oversize files and non-PDF content', () => {
    expect(
      validateNewsAttachmentUpload({
        head: ascii('%PDF-1.4'),
        size: NEWS_ATTACHMENT_MAX_BYTES + 1,
      }),
    ).toBe(NEWS_ATTACHMENT_ERROR);
    expect(validateNewsAttachmentUpload({ head: EXE, size: 10 })).toBe(NEWS_ATTACHMENT_ERROR);
  });
});

describe('toSafeUploadFileName', () => {
  it('slugifies the base and lowercases the extension', () => {
    expect(toSafeUploadFileName('Foto Één.JPG')).toBe('foto-een.jpg');
  });

  it('strips path tricks and odd extension characters', () => {
    expect(toSafeUploadFileName('../../etc/pass wd.p-df')).toBe('etc-pass-wd.pdf');
  });

  it('only splits on the last dot', () => {
    expect(toSafeUploadFileName('rapport.v2.final.PDF')).toBe('rapport-v2-final.pdf');
  });

  it('falls back to "bestand" for empty bases', () => {
    expect(toSafeUploadFileName('!!!.png')).toBe('bestand.png');
  });

  it('handles names without an extension and dotfiles', () => {
    expect(toSafeUploadFileName('README')).toBe('readme');
    expect(toSafeUploadFileName('.htaccess')).toBe('htaccess');
  });

  it('limits the base to 60 characters', () => {
    const name = toSafeUploadFileName(`${'a'.repeat(100)}.pdf`);
    expect(name).toBe(`${'a'.repeat(60)}.pdf`);
  });
});
