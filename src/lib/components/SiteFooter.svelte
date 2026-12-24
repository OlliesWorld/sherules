<script lang="ts">
	// The footer on every page, shared by the website and the app.
	const year = new Date().getFullYear();
</script>

<!-- Spans the whole window: stacked on phones, two sides on wider screens.
     The right padding keeps the text clear of the back-to-top button. In the app, the body is
     padded for the iPhone's home bar; the negative margin carries the footer's color down into it. -->
<footer
	class="relative -mb-[env(safe-area-inset-bottom)] w-full border-t bg-muted pb-[env(safe-area-inset-bottom)]"
>
	<div
		class="flex flex-col gap-4 py-8 pr-20 pl-5 text-xs leading-relaxed text-muted-foreground sm:pr-24 sm:pl-8 md:flex-row md:items-end md:justify-between md:gap-12"
	>
		<div class="space-y-1">
			<p class="font-display text-sm font-extrabold text-foreground">SheRules</p>
			<p>
				Answers are written by AI from the official rulebooks and can be wrong. The official rulebook is the
				final word.
			</p>
			<p>Not affiliated with or endorsed by any league or rulebook publisher.</p>
		</div>
		<div class="space-y-1 md:shrink-0 md:text-right">
			<p>
				Made with <span role="img" aria-label="love">💙</span> by
				<a
					href="https://roni.rocks/"
					target="_blank"
					rel="noopener"
					class="font-bold text-foreground underline underline-offset-2 hover:text-sport">Roni</a
				>
			</p>
			<p>© {year} SheRules</p>
		</div>
	</div>
</footer>
