/**
 * Quarrytown's store (track TOWNLIFE-iron-capital): a tall, narrow adobe shop. Crates of blasting
 * caps and lamp oil by the back wall, the counter across the middle, and the ration chalkboard by
 * the door, where the price of water is written larger than anything else.
 */
import { defineArea } from '../../../_lib';
import { store } from './interiors';

export const AREA = defineArea(
  store({
    town: 'quarrytown',
    name: 'Quarrytown',
    rows: [
      'AAAAAAAAAAA',
      'AAAAAAAAAAA',
      'AxxvvvvvSSA',
      'AvvvvvvvvvA',
      'AkkkvkkkvvA',
      'AvvvvvvvvvA',
      'ASvvvvvvxxA',
      'ASvvvvvvvvA',
      'AvvvvvvvvvA',
      'AAAAADAAAAA',
    ],
    clerk: { x: 4, y: 4 },
    shopper: { x: 7, y: 6, facing: 'up' },
    regular: { x: 2, y: 7, facing: 'right' },
    signs: [
      { id: 'notice', x: 9, y: 3, text: 'Orbs to catch with, salves to heal, charms to hold.' },
      {
        id: 'ration-board',
        x: 1,
        y: 8,
        text: 'Chalked by the door: “Lamp oil, dear. Water, dearer. Credit for the night crew.”',
      },
    ],
    legend: {
      A: { tile: 'adobe-house', flags: ['SOLID'], color: 0xb8875a },
      v: { tile: 'paving', color: 0xc0aa88 },
    },
  }),
);
