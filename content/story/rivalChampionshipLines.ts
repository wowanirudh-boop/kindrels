/**
 * What the five rivals say when they meet the player in a championship (track CHAMP v2): one
 * intro and one defeat box per rival per regional championship, and one for the World Arena.
 * Each box holds at most two short lines (bible §7). The voices follow the cast files
 * (`./cast/*.ts`, `voiceNote`) and the philosophies in `./rivalTeams.ts`:
 *
 * - Cassia: short declaratives; "noted", never "sorry"; warmth only as a demand for a rematch.
 * - Theo: hedges with numbers, polite and quick; stops using numbers when he is certain.
 * - Nadia: says "we"; asks her Kindrels; earnest, never sneers.
 * - Kasimir: the rule, then the reason; says "fair" and means it.
 * - Rafe: jokes at his own expense; counts small wins out loud.
 */
import type { RegionId } from '../../src/contracts/ids';

export interface RivalChampionshipLines {
  intro: readonly string[];
  defeat: readonly string[];
}

type Where = RegionId | 'world';

export const RIVAL_CHAMPIONSHIP_LINES: Readonly<
  Record<string, Readonly<Record<Where, RivalChampionshipLines>>>
> = {
  cassia: {
    tidewater: {
      intro: ['The Delta’s title. Mine, today.', 'Show me why it should not be.'],
      defeat: ['Noted.', 'Rematch. Next region.'],
    },
    terrace: {
      intro: ['Thin air. Clear head.', 'I climbed here to win.'],
      defeat: ['Noted. You climbed higher.'],
    },
    starwell: {
      intro: ['Sand slows you. Not me.', 'Begin.'],
      defeat: ['Noted. The heat was not the reason.'],
    },
    fjord: {
      intro: ['Cold water. Colder battle.', 'Ready.'],
      defeat: ['Noted.', 'I will be faster next time.'],
    },
    canopy: { intro: ['Old ruins. New champion.', 'One of us.'], defeat: ['You earned that. Noted.'] },
    'sky-shelf': {
      intro: ['No shortcuts. Not here.', 'We win the long way.'],
      defeat: ['Noted. That was the long way.', 'I respect it.'],
    },
    'iron-capital': { intro: ['Their rules. My battle.', 'Begin.'], defeat: ['Noted.', 'Rematch. Soon.'] },
    'first-wilds': {
      intro: ['Where it all began.', 'Let us finish it properly.'],
      defeat: ['Noted.', 'Thank you. I mean it.'],
    },
    world: {
      intro: ['This is the one.', 'No holding back. Not from either of us.'],
      defeat: ['Noted.', 'Rematch. Next season. Bring your best.'],
    },
  },
  theo: {
    tidewater: {
      intro: ['I give us about fifty-fifty.', 'Let’s see which fifty.'],
      defeat: ['Logged. Thank you. Really.'],
    },
    terrace: {
      intro: ['The altitude changes stamina. Probably.', 'Shall we measure it?'],
      defeat: ['Logged. Altitude was not the problem.'],
    },
    starwell: {
      intro: ['Under the old star-stone. I have notes.', 'About sixty pages.'],
      defeat: ['Logged. Page sixty-one: you.'],
    },
    fjord: {
      intro: ['Tide charts, weather, your last three battles.', 'I’m about seventy percent ready.'],
      defeat: ['The other thirty percent. Logged.'],
    },
    canopy: {
      intro: ['These ruins are older than any record.', 'Let’s add one.'],
      defeat: ['Logged. A good entry.'],
    },
    'sky-shelf': {
      intro: ['I’ve seen what the labs do.', 'This is the honest way to grow.'],
      defeat: ['Logged. Thank you. Honestly.'],
    },
    'iron-capital': {
      intro: ['Every battle here is filed in triplicate.', 'Let’s give them a good one.'],
      defeat: ['Filed. Logged. Remembered.'],
    },
    'first-wilds': {
      intro: ['No numbers this time.', 'I’m certain. Let’s go.'],
      defeat: ['That one I won’t need to log.', 'I’ll remember it.'],
    },
    world: {
      intro: ['Three hundred battles logged to get here.', 'This one I’m certain about.'],
      defeat: ['Logged. The best one in the book.'],
    },
  },
  nadia: {
    tidewater: { intro: ['We asked. They said yes.', 'So did we.'], defeat: ['We did well. So did you.'] },
    terrace: {
      intro: ['We climbed every step together.', 'Ready when you are.'],
      defeat: ['We’ll rest, then climb again.'],
    },
    starwell: {
      intro: ['We drank, we rested, we chose this.', 'Let’s battle.'],
      defeat: ['We gave everything. We’re proud.'],
    },
    fjord: { intro: ['We’re cold, and we’re sure.', 'Are you?'], defeat: ['We’re still sure. Just beaten.'] },
    canopy: {
      intro: ['We asked the old trees too.', 'They didn’t answer. We did.'],
      defeat: ['We did well. So did you.'],
    },
    'sky-shelf': {
      intro: ['Nobody forced us here.', 'That matters. Let’s battle.'],
      defeat: ['We chose it, and we lost it fairly.'],
    },
    'iron-capital': {
      intro: ['We argued with half this city.', 'Now we battle the other half.'],
      defeat: ['We’ll keep arguing. And training.'],
    },
    'first-wilds': {
      intro: ['We came from here, in a way.', 'All of us. Let’s battle.'],
      defeat: ['We’re glad it was you.'],
    },
    world: {
      intro: ['We asked them one last time.', '...We’re sure.'],
      defeat: ['We did well. You did better.', 'We’ll be back.'],
    },
  },
  kasimir: {
    tidewater: {
      intro: ['Rule: a fair battle.', 'Reason: there is no other kind.'],
      defeat: ['Fair. Entirely fair.'],
    },
    terrace: {
      intro: ['Rule: no excuses about the air.', 'Reason: you breathe it too.'],
      defeat: ['Fair. You breathed it better.'],
    },
    starwell: {
      intro: ['Rule: water first, battle second.', 'Reason: I drank. Ready.'],
      defeat: ['Fair. Well fought.'],
    },
    fjord: {
      intro: ['Rule: respect the sea.', 'Reason: it does not respect anyone.'],
      defeat: ['Fair. Cold, but fair.'],
    },
    canopy: {
      intro: ['Rule: touch nothing old.', 'Reason: it was here first. Now, battle.'],
      defeat: ['Fair. Entirely fair.'],
    },
    'sky-shelf': {
      intro: ['Rule: earn every stage.', 'Reason: a gift is not a lesson.'],
      defeat: ['Fair. You earned that.'],
    },
    'iron-capital': {
      intro: ['Home ground. Rule: no favours.', 'Reason: I would not want them.'],
      defeat: ['Fair.', 'My father will say so too.'],
    },
    'first-wilds': {
      intro: ['There is no rulebook out here.', 'So: fair, because I choose it.'],
      defeat: ['Fair. That one was chosen.'],
    },
    world: {
      intro: ['Rule: the best trainer wins.', 'Reason: that is what this is for.'],
      defeat: ['Fair. Entirely fair.', 'Congratulations.'],
    },
  },
  rafe: {
    tidewater: {
      intro: ['I made the championship! Me!', 'Okay. Okay okay. Let’s go!'],
      defeat: ['Writing that down. All of it.'],
    },
    terrace: {
      intro: ['I lost to this hall twice.', 'Then I won. Small win. Let’s go!'],
      defeat: ['Still counting that as a good day.'],
    },
    starwell: {
      intro: ['I brought extra water. And snacks.', 'Mostly snacks. Let’s go!'],
      defeat: ['Writing that down. Under “sand”.'],
    },
    fjord: {
      intro: ['My hands are freezing.', 'That’s my excuse ready. Let’s go!'],
      defeat: ['Not the cold. You were just better.'],
    },
    canopy: {
      intro: ['Every day a bit better.', 'Today, a big bit, I hope.'],
      defeat: ['A small bit, then. Still counts.'],
    },
    'sky-shelf': {
      intro: ['The gondola nearly made me quit.', 'Nearly. Let’s go!'],
      defeat: ['Writing that down. All of it.'],
    },
    'iron-capital': {
      intro: ['I filled out four forms to enter.', 'Worth it. Let’s go!'],
      defeat: ['Form five: lessons learned.'],
    },
    'first-wilds': {
      intro: ['Remember when I lost every battle?', 'Me too. Let’s go!'],
      defeat: ['Close one. Closer every time.'],
    },
    world: {
      intro: ['The world bracket. Me, in it.', 'Nobody tell my old hall masters. Let’s go!'],
      defeat: ['Every day a bit better.', 'Today, a lot better. Thank you.'],
    },
  },
};

/** A rival's lines for a championship, or none (any other trainer, any unknown place). */
export function rivalChampionshipLines(rivalId: string, where: string): RivalChampionshipLines | undefined {
  return RIVAL_CHAMPIONSHIP_LINES[rivalId]?.[where as Where];
}
