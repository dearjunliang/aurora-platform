export default {
  '*.{js,mjs,ts,tsx,vue}': ['eslint --fix', 'prettier --write'],
  '*.{css,html,json,jsonc,yaml,yml,md}': ['prettier --write'],
};
