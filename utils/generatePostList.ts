import { glob } from "glob"
import { readFile } from "node:fs/promises"
import matter from 'gray-matter';
export const generatePostList = async () => {
  const pathList = (await glob('docs/**/*.md', { nodir: true, ignore: ['docs/index.md', 'docs/privacy.md'], }))
  const result = []
  for (let i = 0; i < pathList.length; i++) {
    const path = pathList[i]
    const { data: { title, createtime, description, page }, content } = matter((await readFile(path)).toString())
    // 「關於我」這類固定頁面不列入最新文章
    if (page) continue
    result.push({
      title,
      sort: createtime,
      createtime: createtime.toString().replace(
        /(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})/,
        "$1年$2月$3日 $4:$5"
      ),
      content: description || content.trim().substring(0, 50) + "...",
      path: path.replace(/docs\/([\d\D]+)\.md/, '/$1'),
    })
  }


  const postList = result.toSorted((b, a) => {
    return a.sort - b.sort
  })
  return { postList }
}