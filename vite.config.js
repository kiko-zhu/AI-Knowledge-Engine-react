import path from "node:path";
import { defineConfig, loadEnv, transformWithEsbuild } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget = env.VITE_PROXY_TARGET || "http://10.21.0.150:8001";

  return {
    plugins: [
      {
        name: "load-js-files-as-jsx",
        async transform(code, id) {
          if (!id.match(/src\/.*\.js$/)) {
            return null;
          }

          return transformWithEsbuild(code, id, {
            loader: "jsx",
            jsx: "automatic"
          });
        }
      },
      react()
    ],
    server: {
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          rewrite: (url) => url.replace(/^\/api/, "")
        }
      }
    },
    esbuild: {
      loader: "jsx",
      include: /src\/.*\.js$/
    },
    optimizeDeps: {
      esbuildOptions: {
        loader: {
          ".js": "jsx"
        }
      }
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src")
      }
    }
  };
});
