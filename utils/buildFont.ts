import { glob } from 'glob'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import subsetFont from 'subset-font'

const SOURCE = '.vitepress/fonts/NotoSerifTC-Bold-common.woff2' // 思源宋體 Bold，約 5600 個常用字（OFL 授權）
const OUTPUT = '.vitepress/theme/generated/heading.woff2'

/**
 * 標題用的明體。完整字型太大，所以每次建置只留下標題和介面實際用到的字。
 * 來源沒有收錄的罕用字，會自動改用系統字型。
 */
export const buildFont = async () => {
  let text = [...Array(95).keys()].map((i) => String.fromCharCode(i + 32)).join('')
  for (const path of await glob('docs/**/*.md', { nodir: true })) {
    const source = (await readFile(path)).toString()
    text += (source.match(/^(title: .*|#{1,6} .*)$/gm) ?? []).join('')
  }
  for (const path of await glob(['.vitepress/config.mts', '.vitepress/theme/*.vue', 'components/*.vue', 'utils/*.ts'])) {
    text += (await readFile(path)).toString()
  }
  const font = await subsetFont(await readFile(SOURCE), [...new Set(text)].join(''), { targetFormat: 'woff2' })
  await mkdir('.vitepress/theme/generated', { recursive: true })
  await writeFile(OUTPUT, font)
}
