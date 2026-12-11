import type { AlovaGenerics } from "alova";
import type { BeforeRequestHandler as ReactBeforeRequestHandler } from "@pawover/kit-hooks/alova-react";
import type { BeforeRequestHandler as VueBeforeRequestHandler } from "@pawover/kit-hooks/alova-vue";

// @ts-expect-error — useRequestGeneration 只从 alova-generation/vue 导出
import { useRequestGeneration as useRequestGenerationFromGeneration } from "@pawover/kit-hooks/alova-generation";

// @ts-expect-error — alova-vue 不再导出 useRequestGeneration
import { useRequestGeneration as useRequestGenerationFromVue } from "@pawover/kit-hooks/alova-vue";

interface Row {
  id: number;
}

type TestGenerics = AlovaGenerics<Row, Row>;

declare const reactBeforeRequest: ReactBeforeRequestHandler<TestGenerics, [number]>;
declare const vueBeforeRequest: VueBeforeRequestHandler<TestGenerics, [number]>;

// 合法用法脚手架：两个入口都导出 BeforeRequestHandler
reactBeforeRequest;
vueBeforeRequest;
void useRequestGenerationFromGeneration;
void useRequestGenerationFromVue;

// @ts-expect-error — BeforeRequestHandler 返回 void，不是 number
const badReactBeforeRequest: number = reactBeforeRequest({} as never);

// @ts-expect-error — BeforeRequestHandler 只接收请求上下文，不接受字符串
vueBeforeRequest("context");
