import { defineConfig } from "vite";
import path from "path";
import react from "@vitejs/plugin-react";
import baristaCSS from "@modularmoon/barista";
import Inspect from "vite-plugin-inspect";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig(({ mode }) => ({
	publicDir: "public",
	base: "/",
	plugins: [
		react(),
		Inspect(),
		// `npm run analyze` only. Written outside dist/, which is served publicly.
		mode === "analyze" &&
			visualizer({
				filename: "./bundle-report.html",
				template: "treemap"
			}),
		baristaCSS({
			include: ["src/**/*.{js,ts,jsx,tsx,html}"],
			outputFilepath: "src/css/barista.css",
			delimiter1: "_",
			delimiter2: "--"
		})
	],
	resolve: {
		alias: {
			"@src": path.resolve(__dirname, "./src")
		}
	},
	css: {
		devSourcemap: true
	},
	build: {
		target: "esnext",
		outDir: "dist",
		cssCodeSplit: false,
		// Source maps would publish the original source alongside the served bundle.
		sourcemap: false,
		minify: "terser",
		rollupOptions: {
			output: {
				entryFileNames: "assets/[name].js",
				chunkFileNames: "assets/[name].js",
				assetFileNames: "assets/[name][extname]"
			}
		},
		terserOptions: {
			compress: true,
			mangle: true,
			format: {
				comments: false
			}
		}
	}
}));
