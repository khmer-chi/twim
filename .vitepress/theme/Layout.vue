<script setup lang="ts">
import { useData } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { categoryLabel, categoryOf, formatDate } from '@/utils/postMeta'
const { Layout } = DefaultTheme
const { frontmatter, page } = useData()
</script>

<template>
  <Layout>
    <template #doc-before>
      <header class="post-header">
        <!-- 「關於我」這類固定頁面不顯示日期與分類 -->
        <p v-if="frontmatter.createtime && !frontmatter.page">
          <span class="post-tag" :data-category="categoryOf(page.relativePath)">{{ categoryLabel[categoryOf(page.relativePath)] }}</span>
          <time>{{ formatDate(frontmatter.createtime) }}</time>
        </p>
        <h1>{{ frontmatter.title }}</h1>
      </header>
    </template>

    <!-- 有側邊欄的頁面，預設主題不會顯示頁尾，這裡補上固定頁面的連結 -->
    <template #doc-after>
      <!-- 只有一般文章（有日期、不是固定頁面）才放贊助提示 -->
      <p v-if="frontmatter.createtime && !frontmatter.page" class="post-sponsor">
        喜歡這篇的話，可以<a href="/sponsor">贊助</a>。
      </p>
      <p class="post-footer">
        <a href="/article/about-me">關於我</a> · <a href="/wish">許願池</a> · <a href="/sponsor">贊助</a> · <a href="/privacy">隱私權政策</a> · <a href="/terms">服務條款</a>
      </p>
    </template>
  </Layout>
</template>
