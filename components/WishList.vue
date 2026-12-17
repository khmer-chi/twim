<script setup lang="ts">
import { wishes, wishStatus } from '@/utils/wishes'
</script>

<template>
  <p v-if="!wishes.length">許願池剛開張，還沒有公開的願望。你可以當第一個。</p>
  <ul v-else class="wish-list">
    <li v-for="wish in wishes" :key="wish.text">
      <span class="post-tag" :data-status="wish.status">{{ wishStatus[wish.status] }}</span>
      <div>
        <strong>{{ wish.text }}</strong>
        <p>{{ wish.about }}</p>
        <p v-if="wish.reply">{{ wish.reply }}</p>
        <a v-if="wish.link" :href="wish.link">看成果</a>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.wish-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.wish-list li {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  gap: 16px;
  align-items: start;
  margin: 0;
  padding: 16px 0;
  border-bottom: 1px solid var(--twim-rule-soft);
}
.wish-list p {
  margin: 4px 0 0;
  font-size: 15px;
  color: var(--vp-c-text-2);
}
.post-tag[data-status='doing'] {
  background: var(--twim-brick);
}
.post-tag[data-status='considering'],
.post-tag[data-status='declined'] {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}
</style>
