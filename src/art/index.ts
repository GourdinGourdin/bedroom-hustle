/**
 * Shared pixel-art tools for every stage: the palette, sprites as data,
 * turning them into PixiJS textures or panel images, the isometric helper,
 * the scene host and the shell's own icons.
 */
export { PALETTE, paletteColor, applyPaletteToCss } from "./palette";
export type { PaletteKey } from "./palette";
export {
  DEFAULT_LEGEND,
  makeSprite,
  mirrorSprite,
  recolorSprite,
  spriteCanvas,
  spriteDataUrl,
  spriteHeight,
  spriteTexture,
  spriteWidth,
} from "./sprite";
export type { PixelSprite } from "./sprite";
export { createIso } from "./iso";
export type { Iso } from "./iso";
export { PixelScene } from "./PixelScene";
export type { PixelSceneProps, SceneContext, SceneFrame, SceneUpdate } from "./PixelScene";
export { PixelIcon } from "./PixelIcon";
export type { PixelIconProps } from "./PixelIcon";
export * from "./icons";
