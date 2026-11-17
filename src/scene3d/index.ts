/**
 * The shared 3D kit. Stage views are built from it so every scene shares one
 * look: see the hand-over note in
 * `.scratch/six-stages-3d/issues/03-3d-kit-interface-and-room.md`.
 */
export { Builder, COLORS, GIG_COLORS, LiveTexture, Limb, TEXTURE_FONT, W, canvasTexture, disposeTree, glow, mat, plankTexture, printed, svgTexture, unlit, wallTexture } from "./core";
export type { MatOptions, V3 } from "./core";
export { Rebuildable, SceneHost, keepInLight } from "./host";
export type { CameraOptions, CameraShot, FrameInfo, LightOptions, RoomBounds, SceneHostOptions, SceneLabel } from "./host";
export { HERO, bot, chair, desk, floorLamp, keyboard, lookFor, monitor, person, plant, rack, roomShell } from "./pieces";
export type { Cell, DeskOptions, Look, MonitorOptions, PersonPiece, Piece, RackOptions, RoomShellOptions } from "./pieces";
export { effectiveQuality, getQualitySetting, setQualitySetting, useQuality } from "./quality";
export type { Quality, QualitySetting } from "./quality";
export { QualityControl, Scene3D } from "./Scene3D";
export type { Scene3DProps, SceneUpdate } from "./Scene3D";
export { distribute, hiddenCount } from "./slots";
