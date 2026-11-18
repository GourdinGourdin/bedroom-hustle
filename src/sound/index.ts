/**
 * Sound: the background music (on unless the player turns it off) and the
 * sound effects (switched off for now, see `SOUND_ENABLED`), all made with
 * the Web Audio API, each with its own switch remembered apart from the save.
 */
export { MuteButton } from "./MuteButton";
export { MusicButton } from "./MusicButton";
export { useSoundEffects } from "./useSoundEffects";
export { audioContext, isMuted, play, setMuted, MUTE_KEY } from "./sound";
export type { SoundEffect } from "./sound";
export { isMusicOn, musicStatus, renderMusic, setMusicOn, MUSIC_KEY } from "./music";
