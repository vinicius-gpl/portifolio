import type { RequestHandler } from './$types';
import { SOCIAL_IMAGE_URL } from '$lib/data/cdn';
import { PROJECTS } from '$lib/data/projects';

const SITE_URL = 'https://vinicius-gpl.com';

/** The site's pages: pt-br at the root (also x-default) and en under /en. */
const PAGES = [
	{ loc: `${SITE_URL}/`, priority: '1.0' },
	{ loc: `${SITE_URL}/en`, priority: '0.8' }
];

const ALTERNATES = [
	{ lang: 'pt-br', href: `${SITE_URL}/` },
	{ lang: 'en', href: `${SITE_URL}/en` },
	{ lang: 'x-default', href: `${SITE_URL}/` }
];

/** Every image shown on the page: the share image, then each project's preview and prints. */
const IMAGES = [
	SOCIAL_IMAGE_URL,
	...PROJECTS.flatMap((project) => [
		...(project.preview ? [project.preview] : []),
		...(project.images ?? []).map((image) => image.url)
	])
].filter((url, i, all) => all.indexOf(url) === i);

const escape = (value: string) =>
	value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Plain urlset (sitemaps.org 0.9), the format every crawler reads, with hreflang (pt-br, en and
 * x-default) and Google's image extension listing the images each page shows. Only image:loc:
 * image:title and image:caption were dropped by Google.
 */
export const GET: RequestHandler = async () => {
	const lastmod = new Date().toISOString().split('T')[0];

	const urls = PAGES.map(({ loc, priority }) => {
		const alternates = ALTERNATES.map(
			({ lang, href }) =>
				`\t\t<xhtml:link rel="alternate" hreflang="${lang}" href="${escape(href)}"/>`
		).join('\n');
		const images = IMAGES.map(
			(url) => `\t\t<image:image>\n\t\t\t<image:loc>${escape(url)}</image:loc>\n\t\t</image:image>`
		).join('\n');
		return `\t<url>\n\t\t<loc>${escape(loc)}</loc>\n\t\t<lastmod>${lastmod}</lastmod>\n\t\t<changefreq>weekly</changefreq>\n\t\t<priority>${priority}</priority>\n${alternates}\n${images}\n\t</url>`;
	}).join('\n');

	const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;

	return new Response(sitemap, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'max-age=0, s-maxage=3600'
		}
	});
};
