/**
 * The rivals' fifteen beats (track STORY2; bible §5.1, cast/<id>.ts `beats`). Each beat is a
 * short staged scene: the rival walks up to the player, says why they are here, battles, and
 * says one line after it, win or lose (bible §1 rule 5), then walks off.
 *
 * A beat is region-neutral (bible §1 rule 3): it may play in any standard region and slot, so no
 * line names a region, and the battle names a marker the story runtime swaps for that region and
 * slot's trainer (./rivalTeams.ts). The ids, gates and flags are the ones the runtime and the save
 * expect: scene `rival-<id>-beat-<n>`, beat 1 gated on nothing and setting `rival-<id>-met`,
 * beat n on beat n−1's flag; every beat moves regard by 1. A chapter that may or may not have
 * played inside a beat's window is named only behind `if hub-chapter-N-done` (bible §5.2).
 */
import { rivalId } from '../../src/contracts/ids';
import type { BeatNo, EventCmd, RivalBeat, StoryScene } from '../../src/contracts/story';
import { ask, battle, choose, regard, say, scene, setFlag, when } from './hub/script';
import { PIP_OPENING_SEEN } from './pip';
import { rivalBattleMarker } from './rivalTeams';
import { type Dir, emote, enter, leave } from './stage';

const N = 'narrator';
const done = (chapter: number) => `hub-chapter-${chapter}-done`;

interface BeatText {
  /** The side the rival walks in from. */
  from: Dir;
  /** Before the battle (the rival's reason to be here). */
  before: EventCmd[];
  win: EventCmd[];
  lose: EventCmd[];
  /** After the battle, either way. */
  after: EventCmd[];
  /** Championship lines keyed to this beat (`RivalBeat.champLines`). */
  champ: { pre: string[]; post: string[] };
}

function beat(rival: string, n: BeatNo, t: BeatText): StoryScene {
  const r = rivalId(rival);
  const script: EventCmd[] = [
    enter(rival, t.from, 4),
    ...t.before,
    battle(rivalBattleMarker(rival), 'rival', t.win, t.lose),
    ...t.after,
    regard(r, 1),
    ...(n === 1 ? [setFlag(`rival-${rival}-met`)] : []),
    leave(rival, 5),
  ];
  const gate = n === 1 ? 'true' : `rival-${rival}-beat-${n - 1}`;
  return scene(`rival-${rival}-beat-${n}`, 'roaming' as never, gate, script);
}

