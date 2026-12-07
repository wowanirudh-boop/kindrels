/**
 * First Wilds' minor speakers: people who are not major characters (bible §10: they need no
 * cast file, only a voice note in the scene track's folder). Major characters (Brae, Kael,
 * Strand, Ness, Hale, Ashdown, the rivals) come from content/story/cast. Ids match the region's
 * NPC objects where one exists (`nest-watcher` excepted: the warden at the nest is Order staff).
 */
import { speakerId } from '../../../../src/contracts/ids';
import type { SpeakerDef } from '../../../../src/contracts/story';

export const FIRST_WILDS_SPEAKERS: readonly SpeakerDef[] = [
  {
    id: speakerId('nest-warden'),
    name: 'Nest warden',
    portrait: 'portrait/nest-warden',
    voiceNote:
      'An Order warden posted at the First Nest. Young, watchful, speaks in reports; reveres the Steward and the hatchlings about equally.',
  },
  {
    id: speakerId('fossil-warden'),
    name: 'Fossil warden',
    portrait: 'portrait/fossil-warden',
    voiceNote:
      'The Order’s warden of the Fossil Cliffs. Old, dusty, precise; names every layer as if it were a relative. Angry about the new cut, never loud.',
  },
  {
    id: speakerId('commander-vell'),
    name: 'Commander Vell',
    portrait: 'portrait/commander-vell',
    voiceNote:
      'An Iron Fleet commander. Polite, by the book, says "please" while requisitioning. Respects Kasimir’s rule-citing and is annoyed that he respects it.',
  },
  {
    id: speakerId('commander-hask'),
    name: 'Commander Hask',
    portrait: 'portrait/commander-hask',
    voiceNote:
      'An Iron Fleet commander. Dry and formal, says "kindly" a great deal. Believes in Rootstock because Kael does; never threatens, states facts.',
  },
  {
    id: speakerId('commander-orlo'),
    name: 'Commander Orlo',
    portrait: 'portrait/commander-orlo',
    voiceNote:
      'The fleet’s senior commander at the origin tree. Few words, soldier’s honesty; concedes a lost line at once and without spite.',
  },
  {
    id: speakerId('arena-marshal'),
    name: 'Arena marshal',
    portrait: 'portrait/arena-marshal',
    voiceNote:
      'The World Arena’s marshal: ceremonial, booming, delighted that the oldest arena in the world finally has a crowd.',
  },
  {
    id: speakerId('mirror-lake-keeper'),
    name: 'Lake keeper',
    portrait: 'portrait/mirror-lake-keeper',
    voiceNote:
      'Keeps the Mirror Lake lamps. Talks about the sky and the ice in the same breath; superstitious and cheerful about it.',
  },
  {
    id: speakerId('reedmouth-keeper'),
    name: 'Reedmouth keeper',
    portrait: 'portrait/reedmouth-keeper',
    voiceNote:
      'Harbour keeper at Reedmouth. Wry, practical, counts in boats. Never says anything nice about the fleet, or anything rude.',
  },
  {
    id: speakerId('rootgather-keeper'),
    name: 'Rootgather keeper',
    portrait: 'portrait/rootgather-keeper',
    voiceNote:
      'An elder of the forest village. Soft-voiced, listens to the roots, trusts the Order more than anyone outside the Wilds.',
  },
];
