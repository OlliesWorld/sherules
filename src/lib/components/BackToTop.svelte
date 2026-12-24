<script lang="ts">
	import ArrowUp from '@lucide/svelte/icons/arrow-up';

	// A round button that appears once you've scrolled down, e.g. past a long list of rules.
	// Shared by the website and the app. Put it outside <main>: main's entrance animation
	// uses a transform, and `position: fixed` inside a transformed element doesn't stick to the screen.
	const SHOW_AFTER = 400;

	let scrollY = $state(0);
	let visible = $derived(scrollY > SHOW_AFTER);

	function toTop() {
		const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
		// The button is about to hide, so move keyboard focus to the top of the page with it.
		document.querySelector<HTMLElement>('header a')?.focus({ preventScroll: true });
	}
</script>

<svelte:window bind:scrollY />

<!-- `invisible` also takes it out of the tab order and hides it from screen readers.
     The safe-area insets keep it clear of the iPhone's home bar and rounded corners. -->
<button
	type="button"
	onclick={toTop}
	aria-label="Back to top"
	class="fixed right-[calc(1.25rem+env(safe-area-inset-right))] bottom-[calc(1.25rem+env(safe-area-inset-bottom))] z-40 grid size-12 place-items-center rounded-full bg-sport text-sport-foreground shadow-lg transition-[opacity,visibility] duration-200 motion-reduce:transition-none {visible
		? 'opacity-100'
		: 'invisible opacity-0'}"
>
	<ArrowUp class="size-5" aria-hidden="true" />
</button>
