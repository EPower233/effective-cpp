import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildSearch } from '../build.mjs'

const group = '第 1 章 算法设计与分析'
const second = 'Chapter 5. Rvalue References, Move Semantics, and Perfect Forwarding'
const zh = '第一章 例题/排序 示例.md'
const en = 'English examples/Sorting.md'
const pages = [
  { path: zh, title: '第 1 章 排序', lang: 'zh', pair: en, group },
  { path: en, title: 'Sorting', lang: 'en', pair: zh, group: second },
  { path: '双语 版/index.md', title: '双语', lang: 'bi', pair: '', group: second },
  { path: 'answers/a.md', title: '解答', lang: 'zh', pair: '', group }
]
const parallel = [
  '<div class="book-row"><div lang="zh-CN"><h1 id="排序 示例">第 1 章 排序</h1></div>',
  '<div lang="en"><h1 id="sorting">Sorting</h1></div></div>',
  '<div class="book-row"><div lang="zh-CN"><h2 id="归并">1.1 归并排序</h2></div>',
  '<div lang="en"><h2 id="merge">Merge sort</h2></div></div>',
  '<div class="book-row" id="row-2"><div lang="zh-CN"><p>递归调用，公共词条。</p>',
  '<span class="katex"><span>公式内部</span></span></div>',
  '<div lang="en"><p>Recursive calls.</p><svg><title>Hidden</title></svg></div></div>',
  '<div class="book-row"><div class="book-both"><h3 id="code">C++17</h3><p>std::move</p></div></div>'
].join('')
const bilingual = [
  '<div class="book-row"><h1 lang="zh-CN" id="左值">值类别</h1><h1 lang="en" id="values">Values</h1></div>',
  '<div class="book-row"><p lang="zh-CN">引用传递，公共词条。</p><p lang="en">Reference binding.</p></div>',
  '<div class="book-row"><div class="book-both"><h3 id="shared">通用示例</h3></div></div>',
  ...Array.from({ length: 15 }, (_, i) =>
    '<div class="book-row" id="chunk-' + i + '"><p lang="zh-CN">检索分页 ' + '文字'.repeat(250) + '</p></div>')
].join('')
const answers = '<h1 id="a">解答</h1><a id="ans-1-2-3-9"></a><a id="ans-1-2-3-10"></a>' +
  '<h3 id="answer">答案 9, 10</h3><p>排列方法</p>'

export async function fixture(t) {
  const root = mkdtempSync(fileURLToPath(new URL('./fixture-', import.meta.url)))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  function put(name, text) {
    const file = join(root, name)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, text)
  }
  put('.vitepress/book-catalog.json', JSON.stringify({ title: '搜索样书', slug: 'sample', pages }))
  for (const [i, page] of pages.entries()) {
    put('stage/full/' + page.path.slice(0, -3) + '.html',
      '<main><div class="vp-doc"><div class="reading-text">' +
      [parallel, parallel, bilingual, answers][i] + '</div></div></main>')
  }
  const out = join(root, 'dist/book-search')
  await buildSearch(root, 'stage/full', { outputDir: out })
  const read = name => JSON.parse(readFileSync(join(out, name + '.json'), 'utf8'))
  return { out, read, group, second }
}
