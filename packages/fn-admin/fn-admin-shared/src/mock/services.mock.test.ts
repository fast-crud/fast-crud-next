import { describe, expect, it, vi } from 'vitest'
import './index'
import mockUtil from './base'
import { createCrudApi } from './crud-api'
import { requestMock } from './http'
import type { ServiceRecord } from './types'

describe('axios mock adapter CRUD endpoints', () => {
  it('deletes the selected IDs when batch delete receives the request array', async () => {
    const routes = mockUtil.buildMock({ name: 'BatchDeleteTest', idGenerator: 0, list: [{ name: 'record' }], copyTimes: 1 })
    const batchDelete = routes.find((route: { path: string }) => route.path.endsWith('/batchDelete'))!
    const page = routes.find((route: { path: string }) => route.path.endsWith('/page'))!

    await batchDelete.handle({ body: { ids: ['1', '2'] }, params: {} })
    const result = page.handle({ body: { page: { offset: 0, limit: 20 } }, params: {} })

    expect(result.data.total).toBe(3)
    expect(result.data.records.map((record: { id: number }) => record.id)).toEqual([3, 4, 5])
  })

  it('pages and filters records through the shared mock routes', async () => {
    const result = await requestMock<{ records: ServiceRecord[]; total: number }>({
      method: 'get',
      url: '/mock/FnCrudServices/page',
      data: { page: { offset: 0, limit: 5 }, query: { owner: '平台组' } },
    })

    expect(result.total).toBeGreaterThan(0)
    expect(result.total).toBe(22)
    expect(result.records).toHaveLength(5)
    expect(result.records.every((record) => record.owner === '平台组')).toBe(true)
  })

  it('adds, updates, and deletes a record through the copied buildMock routes', async () => {
    const added = await requestMock<ServiceRecord>({ method: 'post', url: '/mock/FnCrudServices/add', data: { name: '接口 mock 测试', owner: '平台组' } })
    await requestMock({ method: 'post', url: '/mock/FnCrudServices/update', data: { id: added.id, status: '运行中' } })
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    try {
      const deletion = createCrudApi<ServiceRecord>('FnCrudServices').delRequest(added.id)
      expect(log).toHaveBeenCalledWith('[CRUD Mock] 请求 POST /mock/FnCrudServices/delete', {
        params: { id: added.id },
        data: {},
      })
      const result = await deletion
      expect(log).toHaveBeenCalledWith('[CRUD Mock] 响应 POST /mock/FnCrudServices/delete', {
        code: 0,
        msg: 'success',
        data: result,
      })
    } finally {
      log.mockRestore()
    }

    const page = await requestMock<{ records: ServiceRecord[]; total: number }>({ method: 'get', url: '/mock/FnCrudServices/page', data: { page: { offset: 0, limit: 20 }, query: { name: '接口 mock 测试' } } })
    expect(page.total).toBe(0)
  })
})
