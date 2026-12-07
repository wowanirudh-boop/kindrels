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
