/**
 * 资源类型生成默认纳入的文件扩展名白名单（小写、不含点）
 *
 * @example
 * ```ts
 * DEFAULT_ASSET_EXTENSIONS.includes("png"); // true
 * DEFAULT_ASSET_EXTENSIONS.includes(".png"); // false
 * ```
 */
export const DEFAULT_ASSET_EXTENSIONS: readonly string[] = [
  // 图片
  "apng",
  "bmp",
  "png",
  "jpg",
  "jpeg",
  "jfif",
  "pjpeg",
  "pjp",
  "gif",
  "svg",
  "ico",
  "webp",
  "avif",
  "cur",
  "jxl",
  // 音视频
  "mp4",
  "webm",
  "ogg",
  "mp3",
  "wav",
  "flac",
  "aac",
  "opus",
  "mov",
  "m4a",
  "vtt",
  // 字体
  "woff",
  "woff2",
  "eot",
  "ttf",
  "otf",
  // 其他
  "webmanifest",
  "pdf",
  "txt",
];

/**
 * 资源目录默认值，相对 Vite 项目根
 *
 * @example
 * ```ts
 * DEFAULT_AUTO_ASSETS_DIR; // "src/assets"
 * ```
 */
export const DEFAULT_AUTO_ASSETS_DIR = "src/assets";

/**
 * 资源类型声明文件默认路径，相对 Vite 项目根
 *
 * @example
 * ```ts
 * DEFAULT_AUTO_ASSETS_DTS; // "src/types/auto-assets.d.ts"
 * ```
 */
export const DEFAULT_AUTO_ASSETS_DTS = "src/types/auto-assets.d.ts";

/**
 * 虚拟资源模块默认 id
 *
 * @example
 * ```ts
 * DEFAULT_AUTO_ASSETS_VIRTUAL_ID; // "virtual:assets"
 * ```
 */
export const DEFAULT_AUTO_ASSETS_VIRTUAL_ID = "virtual:assets";

/**
 * 资源路径联合类型默认名称
 *
 * @example
 * ```ts
 * DEFAULT_ASSET_TYPE_NAME; // "AssetsPath"
 * ```
 */
export const DEFAULT_ASSET_TYPE_NAME = "AssetsPath";
