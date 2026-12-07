/**
 * What the world systems show the player: dialogue, choices and short notices. The overworld
 * passes the UI kit's text box (`kitUi.ts`); tests pass a recorder.
 */
export interface WorldUi {
  say(speaker: string | undefined, lines: readonly string[]): Promise<void>;
  choose(speaker: string | undefined, lines: readonly string[], options: readonly string[]): Promise<number>;
  toast(text: string): void;
  dispose?(): void;
}
