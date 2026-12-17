#!/usr/bin/env node
/**
 * 發布 drafts/ 裡的下一篇文章。由 launchd 執行（scripts/install-schedule.sh 安裝），說明見 drafts/README.md。
 *
 *   node scripts/publish-next.mjs             到了發文日、而且還沒發過才發
 *   node scripts/publish-next.mjs --now       不管日期，立刻發下一篇
 *   node scripts/publish-next.mjs --dry-run   不管日期，走完建置與推送檢查，但不發布
 *   node scripts/publish-next.mjs --check-all 逐篇試建置所有草稿，不發布
 *
 * 發布＝建置確認、push 到 GitHub、再從本機部署（deploy.mjs）。
 * 不用發文的日子，如果 GitHub 上有還沒上線的內容，也會補部署。
 *
 * 會把工作目錄重設成 origin/main，所以只能在排程專用的 clone 執行（資料夾裡要有 .publish-clone）。
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync, unlinkSync, mkdirSync, rmdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deploy, liveVersion } from './deploy.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const WEEKDAYS = [2, 5] // 週二、週五
const HOUR = 10
const START = '2026-12-18' // 這天以前的發文日不補發
const SITE = 'https://taiwan.im'
const PREFIX = 'post: '
const DRAFT = /^\d+\.(article|bug)\.([\w-]+)\.md$/
const args = new Set(process.argv.slice(2))

const run = (cmd, ...a) => execFileSync(cmd, a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const git = (...a) => run('git', ...a)
const log = (msg) => console.log(`${stamp(new Date(), '-', ' ', ':')}  ${msg}`)
const notify = (msg) => {
  try {
    run('osascript', '-e', 'on run a', '-e', 'display notification (item 1 of a) with title "taiwan.im 發文"', '-e', 'end run', msg)
  } catch {}
}

function stamp(d, dash = '', gap = '', colon = '') {
  const p = (n) => String(n).padStart(2, '0')
  return [d.getFullYear(), p(d.getMonth() + 1), p(d.getDate())].join(dash) + gap + [p(d.getHours()), p(d.getMinutes())].join(colon)
}

/** 最近一個已經到的發文時間 */
function lastSlot(now) {
  const d = new Date(now)
  d.setHours(HOUR, 0, 0, 0)
  while (d > now || !WEEKDAYS.includes(d.getDay())) d.setDate(d.getDate() - 1)
  return d
}

function isDue(now) {
  const slot = lastSlot(now)
  if (slot < new Date(`${START}T00:00:00`)) return false
  const last = git('log', '-1', `--grep=^${PREFIX}`, '--format=%ct')
  return !last || Number(last) * 1000 < slot.getTime()
}

const drafts = () => readdirSync(join(ROOT, 'drafts')).filter((f) => DRAFT.test(f)).sort()

const reset = () => {
  git('checkout', '-q', '-B', 'main', 'origin/main')
  git('reset', '-q', '--hard', 'origin/main')
  git('clean', '-fdq', 'docs', 'drafts')
}

/** 把草稿搬進 docs/ 並加上發布時間 */
function stage(file, now) {
  const [, group, slug] = file.match(DRAFT)
  const target = join('docs', group, `${slug}.md`)
  if (existsSync(join(ROOT, target))) throw new Error(`${target} 已經存在`)
  const src = readFileSync(join(ROOT, 'drafts', file), 'utf8')
  const title = src.match(/^title: (.+)$/m)?.[1]
  if (!title || !/^description: .+$/m.test(src)) throw new Error(`${file} 缺少 title 或 description`)
  if (/^(待確認|createtime):/m.test(src)) throw new Error(`${file} 還有「待確認」或已經有 createtime`)
  writeFileSync(join(ROOT, target), src.replace(/^title: .+$/m, (t) => `${t}\ncreatetime: ${stamp(now)}`))
  unlinkSync(join(ROOT, 'drafts', file))
  return { title, group, slug }
}

/** 建置，並確認頁面真的有產生 */
function build({ group, slug }) {
  run('npm', 'run', 'build')
  if (!existsSync(join(ROOT, '.vitepress/dist', group, `${slug}.html`))) throw new Error('建置成功，但找不到產生的頁面')
}

/** GitHub 上有還沒上線的內容就部署（例如上次部署失敗，或從別台裝置 push） */
async function catchUp() {
  if ((await liveVersion()) === git('rev-parse', 'HEAD')) return
  log('線上不是最新版，補部署')
  run('npm', 'ci', '--no-audit', '--no-fund')
  await deploy(log)
  notify('已補部署最新內容')
}

async function main() {
  const now = new Date()
  git('fetch', '-q', 'origin', 'main')
  reset()

  const test = args.has('--dry-run') || args.has('--check-all')
  if (!test && !args.has('--now') && !isDue(now)) {
    log('還沒到發文時間，或這次已經發過')
    return catchUp()
  }

  const list = drafts()
  if (!list.length) {
    log('沒有草稿了')
    await catchUp()
    notify('草稿已經發完，該寫新文章了')
    return
  }
  run('npm', 'ci', '--no-audit', '--no-fund')

  if (args.has('--check-all')) {
    let bad = 0
    for (const file of list) {
      try {
        build(stage(file, now))
        log(`可以發布：${file}`)
      } catch (e) {
        bad++
        log(`有問題：${file}：${e.stderr || e.message}`)
      }
      reset()
    }
    if (bad) process.exitCode = 1
    return
  }

  const post = stage(list[0], now)
  build(post)
  git('add', '-A', 'docs', 'drafts')
  git('commit', '-q', '-m', `${PREFIX}${post.title}`)
  if (args.has('--dry-run')) {
    git('push', '-q', '--dry-run', 'origin', 'main')
    reset()
    return log(`測試通過，下一篇是：${post.title}`)
  }
  git('push', '-q', 'origin', 'main')

  const url = `${SITE}/${post.group}/${post.slug}`
  log(`已推送：${post.title}`)
  await deploy(log)
  const res = await fetch(url)
  if (!res.ok) throw new Error(`部署完成，但 ${url} 回應 ${res.status}`)
  const left = list.length - 1
  log(`已上線：${url}（剩 ${left} 篇草稿）`)
  notify(`已發布：${post.title}（剩 ${left} 篇）`)
}

if (!existsSync(join(ROOT, '.publish-clone'))) {
  console.error('這不是排程專用的 clone，請先執行 scripts/install-schedule.sh')
  process.exit(1)
}
const lock = join(ROOT, '.git', 'publish.lock')
try {
  mkdirSync(lock)
} catch {
  log(`另一個發文正在執行；如果沒有，請刪除 ${lock}`)
  process.exit(0)
}
try {
  await main()
} catch (e) {
  log(`失敗：${e.stderr || e.message}`)
  notify('發文失敗，請看 ~/Library/Logs/twim-publish.log')
  try { reset() } catch {}
  process.exitCode = 1
} finally {
  rmdirSync(lock)
}
