import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import MascotSplash from './mascot-splash.svelte';
import { splash } from '$lib/store/splash.svelte';

function mockReducedMotion(reduce: boolean) {
	vi.stubGlobal(
		'matchMedia',
		vi.fn((query: string) => ({
			matches: query.includes('reduce') ? reduce : !reduce,
			media: query,
			addEventListener: () => {},
			removeEventListener: () => {},
			addListener: () => {},
			removeListener: () => {}
		}))
	);
}

afterEach(() => {
	vi.unstubAllGlobals();
});

describe('MascotSplash', () => {
	test('renders the opening screen with the mascot artwork and an accessible label', async () => {
		mockReducedMotion(false);
		const { getByRole, container } = render(MascotSplash, { props: { label: 'Carregando' } });

		await expect.element(getByRole('status', { name: 'Carregando' })).toBeInTheDocument();
		// Drawn from the .svg file: its outlines are there for DrawSVG.
		expect(container.querySelector('[data-splash] svg #Personagem')).not.toBeNull();
		expect(container.querySelectorAll('[data-splash] path[stroke]').length).toBeGreaterThan(0);
	});

	test('sad path: with reduced motion it leaves at once and releases the page', async () => {
		mockReducedMotion(true);
		const { container } = render(MascotSplash, { props: { label: 'Carregando' } });

		await vi.waitFor(() => expect(container.querySelector('[data-splash]')).toBeNull());
		expect(splash.done).toBe(true);
	});
});
