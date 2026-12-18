import Layout from '@/.vitepress/theme/Layout.vue';
import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import "virtual:uno.css"
import "./style.css"
import WishList from "@/components/WishList.vue";
import SponsorButton from "@/components/SponsorButton.vue";
import HomeHero from "@/components/HomeHero.vue";
import BoardGameAgricolaFence from '@/components/BoardGameAgricolaFence.vue';
import AgricolaFarm from '@/components/AgricolaFarm.vue';
import PostList from '@/components/PostList.vue';
export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('BoardGameAgricolaFence', BoardGameAgricolaFence);
    app.component('AgricolaFarm', AgricolaFarm);
    app.component('PostList', PostList);
    app.component('HomeHero', HomeHero);
    app.component('WishList', WishList);
    app.component('SponsorButton', SponsorButton);
  },
} satisfies Theme;
