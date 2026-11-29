import { describe, expect, it } from 'vitest';
import { SOCIAL_IMAGE_URL } from '$lib/data/cdn';
import { PROJECTS } from '$lib/data/projects';
import { GET } from './+server';

const fetchSitemap = async () => {
	const response = await GET({} as Parameters<typeof GET>[0]);
	return { response, body: await response.text() };
};

const urlBlocks = (body: string) => [...body.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);

describe('GET /sitemap.xml', () => {
	it('is a plain urlset served as xml', async () => {
		const { response, body } = await fetchSitemap();

		expect(response.headers.get('Content-Type')).toBe('application/xml; charset=utf-8');
		expect(body.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
		expect(body).toContain('<urlset');
		expect(body).not.toContain('<sitemapindex');
	});

	it('lists both locales, each with hreflang and x-default', async () => {
		const blocks = urlBlocks((await fetchSitemap()).body);

		expect(blocks.map((block) => block.match(/<loc>([^<]+)<\/loc>/)?.[1])).toEqual([
			'https://vinicius-gpl.com/',
			'https://vinicius-gpl.com/en'
		]);
		for (const block of blocks) {
			expect(block).toContain('hreflang="pt-br"');
			expect(block).toContain('hreflang="en"');
			expect(block).toContain('hreflang="x-default" href="https://vinicius-gpl.com/"');
		}
	});

	it("declares the share image and every project's preview and prints, once each", async () => {
		const [home] = urlBlocks((await fetchSitemap()).body);
		const images = [...home.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map((m) => m[1]);

		expect(images).toContain(SOCIAL_IMAGE_URL);
		for (const project of PROJECTS) {
			if (project.preview) expect(images).toContain(project.preview);
			for (const image of project.images ?? []) expect(images).toContain(image.url);
		}
		expect(new Set(images).size).toBe(images.length);
	});
});
