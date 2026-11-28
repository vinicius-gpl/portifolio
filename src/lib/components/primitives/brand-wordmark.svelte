<script lang="ts">
	import { gsap } from 'gsap';
	import Wordmark from '../../../../static/brand/logo/vinicius-gpl-texto.svg?component';

	let { replay = 0, height = 22 }: { replay?: number; height?: number } = $props();

	// Gap between the last glyph and the cursor block in the artwork.
	const CURSOR_GAP = 31;

	let host: HTMLSpanElement;

	// Terminal typing: one glyph per tick, the cursor jumps right behind it.
	function typeIn(glyphs: SVGPathElement[], cursor: SVGRectElement) {
		const tl = gsap.timeline();
		const cursorX = Number(cursor.getAttribute('x'));
		const step = 0.075;
		const first = glyphs[0].getBBox();

		gsap.set(glyphs, { autoAlpha: 0 });
		tl.set(cursor, { x: first.x - cursorX });
		glyphs.forEach((glyph, i) => {
			const box = glyph.getBBox();
			tl.set(glyph, { autoAlpha: 1 }, 0.25 + i * step);
			tl.set(cursor, { x: box.x + box.width + CURSOR_GAP - cursorX }, 0.25 + i * step);
		});
		tl.to(cursor, { x: 0, duration: 0.15, ease: 'power2.out' });

		return tl;
	}

	$effect(() => {
		// Runs on mount and again on every replay.
		void replay;

		// Motion only when allowed: with reduced motion the wordmark just sits there.
		const mm = gsap.matchMedia();
		mm.add('(prefers-reduced-motion: no-preference)', () => {
			const glyphs = [...host.querySelectorAll<SVGPathElement>('path')];
			const cursor = host.querySelector<SVGRectElement>('rect');
			if (!glyphs.length || !cursor) return;

			typeIn(glyphs, cursor).add(
				gsap.to(cursor, {
					autoAlpha: 0,
					duration: 0.55,
					repeat: -1,
					yoyo: true,
					ease: 'steps(1)'
				})
			);
		});

		return () => mm.revert();
	});
</script>

<!-- The wordmark comes from its .svg file (never SVG in the code), typed in glyph by glyph with GSAP. -->
<span bind:this={host} class="wordmark-host">
	<Wordmark class="wordmark" style="height: {height}px" aria-hidden="true" />
</span>

<style>
	.wordmark-host {
		display: inline-flex;
		align-items: center;
	}

	.wordmark-host :global(.wordmark) {
		display: block;
		width: auto;
		overflow: visible;
	}

	/* The file is preto on marfim; on the dark page the letters take the text color
	   and the framboesa "::" and cursor keep the accent. */
	.wordmark-host :global(path[fill='#141110']) {
		fill: var(--color-text);
	}
	.wordmark-host :global(path[fill='#D61F5C']),
	.wordmark-host :global(rect) {
		fill: var(--color-accent);
	}
</style>
