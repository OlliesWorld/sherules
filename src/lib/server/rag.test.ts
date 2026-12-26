import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import type { GoogleGenAI } from '@google/genai';
import { createDb, ensureSchema, replaceSourceChunks, type ChunkRow } from './db.ts';
import { EMBEDDING_DIMENSIONS, EMBEDDING_MODEL_TAG, type Embedder } from './embed.ts';
import { askRulebook } from './rag.ts';

// The whole flow against a real in-memory database, with the two Gemini calls faked.

const vector = (x: number, y: number) => [x, y, ...Array<number>(EMBEDDING_DIMENSIONS - 2).fill(0)];

const row = (ruleRef: string, embedding: number[]): ChunkRow => ({
	id: ruleRef, sport: 'basketball', league: 'ncaa', season: '2026-27', sourceId: 'test', division: 'all' as ChunkRow['division'],
	ruleRef, type: 'rule', headingPath: 'Timeouts', text: `Text of ${ruleRef}`, page: 1, embeddingModel: EMBEDDING_MODEL_TAG, embedding
});

async function ask(question: string) {
	const db = createDb(':memory:');
	await ensureSchema(db);
	// Ten rules right next to the question, and the two that hold the answer far from it.
	const near = Array.from({ length: 10 }, (_, i) => row(`Rule 1-${i + 1}`, vector(1, i / 100)));
	await replaceSourceChunks(db, 'test', [...near, row('Rule 5-14.9', vector(0, 1)), row('Rule 5-14.10', vector(-1, 1))]);

	const prompts: string[] = [];
	const genai = {
		models: {
			generateContent: async ({ contents }: { contents: string }) => {
				if (!contents.startsWith('Rulebook excerpts')) return { text: JSON.stringify({ query: 'team timeouts' }) };
				prompts.push(contents);
				return { text: JSON.stringify({ found: true, answer: 'Per game.', citations: ['Rule 5-14.9'] }) };
			}
		}
	} as unknown as GoogleGenAI;
	const embedder = { embedOne: async () => vector(1, 0) } as unknown as Embedder;
	return { result: await askRulebook({ db, embedder, genai }, { question, sport: 'basketball', league: 'ncaa' }), prompts };
}

describe('askRulebook', () => {
	it("sends a glossary note's rules to the answer model even when search ranks them last", async () => {
		const { result, prompts } = await ask('How many timeouts per quarter');
		const refs = result.excerpts.map((excerpt) => excerpt.ruleRef);
		assert.deepEqual(refs, ['Rule 1-1', 'Rule 1-2', 'Rule 1-3', 'Rule 1-4', 'Rule 1-5', 'Rule 5-14.9', 'Rule 5-14.10']);
		assert.match(prompts[0], /\[Rule 5-14\.10\]/);
		assert.match(prompts[0], /counts team timeouts per game/);
		assert.deepEqual(result.citations.map((citation) => citation.ruleRef), ['Rule 5-14.9']);
	});

	it('sends only the closest rules when no glossary note matches', async () => {
		const { result } = await ask('How long is a quarter?');
		assert.equal(result.excerpts.length, 5);
		assert.ok(result.excerpts.every((excerpt) => excerpt.ruleRef.startsWith('Rule 1-')));
	});
});
