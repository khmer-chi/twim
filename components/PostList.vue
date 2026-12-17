<script setup lang="ts">
import { useData } from 'vitepress'
import { categoryLabel } from '@/utils/postMeta'
const { theme } = useData()
</script>

<template>
  <ul class="post-list">
    <li v-for="item in theme.postList" :key="item.path">
      <a :href="item.path">
        <span class="title">{{ item.title }}</span>
        <span class="summary">{{ item.content }}</span>
        <span class="meta">
          <time>{{ item.date }}</time>
          <span class="post-tag" :data-category="item.category">{{ categoryLabel[item.category] }}</span>
        </span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.post-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.post-list li {
  margin: 0;
  border-bottom: 1px solid var(--twim-rule-soft);
}
.post-list li:last-child {
  border-bottom: 1px solid var(--twim-rule);
}
.post-list a {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 6px 32px;
  align-items: start;
  padding: 22px 0;
  color: var(--vp-c-text-1);
  text-decoration: none;
  transition: background-color 0.15s;
}
.post-list a:hover .title {
  color: var(--vp-c-brand-1);
}
.title {
  font-family: var(--twim-serif);
  font-size: 22px;
  font-weight: 700;
  line-height: 1.45;
}
.summary {
  grid-column: 1;
  font-size: 15px;
  font-weight: 400;
  line-height: 1.75;
  color: var(--vp-c-text-2);
}
.meta {
  grid-column: 2;
  grid-row: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  padding-top: 4px;
}
.meta time {
  font-size: 14px;
  font-weight: 400;
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
}
.meta .post-tag {
  min-width: 76px;
}
@media (max-width: 767px) {
  .post-list a {
    grid-template-columns: minmax(0, 1fr);
    padding: 18px 0;
  }
  .title {
    font-size: 20px;
  }
  .meta {
    grid-column: 1;
    grid-row: auto;
    padding-top: 2px;
  }
  .meta .post-tag {
    min-width: 0;
  }
}
</style>
