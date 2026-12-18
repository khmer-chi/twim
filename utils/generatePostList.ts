import { glob } from "glob"
import { readFile } from "node:fs/promises"
import matter from 'gray-matter';
import { categoryOf, formatDate } from './postMeta'
export const generatePostList = async () => {
  const pathList = (await glob('docs/**/*.md', { nodir: true, ignore: ['docs/index.md', 'docs/privacy.md', 'docs/wish.md', 'docs/terms.md', 'docs/sponsor.md'], }))
  const result = []
  for (let i = 0; i < pathList.length; i++) {
    const path = pathList[i]
    const { data: { title, createtime, description, page }, content } = matter((await readFile(path)).toString())
    // 「關於我」這類固定頁面不列入最新文章
    if (page) continue
    result.push({
      title,
      sort: createtime,
      date: formatDate(createtime),
      category: categoryOf(path.replace(/^docs\//, '')),
      content: description || content.trim().substring(0, 50) + "...",
      path: path.replace(/docs\/([\d\D]+)\.md/, '/$1'),
    })
  }


  const postList = result.toSorted((b, a) => {
    return a.sort - b.sort
  })
  return { postList }
}