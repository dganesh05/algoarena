// Simple but effective sentiment analysis (no API needed!)
export function analyzeSentiment(text) {
    const lowerText = text.toLowerCase();

    // Positive indicators
    const positiveWords = [
        'solved', 'finally', 'happy', 'success', 'working', 'great', 'awesome',
        'thanks', 'helpful', 'perfect', 'easy', 'got it', 'figured', 'understand',
        'excellent', 'amazing', 'love', 'best', 'good', 'nice', 'yay', 'yes'
    ];

    // Negative indicators
    const negativeWords = [
        'stuck', 'help', 'confused', 'frustrated', 'error', 'wrong', 'fail',
        'issue', 'problem', 'difficult', 'hard', 'cant', "can't", 'unable',
        'struggling', 'confused', 'lost', 'broken', 'bug', 'not working'
    ];

    // Question indicators (neutral)
    const questionWords = ['how', 'what', 'why', 'when', 'where', 'which', '?'];

    let positiveCount = 0;
    let negativeCount = 0;
    let questionCount = 0;

    // Count matches
    positiveWords.forEach(word => {
        if (lowerText.includes(word)) positiveCount++;
    });

    negativeWords.forEach(word => {
        if (lowerText.includes(word)) negativeCount++;
    });

    questionWords.forEach(word => {
        if (lowerText.includes(word)) questionCount++;
    });

    // Determine sentiment
    if (positiveCount > negativeCount && positiveCount > 0) {
        return { label: 'POSITIVE', score: 0.8 };
    } else if (negativeCount > positiveCount && negativeCount > 0) {
        return { label: 'NEGATIVE', score: 0.8 };
    } else {
        return { label: 'NEUTRAL', score: 0.6 };
    }
}

// Topic Classification (Keep this - it works great!)
export function classifyTopics(text) {
    const lowerText = text.toLowerCase();
    const topics = [];

    const topicKeywords = {
        'Arrays': [
            'array', 'subarray', 'two sum', 'three sum', 'sliding window',
            'sort', 'sorting', 'binary search', 'matrix', 'grid'
        ],
        'Dynamic Programming': [
            'dp', 'dynamic programming', 'memoization', 'tabulation',
            'knapsack', 'subsequence', 'fibonacci', 'optimal substructure',
            'overlapping', 'bottom up', 'top down'
        ],
        'Graphs': [
            'graph', 'bfs', 'dfs', 'tree', 'node', 'edge', 'vertex',
            'dijkstra', 'shortest path', 'cycle', 'connected', 'traversal'
        ],
        'Strings': [
            'string', 'substring', 'palindrome', 'pattern', 'anagram',
            'character', 'longest common', 'edit distance'
        ],
        'Trees': [
            'tree', 'binary tree', 'bst', 'binary search tree', 'preorder',
            'inorder', 'postorder', 'level order', 'root', 'leaf'
        ],
        'Greedy': [
            'greedy', 'optimal choice', 'local optimum', 'interval',
            'activity selection', 'minimum spanning'
        ],
        'Backtracking': [
            'backtrack', 'permutation', 'combination', 'n-queens',
            'sudoku', 'recursive', 'explore all'
        ],
        'Hash Tables': [
            'hash', 'hashmap', 'hashtable', 'dictionary', 'map',
            'frequency', 'counter'
        ],
        'Linked Lists': [
            'linked list', 'node', 'pointer', 'cycle detection',
            'reverse', 'merge', 'head', 'tail'
        ],
        'Heaps': [
            'heap', 'priority queue', 'k largest', 'k smallest',
            'median', 'min heap', 'max heap'
        ],
        'Math': [
            'math', 'prime', 'gcd', 'lcm', 'modulo', 'arithmetic',
            'geometry', 'probability'
        ]
    };

    // Check for each topic
    for (const [topic, keywords] of Object.entries(topicKeywords)) {
        const matchCount = keywords.filter(keyword =>
            lowerText.includes(keyword)
        ).length;

        if (matchCount > 0) {
            topics.push({ topic, confidence: matchCount / keywords.length });
        }
    }

    // Sort by confidence and return top 3
    topics.sort((a, b) => b.confidence - a.confidence);
    return topics.slice(0, 3).map(t => t.topic);
}

// Combined analysis - now fully client-side!
export function analyzePost(title, content) {
    const fullText = `${title} ${content || ''}`;

    const sentiment = analyzeSentiment(fullText);
    const topics = classifyTopics(fullText);

    return {
        sentiment: sentiment.label,
        sentimentScore: sentiment.score,
        topics: topics.length > 0 ? topics : ['General']
    };
}