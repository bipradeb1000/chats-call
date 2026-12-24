// Shared Unicode-accurate emoji segmentation and detection helpers.

const PLAIN_TEXT_REGEX = /^[a-zA-Z0-9\s,.!?;:'"()#\-+*=<>_@$%^&~`[\]{}|\\/]+$/;
const REGIONAL_FLAG_REGEX = /^\p{Regional_Indicator}{2}$/u;
const KEYCAP_REGEX = /^[0-9#*]\uFE0F?\u20E3$/u;
const EXTENDED_PICTOGRAPHIC_REGEX = /\p{Extended_Pictographic}/u;
// Bare trademark/copyright/registered symbols without emoji presentation selector (\uFE0F)
// should render as normal text rather than giant single emojis.
const BARE_TEXT_SYMBOL_REGEX = /^[©®™]$/;

export function segmentGraphemes(str: string): string[] {
  try {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(segmenter.segment(str)).map((s) => s.segment);
  } catch {
    return Array.from(str);
  }
}

export function isEmojiGrapheme(grapheme: string): boolean {
  if (!grapheme) return false;
  if (PLAIN_TEXT_REGEX.test(grapheme)) return false;
  if (BARE_TEXT_SYMBOL_REGEX.test(grapheme)) return false;
  if (REGIONAL_FLAG_REGEX.test(grapheme)) return true;
  if (KEYCAP_REGEX.test(grapheme)) return true;
  return EXTENDED_PICTOGRAPHIC_REGEX.test(grapheme);
}

export function isSingleEmoji(str: string): boolean {
  const trimmed = str.trim();
  if (!trimmed) return false;
  const segments = segmentGraphemes(trimmed);
  if (segments.length !== 1) return false;
  return isEmojiGrapheme(segments[0]);
}

export function getPureEmojiCount(str: string): number {
  const trimmed = str.trim();
  if (!trimmed) return 0;
  const segments = segmentGraphemes(trimmed).filter((s) => s.trim().length > 0);
  if (segments.length < 1 || segments.length > 6) return 0;
  for (const seg of segments) {
    if (!isEmojiGrapheme(seg)) return 0;
  }
  return segments.length;
}
