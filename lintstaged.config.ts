import type { Configuration } from 'lint-staged';

const config: Configuration = {
  '**/*':
    'biome check --write --no-errors-on-unmatched --files-ignore-unknown=true',
  '**/*.ts': () => 'npm run typecheck',
  '**/*.{md,mdx}': (filenames) => {
    const files = filenames.filter((file) => !file.includes('/scratch/'));
    return files.length === 0
      ? []
      : [
          `markdownlint-cli2 --config ./node_modules/@dnbhq/markdownlint-config/.markdownlint-cli2.jsonc ${files.map((file) => JSON.stringify(file)).join(' ')}`,
        ];
  },
  '.github/**/*.{yml,yaml}': 'zizmor',
};

export default config;
