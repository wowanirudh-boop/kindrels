import Phaser from 'phaser';
import { GAME_TITLE } from '../../contracts/meta';

/** Placeholder title card that proves the build and the renderer work. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    const draw = () => {
      this.children.removeAll(true);
      const { width, height } = this.scale;
      this.add
        .text(width / 2, height / 2, GAME_TITLE, {
          fontFamily: 'Fredoka, sans-serif',
          fontSize: `${Math.round(Math.min(width, height) / 12)}px`,
          color: '#f4efe6',
        })
        .setOrigin(0.5);
    };
    draw();
    this.scale.on('resize', draw);
    // Canvas text does not re-render when a web font arrives, so redraw once it has loaded.
    void document.fonts.load('600 32px Fredoka').then(draw, () => undefined);
  }
}
