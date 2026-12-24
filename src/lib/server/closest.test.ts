import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { closestRules, ruleTitle } from './closest.ts';

const excerpt = (ruleRef: string, headingPath: string, text = '') => ({ ruleRef, headingPath, text, url: `https://example.com/#${ruleRef}`, page: 1 });

const timeouts = [
	excerpt('Rule 5-14.10', 'Rule 5 – Scoring and Timing Regulations > Section 14. TIMEOUTS GRANTED AND CHARGED > Art. 10'),
	excerpt('Rule 5-14.9', 'Rule 5 – Scoring and Timing Regulations > Section 14. TIMEOUTS GRANTED AND CHARGED > Art. 9'),
	excerpt('Rule 5-17.1', 'Rule 5 – Scoring and Timing Regulations > Section 17. EXCESSIVE TIMEOUT > Art. 1'),
	excerpt('Rule 1-2.1', 'Rule 1 – Court and Equipment > Section 2. PLAYING COURT > Art. 1', 'The court shall be 94 feet long.')
];

describe('closestRules', () => {
	it('suggests rules that share a word with the question, one per heading, closest first', () => {
		assert.deepEqual(
			closestRules('How many timeouts per quarter', timeouts).map(({ ruleRef, title }) => [ruleRef, title]),
			[['Rule 5-14.10', 'Timeouts granted and charged'], ['Rule 5-17.1', 'Excessive timeout']]
		);
	});

	it('suggests nothing for an off-topic question, however search ranked the rules', () => {
		assert.deepEqual(closestRules("What's a good recipe for banana bread?", timeouts), []);
	});

	it('ignores words that are in almost every rule', () => {
		assert.deepEqual(closestRules('Which team should a player like?', [excerpt('Rule 1', 'Rule 1 – The Team', 'A team is five players.')]), []);
	});

	it('suggests at most three', () => {
		const many = ['A', 'B', 'C', 'D'].map((x) => excerpt(`Rule ${x}`, `Rule 1 – X > Foul type ${x}`));
		assert.equal(closestRules('What is a foul?', many).length, 3);
	});
});

describe('ruleTitle', () => {
	it("names the rule in each rulebook's heading style", () => {
		for (const [path, title] of [
			['Rule 12 – Fouls and Penalties > B > Section I—Types', 'Types'],
			['Law 11 – Offside > 4. Offences and sanctions', 'Offences and sanctions'],
			['Section 7 – Restraining Infractions > Rule 56 – Hooking > 56.6 Awarded Goal', 'Awarded Goal'],
			['Rule 4 – Players’ Uniform and Equipment > 4.5 PERMISSIBLE EQUIPMENT', 'Permissible equipment'],
			['USA Volleyball Casebook > Rule 9 – Playing the Ball', 'Playing the Ball'],
			['Definitions', 'Definitions']
		]) {
			assert.equal(ruleTitle(path), title);
		}
	});
});
