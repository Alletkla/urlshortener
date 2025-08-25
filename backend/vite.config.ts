/// <reference types="vitest" />
import { defineConfig } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

export default defineConfig({
    test: {
        globals: true,
        environment: 'node',
        include: ['**/*.{test,spec}.ts'],
        exclude: ['node_modules', 'dist'],
    },
    plugins: [tsconfigPaths()],
})