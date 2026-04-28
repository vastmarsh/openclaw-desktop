import { defineConfig } from "vite";
import electron from "vite-plugin-electron";
import renderer from "vite-plugin-electron-renderer";
import path from "node:path";

export default defineConfig({
  build: {
    outDir: "dist/renderer",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: path.resolve(__dirname, "src/renderer/index.html"),
      },
    },
  },
  plugins: [
    electron(
      [
        {
          entry: "src/main/index.ts",
          onstart({ startup }) {
            startup();
          },
          vite: {
            build: {
              outDir: "dist/main",
              rollupOptions: {
                external: ["electron"],
              },
            },
          },
        },
        {
          entry: "src/preload/index.ts",
          onstart({ reload }) {
            reload();
          },
          vite: {
            build: {
              outDir: "dist/preload",
              rollupOptions: {
                external: ["electron"],
              },
            },
          },
        },
      ],
      {
        build: {
          sourcemap: true,
        },
      },
    ),
    renderer(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
