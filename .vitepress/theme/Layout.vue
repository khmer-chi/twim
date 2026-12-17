<script setup lang="ts">
import { useData } from "vitepress";
import DefaultTheme from "vitepress/theme";
const { Layout } = DefaultTheme;

const { frontmatter } = useData();
</script>

<template>
  <Layout>
    <template #doc-before>
      <div class="vp-doc">
        <h1>
          {{ frontmatter.title }}
          <a
            class="header-anchor"
            href="#frontmatter-title"
            :aria-label="`Permalink to ${frontmatter.title}`"
          />
        </h1>
      </div>
    </template>

    <!-- 有側邊欄的頁面，預設主題不會顯示頁尾，這裡補上固定頁面的連結 -->
    <template #doc-after>
      <p class="mt-8 text-center text-sm">
        <a href="/article/about-me">關於我</a> · <a href="/privacy">隱私權政策</a>
      </p>
    </template>

    <!-- <template #not-found> -->
    <!-- <meta name="robots" content="noindex" />
      <div>Sorry, the page you are looking for does not exist.</div> -->
    <!-- </template> -->
  </Layout>
</template>
