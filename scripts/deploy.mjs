#!/usr/bin/env node
/**
 * 本地部署：建置後用 wrangler 上傳到 Cloudflare Pages 正式站。用法：npm run deploy
 *
 * 只部署已經 commit 並 push 到 origin/main 的版本，確保線上內容在 GitHub 都有備份。
 * 網站上的 /version.txt 是目前版本的 commit，用來確認上線，也讓排程判斷要不要補部署。
 */
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SITE = 'https://taiwan.im'
const PROJECT = 'twim'
const BRANCH = 'master' // Cloudflare Pages 專案設定的正式分支名稱，跟 git 的 main 無關
const WRANGLER = 'wrangler@4.169.0'

const run = (cmd, ...a) => execFileSync(cmd, a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

/** 線上目前的 commit；查不到回傳 null */
export async function liveVersion() {
  const res = await fetch(`${SITE}/version.txt?t=${Date.now()}`, { cache: 'no-store' }).catch(() => null)
  const text = res?.ok ? (await res.text()).trim() : ''
  return /^[0-9a-f]{40}$/.test(text) ? text : null
}

export async function deploy(log = console.log) {
  run('git', 'fetch', '-q', 'origin', 'main')
  if (run('git', 'status', '--porcelain')) throw new Error('還有檔案沒 commit，請先 commit 並 push')
  const head = run('git', 'rev-parse', 'HEAD')
  if (head !== run('git', 'rev-parse', 'origin/main')) throw new Error('本機和 GitHub 的 main 不一致，請先 git pull 或 git push')

  log('建置中…')
  run('npm', 'run', 'build')
  writeFileSync(join(ROOT, '.vitepress/dist/version.txt'), head + '\n')

  log('上傳中…')
  const upload = () => run('npx', '-y', WRANGLER, 'pages', 'deploy', '.vitepress/dist', '--project-name', PROJECT, '--branch', BRANCH, '--commit-hash', head)
  try {
    upload()
  } catch (e) {
    log(`上傳失敗，30 秒後再試一次：${(e.stderr || e.message).slice(-500)}`)
    await new Promise((r) => setTimeout(r, 30_000))
    upload()
  }

  for (let i = 0; i < 30; i++) {
    if ((await liveVersion()) === head) return log(`已上線：${SITE}（${head.slice(0, 7)}）`)
    await new Promise((r) => setTimeout(r, 4_000))
  }
  throw new Error(`已上傳，但 2 分鐘後 ${SITE}/version.txt 還不是 ${head.slice(0, 7)}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  deploy().catch((e) => {
    console.error(`部署失敗：${e.message}\n${e.stdout ?? ''}${e.stderr ?? ''}`)
    process.exitCode = 1
  })
}
