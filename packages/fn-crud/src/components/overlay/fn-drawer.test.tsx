import { createSSRApp } from "vue";
import { renderToString, type SSRContext } from "vue/server-renderer";
import { expect, it } from "vitest";
import FnConfigProvider from "../provider/fn-config-provider.vue";
import FnDrawer from "./fn-drawer.vue";

it("抽屉挂载到最近的 Provider 浮层容器", async () => {
  const context: SSRContext = {};
  const app = createSSRApp(() => (
    <FnConfigProvider>
      <FnDrawer open title="抽屉">
        抽屉内容
      </FnDrawer>
    </FnConfigProvider>
  ));
  const html = await renderToString(app, context);
  const target = html.match(/<div[^>]*id="([^"]+)"[^>]*class="fn-config-provider-overlays"/)?.[1];

  expect(target).toBeTruthy();
  expect(Object.keys(context.teleports ?? {})).toContain(`[id="${target}"]`);
  expect(context.teleports?.[`[id="${target}"]`]).toContain('class="fn-drawer-mask"');
});
