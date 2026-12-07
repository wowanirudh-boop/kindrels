/**
 * The creature-art runtime at app boot. The form-art manifest decodes once and the game's bakery
 * is created as soon as the renderer is ready, so scenes that show creatures (the battle view,
 * the party and dex screens) find both in place and only load the family art they need.
 */
import Phaser from 'phaser';
import { gameArtManifest } from './bake/library';
import { bakeryFor } from './bake/phaser';

/** Decodes the manifest and creates the bakery of `game`; family art stays lazy. Returns the form count. */
export function installArtRuntime(game: Phaser.Game): number {
  const forms = gameArtManifest().forms.size;
  if (game.isBooted) bakeryFor(game.textures);
  else game.events.once(Phaser.Core.Events.READY, () => bakeryFor(game.textures));
  return forms;
}
