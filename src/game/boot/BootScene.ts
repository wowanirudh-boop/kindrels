import Phaser from 'phaser';

/** Keeps Phaser running under the DOM title until gameplay starts. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }
}
