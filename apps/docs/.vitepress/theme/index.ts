import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import { AuroraUi } from '@aurora/ui';
import '@aurora/ui/style.css';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(AuroraUi);
  },
} satisfies Theme;
