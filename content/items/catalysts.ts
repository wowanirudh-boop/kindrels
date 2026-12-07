/**
 * Evolution catalysts (creatures-progression draft §3.5; world-regions draft §3.7). An edge's
 * `catalyst` condition names one; it is consumed when the Kindrel evolves. Catalysts come from
 * excavation, rewards and Artificer crafting. The astra catalysts are the "Astra stones" of the
 * excavation tables. Which edge uses which catalyst is the family data's choice.
 */
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

const cat = (id: string, name: string, what: string) =>
  item('catalyst', id, name, `A catalyst for evolution: ${what}. Used up when a Kindrel evolves with it.`);

export const CATALYSTS = defineContent('item', ITEM_PROVENANCE, [
  cat('kindling-core', 'Kindling Core', 'a coal that never cools'),
  cat('brine-pearl', 'Brine Pearl', 'a pearl from deep salt water'),
  cat('verdant-seed', 'Verdant Seed', 'a seed that sprouts in the hand'),
  cat('thunder-quartz', 'Thunder Quartz', 'quartz that crackles when touched'),
  cat('rime-crystal', 'Rime Crystal', 'ice that does not melt'),
  cat('gloam-feather', 'Gloam Feather', 'a feather that drinks the light'),
  cat('halo-prism', 'Halo Prism', 'a prism that throws rings of light'),
  cat('wyrmhide-flake', 'Wyrmhide Flake', 'a shed flake of old scale'),
  cat('echo-shell', 'Echo Shell', 'a shell that hums back what it hears'),
  cat('growth-knot', 'Growth Knot', 'a knot of living wood that urges change'),
  cat('starfall-shard', 'Starfall Shard', 'an astra stone fallen from the sky'),
  cat('comet-fragment', 'Comet Fragment', 'an astra stone with a frozen tail'),
  cat('nebula-glass', 'Nebula Glass', 'an astra stone clouded with colour'),
]);
