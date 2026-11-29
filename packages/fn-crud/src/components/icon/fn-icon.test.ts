import { Trash2 } from "@lucide/vue";
import { addIcon } from "@iconify/vue";
import { expect, it, vi } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import FnIcon from "./fn-icon.vue";
import FnButton from "../button/fn-button.vue";

it.each([
  [undefined, "1em"],
  [16, "16"],
  ["1.25em", "1.25em"],
] as const)("renders size %s without a Vue prop warning", async (size, expected) => {
  const app = createSSRApp(() => h(FnIcon, { icon: Trash2, size }));
  const warnHandler = vi.fn();
  app.config.warnHandler = warnHandler;

  const html = await renderToString(app);

  expect(html).toContain(`width="${expected}"`);
  expect(html).toContain(`height="${expected}"`);
  expect(warnHandler).not.toHaveBeenCalled();
});

it("renders a registered Vue icon by name", async () => {
  const app = createSSRApp(() => h(FnIcon, { icon: "demo-trash" }));
  app.component("DemoTrash", Trash2);

  expect(await renderToString(app)).toContain("lucide-trash-2");
});

it("references an Iconfont SVG symbol and preserves size and wrapper attributes", async () => {
  const app = createSSRApp(() => h(FnIcon, { icon: "svg:icon-download", size: 20, class: "demo-icon" }));
  const html = await renderToString(app);

  expect(html).toContain('class="fn-icon demo-icon"');
  expect(html).toContain('style="width:20px;height:20px;"');
  expect(html).toContain('<use href="#icon-download"');
});

it("renders no icon for an unregistered component name", async () => {
  const app = createSSRApp(() => h(FnIcon, { icon: "MissingIcon" }));

  expect(await renderToString(app)).not.toContain("MissingIcon");
});

it("uses the same icon syntax on buttons", async () => {
  const app = createSSRApp(() => h(FnButton, { icon: "svg:icon-download", text: "下载" }));

  expect(await renderToString(app)).toContain('<use href="#icon-download"');
});

it("passes a library-qualified name to Iconify", async () => {
  addIcon("mdi:home", { body: '<path d="M1 1h14v14H1z"/>', width: 16, height: 16 });
  const app = createSSRApp(() => h(FnIcon, { icon: "mdi:home", size: 18 }));
  const html = await renderToString(app);

  expect(html).toContain('<path d="M1 1h14v14H1z"/>');
  expect(html).toContain("18px");
});

it.each(["http", "https"])("renders a %s image URL with its original path and query", async (protocol) => {
  const icon = `${protocol}://example.com/icons/download.svg?variant=dark&size=2`;
  const app = createSSRApp(() => h(FnIcon, { icon, size: "1.25em" }));
  const html = await renderToString(app);

  expect(html).toContain('<img class="fn-icon-image" src="' + icon.replace("&", "&amp;") + '"');
  expect(html).toContain("width:1.25em;height:1.25em");
});
