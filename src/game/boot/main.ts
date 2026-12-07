import '@fontsource/fredoka/600.css';
import '@fontsource/nunito/400.css';
import Phaser from 'phaser';
import { BootScene } from './BootScene';

/** Entry point. Later tracks replace the boot scene with the real scene flow. */
export const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#10141c',
  scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
  scene: [BootScene],
});

// The UI kit gallery, for review and screenshots: ?scene=gallery (track T5).
if (new URLSearchParams(location.search).get('scene') === 'gallery')
  void import('../ui/kit/gallery/gallery').then((m) => m.mountGallery(document.body));

// Engine fixtures for the overworld browser tests (track T6): `?scene=world-fixture`.
const params = new URLSearchParams(window.location.search);
if (params.get('scene') === 'world-fixture')
  void import('../world/fixtureEntry').then((m) => m.startWorldFixture(game, params));
