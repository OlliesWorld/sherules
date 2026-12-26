import type { ClosestRule } from '../types.ts';

// "Closest rules": what a visitor sees when the rulebook doesn't clearly answer. Search always
// returns something, even for a banana bread recipe, so a rule is only suggested when it also
// shares a meaningful word with the question.

const MAX_SUGGESTIONS = 3;

// Words that are in most questions or most rules, so sharing one says nothing.
const COMMON = new Set(
	(
		'about after allowed another anyone away back because been before being best between call called can could did does ' +
		'done during each ever every from game games gets give goes happen happens have help into just know last league like ' +
		'long made make many match mean most much must need only other over play played player players plays question rule ' +
		'rules season should some sport take team teams than that their them then there these they this time under used very ' +
		'want what when where which while will with woman women would your ncaa wnba nwsl pwhl'
	).split(' ')
);

/** "Timeouts" and "timeout", "fouls" and "foul" should match, so a plural s is dropped. */
const words = (text: string) => (text.toLowerCase().match(/[a-z]{3,}/g) ?? []).map((word) => word.replace(/([^s])s$/, '$1'));

const meaningful = (question: string) =>
	new Set((question.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((word) => !COMMON.has(word)).flatMap(words));

/**
 * The part of a heading path that names the rule, without its number:
 * "Rule 5 – … > Section 14. TIMEOUTS GRANTED AND CHARGED > Art. 9" → "Timeouts granted and charged".
 */
export function ruleTitle(headingPath: string): string {
	const parts = headingPath.split(' > ').filter((part) => !/^(Art\. \d+|[A-Z]|Casebook)$/.test(part));
	const last = parts.at(-1) ?? headingPath;
	const title = last.replace(/^((Rule|Law|Section|Article)\s+[\dA-Z.-]+\s*[–—.:]\s*|[\d.]+\s+)/, '').trim() || last;
	return title === title.toUpperCase() ? title.charAt(0) + title.slice(1).toLowerCase() : title;
}

/** Up to three rules to suggest, closest first, one per heading. `excerpts` must be sorted closest first. */
export function closestRules(
	question: string,
	excerpts: { ruleRef: string; headingPath: string; text: string; url: string; page: number }[]
): ClosestRule[] {
	const asked = meaningful(question);
	const suggestions = new Map<string, ClosestRule>();
	for (const { ruleRef, headingPath, text, url, page } of excerpts) {
		const title = ruleTitle(headingPath);
		if (suggestions.has(title) || !words(`${headingPath} ${text}`).some((word) => asked.has(word))) continue;
		suggestions.set(title, { ruleRef, title, url, page });
	}
	return [...suggestions.values()].slice(0, MAX_SUGGESTIONS);
}
