import { describe, expect, test, vi } from 'vitest';

describe('splash store', () => {
	test('holds callbacks until the splash finishes, then runs them once', async () => {
		vi.resetModules();
		const { splash } = await import('./splash.svelte');
		const cb = vi.fn();

		splash.whenDone(cb);
		expect(cb).not.toHaveBeenCalled();

		splash.finish();
		splash.finish();
		expect(cb).toHaveBeenCalledOnce();
		expect(splash.done).toBe(true);
	});

	test('runs callbacks right away once the splash is gone', async () => {
		vi.resetModules();
		const { splash } = await import('./splash.svelte');
		splash.finish();

		const cb = vi.fn();
		splash.whenDone(cb);

		expect(cb).toHaveBeenCalledOnce();
	});
});
