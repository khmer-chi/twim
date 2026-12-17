<template>
  <header class="home-hero">
    <div class="copy">
      <h1>開發筆記</h1>
      <p>遊戲、前端與 Mac，<wbr />把做過的東西和踩過的坑寫下來</p>
      <nav>
        <a href="/article/about-me">關於我與作品</a>
        <a href="/article/what-is-twim">為什麼叫台灣即時通</a>
      </nav>
    </div>
    <img src="/hero-desk.webp" width="1100" height="702" alt="" fetchpriority="high" />
  </header>
</template>

<style scoped>
.home-hero {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  align-items: center;
  gap: 24px;
  padding: 24px 0 40px;
}
.home-hero h1 {
  margin: 0;
  font-family: var(--twim-serif);
  font-size: clamp(52px, 7.2vw, 92px);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: 0.01em;
}
.home-hero h1::after {
  content: '';
  display: block;
  width: 96px;
  height: 5px;
  margin: 22px 0 0 4px;
  background: var(--twim-brick);
}
.home-hero p {
  margin: 22px 0 0;
  font-size: 18px;
  line-height: 1.8;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.home-hero nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-top: 20px;
}
.home-hero nav a {
  padding: 4px 0;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 6px;
}
.home-hero nav a:hover {
  text-decoration-thickness: 2px;
}
.home-hero img {
  width: 100%;
  height: auto;
  margin: 0;
}
@media (max-width: 767px) {
  .home-hero {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    padding: 20px 0 24px;
  }
  .home-hero img {
    order: -1;
  }
  .home-hero p {
    font-size: 17px;
  }
}
</style>
