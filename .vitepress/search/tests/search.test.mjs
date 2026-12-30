import assert from 'node:assert/strict'
import test from 'node:test'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { search } from '../engine.mjs'
import { fixture } from './fixture.mjs'

test('全书搜索与目录分组', async t => {
  const { out, read, group, second } = await fixture(t)
  async function hits(query, scope) {
    const all = []
    for await (const row of search(read, query, scope)) if (!row.preview) all.push(...row.hits)
    return all
  }
  const urls = async (...args) => (await hits(...args)).map(hit => hit.url)

  await t.test('索引分片、范围和示例均来自当前书', async () => {
    assert.equal(readdirSync(join(out, 'keys')).length, 1024)
    assert.ok(read('index').blocks.length > 1)
    assert.deepEqual(read('scopes').groups, [group, second])
    assert.ok(read('scopes').examples.length)
    for (const query of read('scopes').examples) assert.ok((await hits(query)).length)
  })
  await t.test('中文和空格路径只编码一次，主语言各自定位到标题和正文', async () => {
    const cn = '/' + encodeURIComponent('第一章 例题') + '/' + encodeURIComponent('排序 示例.html')
    const en = '/English%20examples/Sorting.html'
    assert.deepEqual(await urls('第 1 章'), [cn + '#' + encodeURIComponent('排序 示例')])
    assert.deepEqual(await urls('1.1 归并'), [cn + '#' + encodeURIComponent('归并')])
    assert.deepEqual(await urls('递归调用'), [cn + '#row-2'])
    assert.deepEqual(await urls('merge sort'), [en + '#merge'])
    assert.deepEqual(await urls('recur'), [en + '#row-2'])
    assert.deepEqual(await urls('公式内部'), [])
    assert.deepEqual(await urls('Hidden'), [])
    assert.equal((await hits('C++')).length, 2)
  })
  await t.test('按组过滤标题和正文，双语页保留语言并合并公共标题', async () => {
    const base = '/' + encodeURIComponent('双语 版') + '/#'
    assert.deepEqual(await urls('归并排序', second), [])
    assert.deepEqual(await urls('recur', group), [])
    assert.equal((await hits('公共词条')).length, 2)
    assert.deepEqual(await urls('公共词条', second), [base + encodeURIComponent('左值')])
    assert.deepEqual(await urls('Reference binding'), [base + 'values'])
    assert.equal((await hits('Reference binding'))[0].lang, 'en')
    assert.equal((await hits('引用传递'))[0].lang, 'zh')
    assert.deepEqual(await urls('通用示例'), [base + 'shared'])
  })
  await t.test('保留多题合答与跨分片分页', async () => {
    assert.deepEqual(await urls('1.2.3 答案 10'), ['/answers/a.html#ans-1-2-3-10'])
    assert.deepEqual(await urls('排列方法'), ['/answers/a.html#ans-1-2-3-9'])
    assert.deepEqual(await urls('1.2.4 答案 10'), [])
    assert.equal(new Set(await urls('检索分页')).size, 15)
  })
})
