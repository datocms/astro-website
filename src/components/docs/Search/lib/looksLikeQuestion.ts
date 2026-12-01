/*
 * The first word of a question, or of a sentence about a problem. A word
 * boundary follows the word, thus "do" does not match "docs" and "is" does
 * not match "isr".
 */
const QUESTION_START =
  /^(how|what|what's|whats|why|when|where|which|who|can|could|does|do|is|are|should|i want|i need|i can't|i cant|i cannot|my)\b/i;

/*
 * A guess from the text only, with no request. It sets the row that is
 * selected by default, and it never submits. A question in a different
 * language, or one with no question form, gives false.
 */
export function looksLikeQuestion(query: string): boolean {
  const text = query.trim();
  if (text.length < 3) return false;
  if (text.endsWith('?')) return true;
  // One word is a keyword, not a sentence ("how", "which").
  if (!/\s/.test(text)) return false;
  return QUESTION_START.test(text);
}
