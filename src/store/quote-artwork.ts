export const artworkLimit = 3 * 1024 * 1024;
export const artworkCountLimit = 3;
const artworkFormats = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  pdf: "application/pdf",
} as const;

export const artworkAccept = Object.keys(artworkFormats).map((extension) => `.${extension}`).join(",");

export function artworkType(filename: string): string | undefined {
  const dot = filename.lastIndexOf(".");
  const extension = filename.slice(dot + 1).toLowerCase();
  return dot >= 0 && Object.hasOwn(artworkFormats, extension)
    ? artworkFormats[extension as keyof typeof artworkFormats]
    : undefined;
}
