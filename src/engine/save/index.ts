export {
  checksumOf,
  type DecodeError,
  type DecodeErrorKind,
  type DecodeResult,
  decode,
  type EnvelopeHeader,
  encode,
  migrateSlice,
  newGame,
  type RawSlice,
  SAVE_FILE_EXTENSION,
  SAVE_FORMAT,
  SAVE_SCHEMA,
  type SaveGame,
  type SaveNote,
  SaveValidationError,
  sliceHandle,
} from './envelope';
export { type AnySlice, checkSlice, createSliceRegistry, type SliceRegistry } from './registry';
export type { SaveStorage } from './storage';
export { backupKey, slotKey } from './storage';
export {
  createSaveSystem,
  type LoadResult,
  type LoadSource,
  type SaveSystem,
  type SaveSystemOptions,
} from './store';
export { isKindrelUid, KINDREL_UID_PATTERN, mintKindrelUid } from './uid';
