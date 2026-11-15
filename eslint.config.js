import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import pluginReact from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig } from "eslint/config";
import { fixupConfigRules } from "@eslint/compat";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";

export default defineConfig([
	{
		files: ["**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}"],

		plugins: { js },
		extends: ["js/recommended"],
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		}
	},
	{ ignores: ["dist/**"] },
	tseslint.configs.recommended,
	// eslint-plugin-react 7.x still calls context APIs that ESLint 10 removed
	// (e.g. context.getFilename). fixupConfigRules shims them back. Remove this
	// wrapper and the eslint-plugin-react override in package.json once the
	// plugin declares ESLint 10 support.
	fixupConfigRules(pluginReact.configs.flat.recommended),
	reactHooks.configs.flat.recommended,
	reactRefresh.configs.vite,
	eslintPluginPrettier,
	{
		rules: {
			"react/react-in-jsx-scope": "off",
			"react/prop-types": "off"
		}
	},
	{
		settings: {
			react: {
				version: "detect"
			}
		}
	}
]);
