[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / writeFileIfChanged

# Function: writeFileIfChanged()

> **writeFileIfChanged**(`filePath`, `content`): `boolean`

Defined in: [auto-assets/index.ts:326](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L326)

内容有变化才写盘，并以临时文件 + `rename` 原子替换目标文件

生成物可能被 IDE 与 watcher 同时读取，先写临时文件再 `rename` 可避免读到半截内容；写入失败时清理临时文件。

## Parameters

### filePath

`string`

目标文件绝对路径

### content

`string`

目标内容

## Returns

`boolean`

实际写盘返回 `true`，内容相同返回 `false`

## Example

```ts
writeFileIfChanged("/project/src/types/auto-assets.d.ts", "declare type AssetsPath = never;\n");
// 首次写入返回 true；内容不变时再次调用返回 false
```
