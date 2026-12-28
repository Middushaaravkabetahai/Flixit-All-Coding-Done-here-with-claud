const MIME_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

// Android can hand back a content:// URI with no extension, and "jpg" is not a
// valid image/* subtype, so neither can be built from the URI text directly.
export function imageTypeFor(uri: string): { extension: string; mimeType: string } {
  const extension = uri.split(/[?#]/)[0].match(/\.([a-z0-9]+)$/i)?.[1].toLowerCase() ?? '';
  return MIME_TYPES[extension]
    ? { extension, mimeType: MIME_TYPES[extension] }
    : { extension: 'jpg', mimeType: 'image/jpeg' };
}
