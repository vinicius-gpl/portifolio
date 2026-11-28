<script lang="ts">
	import { onMount } from 'svelte';
	import { gsap } from 'gsap';
	import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
	import Mascot from '../../../../static/brand/logo/vinicius-gpl-mascote.svg?component';
	import { splash } from '$lib/store/splash.svelte';

	let {
		label
	}: {
		/** What screen readers hear while the opening plays. */
		label: string;
	} = $props();

	gsap.registerPlugin(DrawSVGPlugin);

	/** Only the first load of a page: client-side navigation never renders it again. */
	let shown = $state(!splash.done);
	let screen = $state<HTMLDivElement>();
	let mascot = $state<HTMLDivElement>();

	function close() {
		shown = false;
		splash.finish();
	}

	onMount(() => {
		if (!shown) return;

		// Motion only when allowed: with reduced motion the content shows at once.
		const mm = gsap.matchMedia();
		mm.add(
			{
				motion: '(prefers-reduced-motion: no-preference)',
				still: '(prefers-reduced-motion: reduce)'
			},
			(context) => {
				if (context.conditions?.still) {
					close();
					return;
				}
				const q = gsap.utils.selector(mascot!);
				// Every colored shape, including the eyes and mouth that also carry an outline.
				const fills = q('path[fill]:not([fill="none"])');
				gsap.set(fills, { fillOpacity: 0 });
				gsap.set(mascot!, { autoAlpha: 1 });
				gsap
					.timeline({ defaults: { ease: 'power2.inOut' }, onComplete: close })
					// The outlines draw themselves one by one…
					.fromTo(
						q('path[stroke]'),
						{ drawSVG: '0% 0%' },
						{ drawSVG: '0% 100%', duration: 1.1, stagger: 0.06 }
					)
					// …then all the colors come in together…
					.to(fills, { fillOpacity: 1, duration: 0.5 }, '-=0.35')
					// …the mascot shrinks away, the screen fades and the page is there.
					.to(mascot!, { scale: 0.85, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, '+=0.25')
					.to(screen!, { autoAlpha: 0, duration: 0.4, ease: 'power2.out' }, '-=0.1');
			}
		);
		return () => mm.revert();
	});
</script>

<svelte:head>
	<!-- Without JavaScript nothing would take the opening screen away, so it never shows. -->
	<noscript
		><style>
			[data-splash] {
				display: none;
			}
		</style></noscript
	>
</svelte:head>

{#if shown}
	<!-- Opening screen: in the page's HTML from the start, so the content never shows before it.
	     The mascot comes from its .svg file (never SVG in the code), drawn part by part with GSAP. -->
	<div bind:this={screen} data-splash role="status" aria-label={label} class="splash">
		<div bind:this={mascot} class="mascot">
			<Mascot class="mascot-art" aria-hidden="true" />
		</div>
	</div>
{/if}

<style>
	/* Marfim like the mascot's icon: its outlines are preto and would vanish on the dark page. */
	.splash {
		position: fixed;
		inset: 0;
		z-index: 200;
		display: grid;
		place-items: center;
		background: var(--marfim);
	}

	.mascot {
		visibility: hidden;
		width: 14rem;
		height: 14rem;
	}
	@media (min-width: 640px) {
		.mascot {
			width: 18rem;
			height: 18rem;
		}
	}

	.mascot :global(.mascot-art) {
		width: 100%;
		height: 100%;
		overflow: visible;
	}
</style>
