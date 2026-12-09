/**
 * "a" or "an" before a name (FIX-DIALOGUE; speedrun-terrace: "registered as a Artificer").
 * By the first letter: a vowel takes "an". Names in this game have no silent "h" or a "u"
 * said as "you"; a name that does can be listed in `AN_EXCEPTIONS` or `A_EXCEPTIONS`.
 */
const A_EXCEPTIONS: readonly string[] = [];
const AN_EXCEPTIONS: readonly string[] = [];

export function article(name: string): 'a' | 'an' {
  const word = name.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  if (A_EXCEPTIONS.includes(word)) return 'a';
  if (AN_EXCEPTIONS.includes(word)) return 'an';
  return /^[aeiou]/.test(word) ? 'an' : 'a';
}

/** "an Artificer", "a Beastmaster". */
export function withArticle(name: string): string {
  return `${article(name)} ${name}`;
}
