/**
 * Plagiarism Detection Utility Functions
 * Provides multiple algorithms for comparing text content
 */

// Extract words from text (tokenization)
export const getWords = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2); // Filter out very short words
};

// Generate n-grams from text (phrases of n consecutive words)
export const generateNGrams = (text, n = 3) => {
  const words = getWords(text);
  const ngrams = [];
  for (let i = 0; i <= words.length - n; i++) {
    ngrams.push(words.slice(i, i + n).join(" "));
  }
  return ngrams;
};

// Calculate Jaccard similarity (word-level overlap)
// Measures: (intersection of words / union of words) * 100
export const calculateJaccardSimilarity = (text1, text2) => {
  const words1 = new Set(getWords(text1));
  const words2 = new Set(getWords(text2));

  if (words1.size === 0 || words2.size === 0) return 0;

  const intersection = new Set([...words1].filter((x) => words2.has(x)));
  const union = new Set([...words1, ...words2]);

  return Math.round((intersection.size / union.size) * 100);
};

// Calculate n-gram similarity (phrase-level overlap)
// Detects copied phrases by comparing sequences of words
export const calculateNGramSimilarity = (text1, text2, n = 3) => {
  const ngrams1 = new Set(generateNGrams(text1, n));
  const ngrams2 = new Set(generateNGrams(text2, n));

  if (ngrams1.size === 0 || ngrams2.size === 0) return 0;

  const intersection = new Set([...ngrams1].filter((x) => ngrams2.has(x)));
  const union = new Set([...ngrams1, ...ngrams2]);

  return Math.round((intersection.size / union.size) * 100);
};

// Calculate Levenshtein distance (edit distance between two strings)
export const levenshteinDistance = (s1, s2) => {
  const costs = [];
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }
  return costs[s2.length];
};

// Calculate string similarity using Levenshtein distance
export const calculateStringSimilarity = (str1, str2) => {
  // Remove extra whitespace and convert to lowercase for better comparison
  const s1 = str1.toLowerCase().replace(/\s+/g, " ").trim();
  const s2 = str2.toLowerCase().replace(/\s+/g, " ").trim();

  if (s1 === s2) return 100;

  // If one string is significantly longer than the other
  if (Math.abs(s1.length - s2.length) > Math.max(s1.length, s2.length) * 0.5) {
    return 0;
  }

  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;

  if (longer.length === 0) return 100;

  const editDistance = levenshteinDistance(longer, shorter);
  return Math.round(((longer.length - editDistance) / longer.length) * 100);
};

// Calculate combined similarity using multiple methods
// Returns weighted average of Levenshtein, Jaccard, and N-gram similarities
export const calculateCombinedSimilarity = (text1, text2) => {
  if (!text1 || !text2)
    return { combined: 0, levenshtein: 0, jaccard: 0, ngram: 0 };

  const levenshteinSim = calculateStringSimilarity(text1, text2);
  const jaccardSim = calculateJaccardSimilarity(text1, text2);
  const ngramSim = calculateNGramSimilarity(text1, text2);

  // Weights: Levenshtein (30%), Jaccard (30%), N-gram (40%)
  // N-gram has highest weight as it's best at detecting copied phrases
  const combinedScore = Math.round(
    levenshteinSim * 0.3 + jaccardSim * 0.3 + ngramSim * 0.4,
  );

  return {
    combined: combinedScore,
    levenshtein: levenshteinSim,
    jaccard: jaccardSim,
    ngram: ngramSim,
  };
};

// Get content statistics
export const getContentStatistics = (text) => {
  if (!text) {
    return {
      wordsCount: 0,
      charactersCount: 0,
      sentencesCount: 0,
      paragraphsCount: 0,
      uniqueWords: 0,
    };
  }

  const words = getWords(text);
  const uniqueWords = new Set(words);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const paragraphs = text.split(/\n\n+/).filter((p) => p.trim().length > 0);

  return {
    wordsCount: words.length,
    charactersCount: text.length,
    sentencesCount: sentences.length,
    paragraphsCount: paragraphs.length,
    uniqueWords: uniqueWords.size,
    averageWordLength:
      words.length > 0 ? Math.round(text.length / words.length) : 0,
  };
};
