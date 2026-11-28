import { describe, expect, test } from 'vitest';
import { render } from 'vitest-browser-svelte';
import BrandWordmark from './brand-wordmark.svelte';

describe('BrandWordmark', () => {
	test('renders the wordmark from its .svg file: glyphs, "::" and the cursor', async () => {
		const { container } = render(BrandWordmark);

		const svg = container.querySelector('svg.wordmark');
		expect(svg).not.toBeNull();
		expect(svg?.getAttribute('aria-hidden')).toBe('true');
		// vinicius (8) + :: (2) + gpl (3)
		expect(container.querySelectorAll('svg.wordmark path').length).toBe(13);
		expect(container.querySelector('svg.wordmark rect')).not.toBeNull();
	});

	test('sizes the artwork by the height prop', async () => {
		const { container } = render(BrandWordmark, { props: { height: 40 } });

		expect(container.querySelector<SVGSVGElement>('svg.wordmark')?.style.height).toBe('40px');
	});
});
