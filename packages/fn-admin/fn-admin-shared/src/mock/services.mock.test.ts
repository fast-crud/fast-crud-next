import { describe, expect, it, vi } from "vitest";
import { registerMockModules } from "./index";
import mockUtil from "./base";
import { request } from "../service/http";
import { createCrudApi } from "../service/crud-api";

type ServiceRecord = { id: number; owner: string };
const api = createCrudApi<ServiceRecord>("FnAdminRequestMock");

describe("axios mock adapter CRUD endpoints", () => {
  it("uses the mock response message for business errors", async () => {
    const path = "/mock/TestResponseMessage";
    registerMockModules({
      test: {
        default: [{ path, handle: () => ({ code: 1, message: "业务请求失败", data: null }) }],
      },
    });

    await expect(request({ url: path })).rejects.toThrow("业务请求失败");
  });

  it("deletes the selected IDs when batch delete receives the request array", async () => {
    const routes = mockUtil.buildMock({ name: "BatchDeleteTest", idGenerator: 0, list: [{ name: "record" }], copyTimes: 1 });
    const batchDelete = routes.find((route: { path: string }) => route.path.endsWith("/batchDelete"))!;
    const page = routes.find((route: { path: string }) => route.path.endsWith("/page"))!;

    await batchDelete.handle({ body: { ids: ["1", "2"] }, params: {} });
    const result = page.handle({ body: { page: { offset: 0, limit: 20 } }, params: {} });

    expect(result.data.total).toBe(3);
    expect(result.data.records.map((record: { id: number }) => record.id)).toEqual([3, 4, 5]);
  });

  it("pages and filters records through the shared mock routes", async () => {
    const result = await request<{ records: ServiceRecord[]; total: number }>({
      method: "get",
      url: "/mock/FnAdminRequestMock/page",
      data: { page: { offset: 0, limit: 5 }, query: { owner: "平台组" } },
    });

    expect(result.total).toBeGreaterThan(0);
    expect(result.total).toBe(22);
    expect(result.records).toHaveLength(5);
    expect(result.records.every((record) => record.owner === "平台组")).toBe(true);
  });

  it("adds, updates, and deletes a record through the copied buildMock routes", async () => {
    const added = await request<ServiceRecord>({ method: "post", url: "/mock/FnAdminRequestMock/add", data: { name: "接口 mock 测试", owner: "平台组" } });
    await request({ method: "post", url: "/mock/FnAdminRequestMock/update", data: { id: added.id, status: "运行中" } });
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    try {
      const deletion = api.delRequest(added.id);
      expect(log).toHaveBeenCalledWith("[CRUD Mock] 请求 POST /mock/FnAdminRequestMock/delete", {
        params: { id: added.id },
        data: {},
      });
      const result = await deletion;
      expect(log).toHaveBeenCalledWith("[CRUD Mock] 响应 POST /mock/FnAdminRequestMock/delete", {
        code: 0,
        message: "success",
        data: result,
      });
    } finally {
      log.mockRestore();
    }

    const page = await request<{ records: ServiceRecord[]; total: number }>({
      method: "get",
      url: "/mock/FnAdminRequestMock/page",
      data: { page: { offset: 0, limit: 20 }, query: { name: "接口 mock 测试" } },
    });
    expect(page.total).toBe(0);
  });
});
