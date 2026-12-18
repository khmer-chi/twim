import { defineConfig } from 'vitepress'
import llmstxt from 'vitepress-plugin-llms'
import { generateSidebar } from '../utils/generateSidebar'
import { generatePostList } from '../utils/generatePostList'
import { buildFont } from '../utils/buildFont'
import { fileURLToPath, URL } from 'node:url'

import UnoCss from 'unocss/vite'
const sidebar = await generateSidebar()
const postList = await generatePostList()
await buildFont()

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'zh-TW',
  title: "台灣即時通",
  description: "台灣即時通（TWIM）是 Chi 的技術網誌，記錄遊戲開發、前端工程、Mac 開發環境與自製工具的實作過程和踩坑經驗。",
  // 網址不帶 .html，與 Cloudflare Pages 的正式網址一致，網站地圖才不會多轉址一次
  cleanUrls: true,
  themeConfig: {
    ...postList,
    logo: { light: '/logo.webp', dark: '/logo-dark.webp', alt: '' },
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: '首頁', link: '/' },
      { text: '許願池', link: '/wish' },
      { text: '關於我', link: '/article/about-me' },
    ],
    sidebar,

    socialLinks: [
      { icon: 'github', link: 'https://github.com/khmer-chi' }
    ],
    footer: {
      message: '<a href="/article/about-me">關於我</a> · <a href="/wish">許願池</a> · <a href="/sponsor">贊助</a> · <a href="/privacy">隱私權政策</a> · <a href="/terms">服務條款</a>',
      copyright: 'Copyright © 2025-present Chi'
    },

    outline: { label: '本頁目錄' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '最後更新' },
    darkModeSwitchLabel: '深色模式',
    sidebarMenuLabel: '文章列表',
    returnToTopLabel: '回到頂端',
  },
  head: [
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '48x48' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }],
    [
      'script',
      {
        async: '',
        src: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1159719568845688',
        crossorigin: 'anonymous'
      }
    ]
  ],
  sitemap: {
    hostname: 'https://taiwan.im'
  },
  vite: {
    plugins: [
      llmstxt() as any,
      UnoCss(),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('../', import.meta.url)),
      },
    },
  },
  transformPageData(pageData) {
    if (pageData.isNotFound) return
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')
    const url = `https://taiwan.im/${path}`
    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:title', content: pageData.title || '台灣即時通' }],
      ['meta', { property: 'og:description', content: pageData.description }],
      ['meta', { property: 'og:site_name', content: '台灣即時通' }],
    )
  },
  srcDir: './docs',
  markdown: {
    image: {
      // 默认禁用；设置为 true 可为所有图片启用懒加载。
      lazyLoading: true
    },
    math: true
  },
  lastUpdated: true
})
