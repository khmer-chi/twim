/**
 * 許願池頁面公開的願望，新的放最上面。從 Google 表單的回覆挑選後手動加入。
 * 只寫願望本身，不要放許願者的 email 或其他個人資料。
 */
export const wishStatus = {
  considering: '考慮中',
  doing: '製作中',
  done: '完成',
  declined: '不做',
} as const

export type Wish = {
  text: string
  /** 哪個作品，例如「注音雙拼輸入法」 */
  about: string
  status: keyof typeof wishStatus
  /** 給許願者的回覆，例如為什麼不做 */
  reply?: string
  /** 完成後的連結 */
  link?: string
}

export const wishes: Wish[] = []
