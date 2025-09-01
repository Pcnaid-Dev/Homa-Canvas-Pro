/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// FIX: Removed the `<reference types="node" />` directive. It was causing a "Cannot find type definition"
// error and was likely a workaround for `process.cwd()`, which is no longer in use.

import path from 'path';
// Fix: Explicitly import `process` to resolve type errors with `process.cwd()`.
// The global `process` object can have conflicting types in a Vite environment.
// Replaced usage with a more robust `import.meta.url` approach to avoid type issues.
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          // Fix: `__dirname` is not available in all module contexts.
          // Using `process.cwd()` resolves to the project root, and we construct the path to 'components'
          // to match the original intent of aliasing '@' to the components directory.
          // FIX: Replaced `process.cwd()` with a derived `__dirname` to resolve a TypeScript type error.
          '@': path.resolve(__dirname, 'components'),
        }
      }
    };
});