import axios, { type AxiosRequestConfig } from "axios";

export const httpClient = axios.create({
  headers: { "Content-Type": "application/json" },
});

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const endpoint = `${config.method?.toUpperCase() ?? "GET"} ${config.url}`;
  const isMock = config.url?.startsWith("/mock/");
  if (isMock) console.log(`[CRUD Mock] 请求 ${endpoint}`, { params: config.params, data: config.data });
  const response = await httpClient.request<ApiResponse<T>>(config);
  if (isMock) console.log(`[CRUD Mock] 响应 ${endpoint}`, response.data);
  if (response.data.code !== 0) {
    throw new Error(response.data.message || (isMock ? "Mock 请求失败" : "请求失败"));
  }
  return response.data.data;
}