const BEATS: Record<string, Record<BeatNo, BeatText>> = {
  // Cassia, the prodigy: short declaratives, no questions until beat 3, "noted" for sorry.
  cassia: {
    1: {
      from: 'right',
      before: [
        emote('cassia', '…'),
        say('cassia', 'You. The new one from Meridian.'),
        say('cassia', 'One battle. Then I decide if I remember you.'),
        choose(['Let’s battle.', 'Is that a compliment?'], [[], [say('cassia', 'It is a test.')]]),
      ],
      win: [say('cassia', 'Noted. I will remember you.')],
      lose: [say('cassia', 'As expected. Train more. Then come back.')],
      after: [say('cassia', 'Next hall. Next crest. First place.')],
      champ: { pre: ['Winning proves everything.', 'So prove something.'], post: ['Noted.'] },
    },
    2: {
      from: 'up',
      before: [
        emote('cassia', '!'),
        say('cassia', 'Again. I have trained since last time.'),
        say('cassia', 'So have you. I can tell.'),
      ],
      win: [
        emote('cassia', '!'),
        say('cassia', 'I lost. That has never happened.'),
        say('cassia', 'Rematch. Not today. Soon.'),
      ],
      lose: [say('cassia', 'That was close.'), say('cassia', 'I have never said that before. Noted.')],
      after: [when(done(3), [say('cassia', 'I saw the rankings. I am above you. For now.')])],
      champ: { pre: ['You were close. Nobody gets close.'], post: ['Rematch. Soon.'] },
    },
    3: {
      from: 'left',
      before: [
        say(N, 'Cassia drills her lead Kindrel. It stumbles. She makes it go again.'),
        ask(
          'cassia',
          'What. You have something to say?',
          ['It needs to rest.', 'Battle me instead.'],
          [
            [emote('cassia', '…'), say('cassia', 'She’s tired. I know. I’m tired too.')],
            [say('cassia', 'Look at her first. Then ask me again.'), emote('cassia', '…')],
          ],
        ),
        say(N, 'Cassia lets her Kindrel sleep in the shade. Then she turns to you.'),
        say('cassia', 'Rested ones only. Is that fair?'),
      ],
      win: [say('cassia', 'Good. That was a real battle.')],
      lose: [say('cassia', 'We rest today. Tomorrow we win.')],
      after: [
        when(done(4), [say('cassia', 'I heard the professor’s story. No shortcuts. Not for me.')]),
        say('cassia', 'Thank you. For stopping me.'),
      ],
      champ: { pre: ['Rested. Ready. Go.'], post: ['Good season. I will be better.'] },
    },
  },
  // Theo, the researcher: hedges with numbers, polite, a little breathless.
  theo: {
    1: {
      from: 'left',
      before: [
        emote('theo', '!'),
        say('theo', 'Oh good, it’s you! I’m logging every battle I see this term.'),
        ask(
          'theo',
          'Yours would make it about forty percent more interesting. Battle?',
          ['Happy to help.', 'What do you log?'],
          [
            [say('theo', 'Wonderful. Hold still. Well, don’t. It’s a battle.')],
            [say('theo', 'Moves, turns, weather. And who wins. Mostly who wins.')],
          ],
        ),
      ],
      win: [say('theo', 'Fascinating. You switched at exactly the right moment.')],
      lose: [say('theo', 'Logged. You were closer than the numbers say.')],
      after: [
        when(PIP_OPENING_SEEN, [
          say('theo', 'The professor says Pip ate a little today. I logged that too.'),
        ]),
        say('theo', 'See you at the next symposium. I’ll bring charts.'),
      ],
      champ: { pre: ['For the data. Mostly.'], post: ['Logged. Thank you. Really.'] },
    },
    2: {
      from: 'down',
      before: [
        say('theo', 'Remember the paper the professor wouldn’t talk about?'),
        say('theo', 'I’ve read everything it cites. Every source says the same thing:'),
        say('theo', 'A Kindrel changes when it’s ready. Never sooner.'),
        ask(
          'theo',
          'Have you ever seen one change before it was ready?',
          ['I think Pip did.', 'Not yet.'],
          [
            [say('theo', 'Pip. Right. That’s the part that scares me.')],
            [say('theo', 'Me neither. I hope we never do. Battle? It helps me think.')],
          ],
        ),
      ],
      win: [say('theo', 'Seventy percent sure that was skill. The rest, also skill.')],
      lose: [say('theo', 'Huh. I won. I wasn’t even concentrating. Don’t log that.')],
      after: [when(done(2), [say('theo', 'And now the paper is stolen. Someone else read it too.')])],
      champ: { pre: ['I’ve read about you. Now I’ll check the sources.'], post: ['Citation needed. Yours.'] },
    },
    3: {
      from: 'right',
      before: [
        emote('theo', '?'),
        ask(
          'theo',
          'I have a theory about who stole the paper. Want it?',
          ['Go on.', 'Is it a good one?'],
          [[], [say('theo', 'About forty percent good. Which is a lot, for me.')]],
        ),
        say('theo', 'Someone who wanted the method. Someone who knew which drawer.'),
        say('theo', 'So: a student. Or the gardener. I’m about sixty percent wrong.'),
        say('theo', 'Battle me? I think better afterwards.'),
      ],
      win: [say('theo', 'Clearer already. Thank you.')],
      lose: [say('theo', 'Winning didn’t help. Losing usually does. Odd.')],
      after: [
        when(done(4), [
          say('theo', 'Strand. The professor’s old partner. He fits better than the gardener.'),
        ]),
      ],
      champ: { pre: ['I have a theory about this match.'], post: ['Theory wrong. Again. Good.'] },
    },
  },
  // Nadia, the idealist: says "we", asks her Kindrels first, never sneers.
  nadia: {
    1: {
      from: 'up',
      before: [
        say('nadia', 'Hi! Oh, a battle? Wait one moment. We ask first.'),
        emote('nadia', '?'),
        say(N, 'Nadia kneels and talks quietly to her Kindrels. They chirp back.'),
        emote('nadia', '!'),
        say('nadia', 'They said yes. They always say yes to you. Suspicious.'),
      ],
      win: [say('nadia', 'We had fun. That’s what matters. Also, you won.')],
      lose: [say('nadia', 'Good battle! They’re very proud of themselves.')],
      after: [when(PIP_OPENING_SEEN, [say('nadia', 'Tell the professor we’re all thinking of Pip.')])],
      champ: { pre: ['We asked. They want this one.'], post: ['We did well. So did you.'] },
    },
    2: {
      from: 'left',
      before: [
        say('nadia', 'Someone gave me a pamphlet. It says nobody should own a Kindrel.'),
        ask(
          'nadia',
          'A Kindrel that learns and chooses. Can you own that?',
          ['No. It’s a partner.', 'I’m not sure.'],
          [[say('nadia', 'That’s what we think too.')], [say('nadia', 'Me neither. We keep asking.')]],
        ),
        emote('nadia', '♥'),
        say('nadia', 'We chose this, though. Every battle. Let us show you.'),
      ],
      win: [say('nadia', 'See? They’re grinning. You can’t fake that.')],
      lose: [say('nadia', 'That was them, not me. I just cheered.')],
      after: [
        when(done(2), [say('nadia', 'The people at the gate gave it to me. They were kind, actually.')]),
      ],
      champ: { pre: ['We chose this.'], post: ['We’ll ask them about a rematch.'] },
    },
    3: {
      from: 'right',
      before: [
        emote('nadia', '…'),
        say('nadia', 'Sorry, I’m still cross. A Front member shouted at me in the square.'),
        say('nadia', 'He said battles are cruel. I said ask them. He wouldn’t.'),
        say('nadia', 'I’ll argue with them all day. I won’t quit, though.'),
        when(done(3), [say('nadia', 'Same as at the rankings ceremony. Same argument. Same answer.')]),
        say('nadia', 'Battle? They asked to. I checked.'),
      ],
      win: [say('nadia', 'Thank you. I feel like myself again.')],
      lose: [say('nadia', 'We needed that. Sorry. Thank you.')],
      after: [say('nadia', 'You can choose a fight without quitting one. Remember that.')],
      champ: { pre: ['I asked. They said yes. So did I.'], post: ['Good. Now we argue about it.'] },
    },
  },
  // Kasimir, the pragmatist: the rule, then the reason; says "fair".
  kasimir: {
    1: {
      from: 'left',
      before: [
        say('kasimir', 'Rule: a hall takes only Kindrels caught in its own region.'),
        say('kasimir', 'Reason: a crest should mean you know the land. Fair.'),
        choose(
          ['Good to know.', 'Do you ever relax?'],
          [
            [say('kasimir', 'Rule: share what you know. Reason: it costs nothing.')],
            [say('kasimir', 'Rule: no. Reason: I am joking. Sometimes.')],
          ],
        ),
        say('kasimir', 'A battle, by the book. Any Kindrels you like. This is not a hall.'),
      ],
      win: [say('kasimir', 'Fair. Entirely fair.')],
      lose: [say('kasimir', 'Write down what you saw. Memory bends.')],
      after: [],
      champ: { pre: ['Rule: a fair battle. Reason: there is no other kind.'], post: ['Fair.'] },
    },
    2: {
      from: 'down',
      before: [
        say('kasimir', 'My father runs a train depot at home. The trains are never late.'),
        say('kasimir', 'The Dominion keeps the roads safe. People sleep well there.'),
        ask(
          'kasimir',
          'Rules keep people safe. Do you agree?',
          ['Mostly.', 'If they have reasons.'],
          [[say('kasimir', 'Mostly. A fair answer.')], [say('kasimir', 'Reasons. Yes. I always give mine.')]],
        ),
      ],
      win: [say('kasimir', 'Fair. You read my plan like a timetable.')],
      lose: [say('kasimir', 'On time. Like the trains.')],
      after: [say('kasimir', 'Come and see the depot one day. I will show you the clocks.')],
      champ: { pre: ['On time, as always.'], post: ['Fair. I will study this.'] },
    },
    3: {
      from: 'up',
      before: [
        emote('kasimir', '…'),
        say('kasimir', 'A letter from home. The lottery has widened. Nobody will say why.'),
        say('kasimir', 'Rule: the Ministry explains. Reason: I cannot find the reason.'),
        when(done(4), [say('kasimir', 'The notice is for my own family. Our Kindrels. My sister’s too.')]),
        say('kasimir', 'Battle me. I need to think about something fair.'),
      ],
      win: [say('kasimir', 'I battled badly. I know. Thank you for not saying so.')],
      lose: [say('kasimir', 'I won, and I was not even there. Strange.')],
      after: [say('kasimir', 'Someone should ask why. I think it will be me.')],
      champ: { pre: ['I am here. Mostly.'], post: ['Fair. Thank you.'] },
    },
  },
  // Rafe, the underdog: jokes at his own expense, counts small wins out loud.
  rafe: {
    1: {
      from: 'right',
      before: [
        emote('rafe', '!'),
        say('rafe', 'Hey! Classmate! Need someone to beat? I’m very available.'),
        say('rafe', 'My Kindrels are new. I’m new. We’re all new together.'),
      ],
      win: [say('rafe', 'Ha! Okay. Lost. Writing down why.')],
      lose: [say('rafe', 'Wait, I won? Writing that down. Twice.')],
      after: [say('rafe', 'Every day a bit better. That’s the whole plan.')],
      champ: { pre: ['Okay. Okay okay okay. Let’s go!'], post: ['Writing that down. All of it.'] },
    },
    2: {
      from: 'left',
      before: [
        emote('rafe', '♥'),
        say('rafe', 'Guess who won a hall crest? On the fourth try!'),
        ask(
          'rafe',
          'Fourth! But was it luck? Help me find out?',
          ['Let’s find out.', 'It wasn’t luck.'],
          [[], [say('rafe', 'Thanks. Let’s check anyway.')]],
        ),
      ],
      win: [say('rafe', 'Not luck, then. Mostly not luck. Some luck.')],
      lose: [say('rafe', 'Not luck! Okay. Okay okay.')],
      after: [say('rafe', 'Small wins. I count every one.')],
      champ: { pre: ['Fourth try’s the charm.'], post: ['Still counting the small wins.'] },
    },
    3: {
      from: 'down',
      before: [
        say('rafe', 'I beat Cassia in a bracket. Cassia! I don’t know what to do with my hands.'),
        say('rafe', 'So. You and me. As equals, this time.'),
      ],
      win: [say('rafe', 'Close. Really close. I’ll take close.')],
      lose: [emote('rafe', '!'), say('rafe', 'I won. Against you. Equals, then.')],
      after: [say('rafe', 'Thanks for battling me like it mattered.')],
      champ: { pre: ['Equals. Let’s go.'], post: ['Every day a bit better.'] },
    },
  },
};

const ORDER = ['cassia', 'theo', 'nadia', 'kasimir', 'rafe'] as const;

/** The fifteen beat scenes, rival by rival. */
export const RIVAL_BEAT_SCENES: readonly StoryScene[] = ORDER.flatMap((r) =>
  ([1, 2, 3] as const).map((n) => beat(r, n, (BEATS[r] as Record<BeatNo, BeatText>)[n])),
);

/** The beats for the story data (`StoryData.rivalBeats`). */
export const RIVAL_BEATS: readonly RivalBeat[] = ORDER.flatMap((r) =>
  ([1, 2, 3] as const).map((n) => {
    const t = (BEATS[r] as Record<BeatNo, BeatText>)[n];
    return {
      rivalId: rivalId(r),
      beat: n,
      sceneId: (RIVAL_BEAT_SCENES.find((s) => s.id === `rival-${r}-beat-${n}`) as StoryScene).id,
      champLines: { pre: [...t.champ.pre], post: [...t.champ.post] },
    };
  }),
);
