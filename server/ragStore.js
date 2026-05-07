/**
 * ragStore.js — Lightweight TF-IDF vector store for RAG retrieval.
 * Zero external dependencies. Indexes judgment text into searchable chunks
 * and retrieves the most relevant ones for a given query.
 */

/** @type {Map<string, { caseId: string, caseNumber: string, page: number, text: string, vector: Map<string, number> }[]>} */
const caseChunks = new Map();

/** @type {Map<string, number>} */
const documentFrequency = new Map();
let totalDocuments = 0;

const CHUNK_SIZE = 280;
const CHUNK_OVERLAP = 60;
const STOP_WORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "could",
  "should", "may", "might", "shall", "can", "need", "dare", "ought",
  "used", "to", "of", "in", "for", "on", "with", "at", "by", "from",
  "as", "into", "through", "during", "before", "after", "above", "below",
  "between", "out", "off", "over", "under", "again", "further", "then",
  "once", "here", "there", "when", "where", "why", "how", "all", "each",
  "every", "both", "few", "more", "most", "other", "some", "such", "no",
  "nor", "not", "only", "own", "same", "so", "than", "too", "very",
  "and", "but", "or", "if", "while", "because", "until", "although",
  "this", "that", "these", "those", "it", "its", "he", "she", "they",
  "them", "his", "her", "their", "we", "our", "you", "your", "i", "me",
  "my", "which", "who", "whom", "what", "up",
]);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0C80-\u0CFF]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function computeTermFrequency(tokens) {
  const tf = new Map();
  for (const token of tokens) {
    tf.set(token, (tf.get(token) || 0) + 1);
  }
  const maxFreq = Math.max(...tf.values(), 1);
  for (const [term, count] of tf) {
    tf.set(term, 0.5 + 0.5 * (count / maxFreq));
  }
  return tf;
}

function splitIntoChunks(text, pageNumber) {
  const words = text.split(/\s+/);
  const chunks = [];
  for (let start = 0; start < words.length; start += CHUNK_SIZE - CHUNK_OVERLAP) {
    const slice = words.slice(start, start + CHUNK_SIZE);
    if (slice.length < 20) break;
    chunks.push({
      text: slice.join(" "),
      page: pageNumber,
    });
  }
  return chunks;
}

function rebuildIdf() {
  documentFrequency.clear();
  totalDocuments = 0;

  for (const chunks of caseChunks.values()) {
    for (const chunk of chunks) {
      totalDocuments += 1;
      const seen = new Set();
      for (const [term] of chunk.vector) {
        if (!seen.has(term)) {
          seen.add(term);
          documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1);
        }
      }
    }
  }
}

function idf(term) {
  const df = documentFrequency.get(term) || 0;
  return Math.log((totalDocuments + 1) / (df + 1)) + 1;
}

function tfidfVector(tf) {
  const vec = new Map();
  for (const [term, tfVal] of tf) {
    vec.set(term, tfVal * idf(term));
  }
  return vec;
}

function cosineSimilarity(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const [term, valA] of vecA) {
    const valB = vecB.get(term) || 0;
    dot += valA * valB;
    normA += valA * valA;
  }
  for (const [, valB] of vecB) {
    normB += valB * valB;
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

/**
 * Index a case's pages into the vector store.
 */
export function indexCase(caseId, caseNumber, pages) {
  removeCase(caseId);

  const chunks = [];
  for (const page of pages) {
    if (!page.text || page.text.trim().length < 30) continue;
    const pageChunks = splitIntoChunks(page.text, page.number);
    for (const chunk of pageChunks) {
      const tokens = tokenize(chunk.text);
      const tf = computeTermFrequency(tokens);
      chunks.push({
        caseId,
        caseNumber,
        page: chunk.page,
        text: chunk.text,
        vector: tf,
      });
    }
  }

  caseChunks.set(caseId, chunks);
  rebuildIdf();
}

/**
 * Remove a case from the index.
 */
export function removeCase(caseId) {
  if (caseChunks.has(caseId)) {
    caseChunks.delete(caseId);
    rebuildIdf();
  }
}

/**
 * Search for the most relevant chunks matching the query.
 */
export function searchChunks(query, { topK = 5, caseId = null } = {}) {
  const queryTokens = tokenize(query);
  const queryTf = computeTermFrequency(queryTokens);
  const queryVec = tfidfVector(queryTf);

  const results = [];

  for (const [id, chunks] of caseChunks) {
    if (caseId && id !== caseId) continue;
    for (const chunk of chunks) {
      const chunkVec = tfidfVector(chunk.vector);
      const score = cosineSimilarity(queryVec, chunkVec);
      if (score > 0.02) {
        results.push({
          caseId: chunk.caseId,
          caseNumber: chunk.caseNumber,
          page: chunk.page,
          text: chunk.text,
          score: Math.round(score * 1000) / 1000,
        });
      }
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
}

/**
 * Return index statistics.
 */
export function getIndexStats() {
  let totalChunks = 0;
  for (const chunks of caseChunks.values()) {
    totalChunks += chunks.length;
  }
  return {
    casesIndexed: caseChunks.size,
    totalChunks,
    vocabularySize: documentFrequency.size,
  };
}

/**
 * Index all existing cases from the database.
 */
export function indexAllFromDb(listCasesFn, extractPdfTextFn) {
  const cases = listCasesFn();
  let indexed = 0;

  for (const record of cases) {
    // Build pseudo-pages from the evidence and directives we already have
    const syntheticPages = [];

    // Add summary as a searchable chunk
    if (record.summary) {
      syntheticPages.push({ number: 0, text: record.summary });
    }

    // Add directives
    for (const directive of record.directives || []) {
      syntheticPages.push({
        number: 0,
        text: `${directive.title}: ${directive.detail}`,
      });
    }

    // Add evidence quotes
    for (const ev of record.evidence || []) {
      syntheticPages.push({
        number: ev.page || 0,
        text: `${ev.label}: ${ev.quote}`,
      });
    }

    // Add core metadata as searchable text
    const metaText = [
      record.caseNumber,
      record.title,
      record.court,
      record.judge,
      record.petitioner,
      record.respondent,
      record.department,
      record.legalArea,
      record.disposition,
    ]
      .filter(Boolean)
      .join(". ");

    if (metaText) {
      syntheticPages.push({ number: 0, text: metaText });
    }

    if (syntheticPages.length > 0) {
      indexCase(record.id, record.caseNumber, syntheticPages);
      indexed += 1;
    }
  }

  return indexed;
}
