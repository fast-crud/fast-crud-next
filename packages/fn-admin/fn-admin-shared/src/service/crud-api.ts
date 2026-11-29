import type { FnTablePageQuery, FnTablePageResult } from "@fast-crud/fast-crud-next";
import { request } from "./http";

export function createCrudApi<Row>(name: string) {
  const path = `/mock/${name}`;
  return {
    pageRequest: (query: FnTablePageQuery) =>
      request<FnTablePageResult<Row>>({
        method: "get",
        url: `${path}/page`,
        data: { ...query, sort: query.sort || { prop: "", asc: true } },
      }),
    addRequest: (form: Record<string, any>) => request({ method: "post", url: `${path}/add`, data: form }),
    editRequest: (form: Record<string, any>) => request({ method: "post", url: `${path}/update`, data: form }),
    delRequest: (id: string | number) => request({ method: "post", url: `${path}/delete`, params: { id }, data: {} }),
    batchDelRequest: (ids: string[]) => request({ method: "post", url: `${path}/batchDelete`, data: { ids } }),
    custom: <Result>(endpoint: string, data: unknown) => request<Result>({ method: "post", url: `${path}/${endpoint}`, data }),
  };
}
