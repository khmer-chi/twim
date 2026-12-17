/** 文章分類與日期的顯示方式，首頁列表和文章頁共用 */
export const categoryOf = (path: string) => (path.replace(/^\//, '').startsWith('bug/') ? 'bug' : 'article')
export const categoryLabel = { article: '文章', bug: '踩坑紀錄' } as const

/** 202612171000 → 2026.12.17 */
export const formatDate = (createtime: number | string) =>
  String(createtime).replace(/^(\d{4})(\d{2})(\d{2}).*$/, '$1.$2.$3')
