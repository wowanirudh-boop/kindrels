import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import Phaser from 'phaser';
import { getAudio } from '../../platform/audio';
import { getInput } from '../../platform/input';
import { installArtRuntime } from '../art/boot';
import { installUiSounds } from '../audio';
import { BootScene } from './BootScene';
import { RENDER_OPTIONS } from './renderOptions';

/** Entry point. Later tracks replace the boot scene with the real scene flow. */
export const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#10141c',
  ...RENDER_OPTIONS,
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  scene: [BootScene],
});

// Window-level services start with the page, so no scene owns them (held keys, audio unlock).
getInput();
getAudio();
// Menu move, confirm and cancel sounds for every DOM menu (track A1).
installUiSounds();
// The creature-art runtime: manifest decoded, bakery ready; family art loads when a scene asks.
installArtRuntime(game);

// Test-only scene state for the browser checks: ?test=1 (track T18).
if (__TEST_HOOKS__ && new URLSearchParams(location.search).has('test'))
  void import('../testApi').then((m) => m.installTestApi(game));

// The UI kit gallery, for review and screenshots: ?scene=gallery (track T5).
if (new URLSearchParams(location.search).get('scene') === 'gallery')
  void import('../ui/kit/gallery/gallery').then((m) => m.mountGallery(document.body));

// Engine fixtures for the overworld browser tests (track T6): `?scene=world-fixture`.
const params = new URLSearchParams(window.location.search);
if (__TEST_HOOKS__ && params.get('scene') === 'world-fixture')
  void import('../world/fixtureEntry').then((m) => m.startWorldFixture(game, params));

// The battle view on a fixture battle (track T17): `?scene=battle-fixture`.
if (__TEST_HOOKS__ && params.get('scene') === 'battle-fixture')
  void import('../battle/fixtureEntry').then((m) => m.startBattleFixture(game, params));
// The playable game (track I4): the title, then the slice loop. The default entry; also `?scene=play`.
const sceneParam = params.get('scene');
if (sceneParam === null || sceneParam === 'play')
  void import('./title').then((m) => m.mountTitle(game, params));
// The Tidewater slice walk-through with a fake battle launcher (track T21): `?scene=slice`.
if (params.get('scene') === 'slice')
  void import('../world/sliceEntry').then((m) => m.startSlice(game, params));
// The title, team, Kindrel and shell screens (track T20): `?scene=shell`.
if (params.get('scene') === 'shell')
  void import('../ui/screens/entry').then((m) => m.startShell(game, params));
