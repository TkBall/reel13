import { viteSingleFile } from 'vite-plugin-singlefile';
export default { plugins: [viteSingleFile()], build: { assetsInlineLimit: 1e8 } };
