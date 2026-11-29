import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { sveltekit } from '@sveltejs/kit/vite';
import svg from '@poppanator/sveltekit-svg';

export default defineConfig({
	server: {
		host: true,
		watch: {
			// paraglide/inlang's lix storage rewrites this file as a side effect
			// of every compile — without this it retriggers the watcher, which
			// recompiles, which rewrites it again, forever.
			ignored: ['**/project.inlang/.lix/**', '**/project.inlang/cache/**']
		}
	},
	ssr: {
		noExternal: ['bits-ui']
	},
	plugins: [
		tailwindcss(),
		// The mascot is drawn part by part (MascotSplash), so it is imported from its .svg file with
		// ?component, never written in the code. No SVGO: the animation needs the file's groups and
		// ids as they are.
		svg({ includePaths: ['./static/brand/logo/'], svgoOptions: false }),
		sveltekit(),
		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			strategy: ['url', 'cookie', 'baseLocale']
		})
	],
	test: {
		expect: {
			requireAssertions: true
		},
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [
							{
								browser: 'chromium',
								headless: true
							}
						]
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
