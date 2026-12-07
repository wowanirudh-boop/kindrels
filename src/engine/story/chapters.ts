/**
 * Global chapters and reputation tiers (story draft §3.4, §3.5 rule 2, D3). A chapter with
 * an expedition count plays once, on the first hub entry at that count or later; chapters
 * without one (the advanced regions') are seen when one of their scenes plays.
 */
import type { SceneId } from '../../contracts/ids';
import type { ChapterDef, GlobalChapter, RepTier, StoryState } from '../../contracts/story';

/** The lowest count of each tier: newcomer 0–1, known 2–3, renowned 4+ (story draft §3.5). */
export const REP_TIER_FROM: Readonly<Record<RepTier, number>> = Object.freeze({
  newcomer: 0,
  known: 2,
  renowned: 4,
});

/** The reputation tier at a completed-region count. */
export function repTier(count: number): RepTier {
  if (count >= REP_TIER_FROM.renowned) return 'renowned';
  if (count >= REP_TIER_FROM.known) return 'known';
  return 'newcomer';
}

/** The count-keyed chapter that should play on this hub entry, or null. */
export function pendingGlobalChapter(
  chapters: readonly ChapterDef[],
  story: Pick<StoryState, 'chaptersSeen'>,
  count: number,
): ChapterDef | null {
  let best: ChapterDef | null = null;
  for (const c of chapters) {
    if (c.atCount === undefined || c.atCount > count || story.chaptersSeen.includes(c.chapter)) continue;
    if (!best || c.chapter < best.chapter) best = c;
  }
  return best;
}

/** The latest chapter seen, or null before chapter 0. */
export function currentChapter(story: Pick<StoryState, 'chaptersSeen'>): GlobalChapter | null {
  return story.chaptersSeen.length ? (Math.max(...story.chaptersSeen) as GlobalChapter) : null;
}

/** The chapter that lists a scene, if any. */
export function chapterOfScene(chapters: readonly ChapterDef[], sceneId: SceneId): ChapterDef | null {
  return chapters.find((c) => c.sceneIds.includes(sceneId)) ?? null;
}
