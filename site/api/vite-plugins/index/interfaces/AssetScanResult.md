[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / AssetScanResult

# Interface: AssetScanResult

Defined in: [auto-assets/index.ts:68](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L68)

一次资源扫描的结果，路径均相对资源目录、使用 POSIX 分隔符且无前导 `/`

## Example

```ts
const result: AssetScanResult = { paths: ["logo.svg"], excluded: [], unsupported: [], duplicates: [] };
```

## Extended by

- [`AssetSyncResult`](AssetSyncResult.md)

## Properties

### duplicates

> **duplicates**: `string`[]

Defined in: [auto-assets/index.ts:76](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L76)

NFC 归一化后重名、被丢弃的资源说明

***

### excluded

> **excluded**: `string`[]

Defined in: [auto-assets/index.ts:72](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L72)

命中白名单但路径非法、被排除的资源

***

### paths

> **paths**: `string`[]

Defined in: [auto-assets/index.ts:70](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L70)

可纳入类型的资源，已归一化为 NFC

***

### unsupported

> **unsupported**: `string`[]

Defined in: [auto-assets/index.ts:74](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L74)

白名单外扩展名、未纳入类型的资源
