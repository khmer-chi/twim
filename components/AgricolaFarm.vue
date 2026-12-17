<script lang="ts" setup>
/** 農家樂終局農場圖（5 × 3）。rows 一列一個字串，一個字代表一格 */
const { rows } = defineProps<{ rows: string[] }>();
const CELLS: Record<string, { name: string; color: string }> = {
  木: { name: "木屋", color: "background:#8a5a2b;color:#fff" },
  磚: { name: "磚屋", color: "background:#b4562a;color:#fff" },
  石: { name: "石屋", color: "background:#6b7073;color:#fff" },
  田: { name: "田", color: "background:#e3c24a;color:#2b2410" },
  牧: { name: "牧場", color: "background:#3d7436;color:#fff" },
  廄: { name: "馬廄", color: "background:#4b3428;color:#fff" },
  空: { name: "空地", color: "border:1px dashed currentColor;opacity:.6" },
};
const cells = rows.flatMap((row) => [...row].map((key) => CELLS[key]));
const label = `終局農場：${rows.map((row) => [...row].map((key) => CELLS[key].name).join("、")).join("；")}`;
</script>
<template>
  <div class="agricola-farm" role="img" :aria-label="label">
    <span v-for="(cell, index) in cells" :key="index" :style="cell.color">{{ cell.name }}</span>
  </div>
</template>
<style scoped>
.agricola-farm { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; max-width: 420px; margin: 20px 0; }
.agricola-farm span { aspect-ratio: 1; display: grid; place-items: center; border-radius: 4px; font-size: 14px; line-height: 1; }
</style>
