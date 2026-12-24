<script lang="ts">
	// The footer on every page, shared by the website and the app.
	const year = new Date().getFullYear();
</script>

<!-- The right padding keeps the text clear of the back-to-top button. -->
<footer class="relative border-t">
	<div class="mx-auto max-w-3xl space-y-2 py-8 pr-20 pl-5 text-xs leading-relaxed text-muted-foreground">
		<p class="font-display text-sm font-extrabold text-foreground">SheRules</p>
		<p>
			Answers are written by AI from the official rulebooks and can be wrong. The official rulebook is the
			final word.
		</p>
		<p>Not affiliated with or endorsed by any league or rulebook publisher.</p>
		<p>© {year} SheRules</p>
	</div>
</footer>
