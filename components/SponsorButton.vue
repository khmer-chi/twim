<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'

// Google Reader Revenue Manager 的贊助視窗。
// 只在贊助頁掛載這個元件，所以 swg-basic.js 只會在 /sponsor 載入，文章頁不會跳出贊助提示。
// init 時把 autoPromptType 設成 'none' 關掉自動提示，按下按鈕才用 setupAndShowAutoPrompt 開視窗。
const SWG_SRC = 'https://news.google.com/swg/js/v1/swg-basic.js'
const LOAD_TIMEOUT = 8000
const OPEN_TIMEOUT = 5000

type BasicSubscriptions = {
  init: (params: Record<string, unknown>) => void
  setupAndShowAutoPrompt: (options: Record<string, unknown>) => Promise<void>
  dismissSwgUI: () => void
}

declare global {
  interface Window {
    SWG_BASIC?: Array<(s: BasicSubscriptions) => void>
  }
}

// 整個網站只載入、只 init 一次（VitePress 是單頁應用，來回切換頁面時元件會重新掛載）
let ready: Promise<BasicSubscriptions> | undefined

function loadSwg(): Promise<BasicSubscriptions> {
  if (ready) return ready
  ready = new Promise<BasicSubscriptions>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), LOAD_TIMEOUT)
    ;(self.SWG_BASIC = self.SWG_BASIC || []).push((s) => {
      s.init({
        type: 'NewsArticle',
        isPartOfType: ['Product'],
        isPartOfProductId: 'CAowiNHIDA:openaccess',
        autoPromptType: 'none',
        clientOptions: {
          theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
          lang: 'zh-TW',
        },
      })
      clearTimeout(timer)
      resolve(s)
    })
    const script = document.createElement('script')
    script.async = true
    script.type = 'application/javascript'
    script.src = SWG_SRC
    script.onerror = () => {
      clearTimeout(timer)
      reject(new Error('load failed'))
    }
    document.head.appendChild(script)
  })
  // 失敗時下次掛載可以重試
  ready.catch(() => {
    ready = undefined
    document.querySelector(`script[src="${SWG_SRC}"]`)?.remove()
  })
  return ready
}

// 'loading' 載入中；'ready' 可以按；'opening' 按下後等視窗；'failed' 載不到或視窗沒出現
const state = ref<'loading' | 'ready' | 'opening' | 'failed'>('loading')
let swg: BasicSubscriptions | undefined
let openTimer: ReturnType<typeof setTimeout> | undefined

onMounted(async () => {
  try {
    swg = await loadSwg()
    state.value = 'ready'
  } catch {
    state.value = 'failed'
  }
})

onBeforeUnmount(() => {
  clearTimeout(openTimer)
  swg?.dismissSwgUI()
})

function hasSwgDialog() {
  return !!document.querySelector('iframe[src*="news.google.com/swg"], iframe[src*="news.google.com/swglib"], swg-popup, .swg-dialog')
}

async function open() {
  if (!swg || state.value === 'opening') return
  state.value = 'opening'
  try {
    await swg.setupAndShowAutoPrompt({ autoPromptType: 'contribution_large', alwaysShow: true })
  } catch {
    // 交給下面的計時判斷
  }
  clearTimeout(openTimer)
  openTimer = setTimeout(() => {
    state.value = hasSwgDialog() ? 'ready' : 'failed'
  }, OPEN_TIMEOUT)
}
</script>

<template>
  <div class="sponsor-box">
    <button
      v-if="state !== 'failed'"
      class="sponsor-button"
      type="button"
      :disabled="state === 'loading' || state === 'opening'"
      @click="open"
    >
      {{ state === 'loading' ? '贊助按鈕載入中…' : state === 'opening' ? '正在開啟 Google 視窗…' : '我要贊助' }}
    </button>
    <p v-else class="sponsor-fallback">
      Google 的贊助視窗現在沒辦法顯示。可能是贊助功能還在 Google 審核中，或是被擋廣告的外掛擋住了。你可以晚點再來，或先用下面不花錢的方式支持。
    </p>
  </div>
</template>

<style scoped>
.sponsor-box {
  margin: 24px 0;
}
.sponsor-button {
  display: inline-block;
  padding: 10px 28px;
  border-radius: 999px;
  font-weight: 600;
  color: var(--twim-tag-text);
  background: var(--vp-c-brand-1);
  cursor: pointer;
}
.sponsor-button:hover:not(:disabled) {
  background: var(--vp-c-brand-2);
}
.sponsor-button:disabled {
  cursor: wait;
  opacity: 0.7;
}
.sponsor-fallback {
  margin: 0;
  padding: 12px 16px;
  border-left: 3px solid var(--vp-c-brand-1);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 15px;
}
</style>
