/**
 * What the world systems show the player: dialogue, choices and short notices. The overworld
 * passes the UI kit's text box (`kitUi.ts`); tests pass a recorder.
 */
/** How a choice is asked. */
export interface ChooseOptions {
  /**
   * A lasting choice (FIX3b): it is not answered by the same burst of Confirm presses that hurried
   * the lines before it. The kit's text box holds keyboard Confirm back until the player pauses.
   */
  guard?: boolean;
  /** The option the focus starts on (default the first). */
  initial?: number;
  /** Shows the question at once, without typing it out (a list the player has just seen). */
  instant?: boolean;
}

export interface WorldUi {
  say(speaker: string | undefined, lines: readonly string[]): Promise<void>;
  /** `cancel`: the option Cancel (Esc, B) picks, e.g. a "Done" or "Back"; without it Cancel does nothing. */
  choose(
    speaker: string | undefined,
    lines: readonly string[],
    options: readonly string[],
    cancel?: number,
    o?: ChooseOptions,
  ): Promise<number>;
  toast(text: string): void;
  dispose?(): void;
}
