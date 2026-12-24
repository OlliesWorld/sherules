import type { Client } from '@libsql/client';
import type { ChunkType } from '../ingest/types.ts';
import { EMBEDDING_MODEL_TAG, queryInput, type Embedder } from './embed.ts';

// How many chunks to send to the answer model. Fewer risks missing the right rule;
// more fills the prompt with loosely related rules. Tune it with the evals.
export const TOP_K = 5;

export interface RetrievedChunk {
	id: string;
	sourceId: string;
	season: string;
	ruleRef: string;
	type: ChunkType;
	headingPath: string;
	text: string;
	page: number;
	/** Cosine distance to the question: 0 = same meaning, 1 = unrelated, 2 = opposite. Lower is closer. */
	distance: number;
}

/**
 * Embeds the question and returns the closest chunks for one sport and league.
 * Chunks named in `pinnedRefs` come back however far they are, on top of the `limit` closest.
 */
export async function searchChunks(
	db: Client,
	embedder: Embedder,
	question: string,
	sport: string,
	league: string,
	limit = TOP_K,
	pinnedRefs: string[] = []
): Promise<RetrievedChunk[]> {
	const questionVector = await embedder.embedOne(queryInput(question));

	// Filter first, then rank: only this sport and league, and only vectors from the
	// same embedding model (vectors from different models can't be compared).
	// Every remaining chunk is compared, which is exact and fast at this size.
	// Pinned chunks sort ahead of the rest, and the limit grows to make room for them.
	const pinnedFirst = pinnedRefs.length > 0 ? `rule_ref IN (${pinnedRefs.map(() => '?').join(', ')}) DESC, ` : '';
	const result = await db.execute({
		sql: `SELECT id, source_id, season, rule_ref, type, heading_path, text, page,
				vector_distance_cos(embedding, vector32(?)) AS distance
			FROM chunks
			WHERE sport = ? AND league = ? AND embedding_model = ?
			ORDER BY ${pinnedFirst}distance
			LIMIT ?`,
		args: [JSON.stringify(questionVector), sport, league, EMBEDDING_MODEL_TAG, ...pinnedRefs, limit + pinnedRefs.length]
	});

	return result.rows.map(toChunk);
}

/**
 * Merges results from several searches of the same rulebook (the original question and its
 * rewrites): each chunk keeps its closest distance, and the closest `limit` chunks are returned,
 * plus any `pinnedRefs` chunks that didn't make the cut.
 */
export function mergeResults(resultSets: RetrievedChunk[][], limit = TOP_K, pinnedRefs: string[] = []): RetrievedChunk[] {
	const best = new Map<string, RetrievedChunk>();
	for (const chunk of resultSets.flat()) {
		const seen = best.get(chunk.id);
		if (!seen || chunk.distance < seen.distance) best.set(chunk.id, chunk);
	}
	return [...best.values()]
		.sort((a, b) => a.distance - b.distance)
		.filter((chunk, i) => i < limit || pinnedRefs.includes(chunk.ruleRef));
}

function toChunk(row: Record<string, unknown>): RetrievedChunk {
	return {
		id: String(row.id),
		sourceId: String(row.source_id),
		season: String(row.season),
		ruleRef: String(row.rule_ref),
		type: row.type as ChunkType,
		headingPath: String(row.heading_path),
		text: String(row.text),
		page: Number(row.page),
		distance: Number(row.distance)
	};
}
