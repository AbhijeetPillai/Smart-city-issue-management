// Calculate distance between two lat/lng coordinates in km using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c; // Distance in km
}

// Convert string to set of normalized words
function getWordSet(text) {
  if (!text) return new Set();
  return new Set(text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 2));
}

// Basic Jaccard similarity
function jaccardSimilarity(setA, setB) {
  if (setA.size === 0 && setB.size === 0) return 0;
  const intersection = new Set([...setA].filter(x => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  return intersection.size / union.size;
}

/**
 * Checks if a new issue is a potential duplicate of existing ones.
 * @param {Object} newIssue - { title, description, lat, lng }
 * @param {Array} existingIssues - Array of recently submitted/open issues
 * @returns {Object|null} The potentially duplicated issue and confidence score, or null.
 */
function findDuplicate(newIssue, existingIssues) {
  const DISTANCE_THRESHOLD_KM = 0.1; // 100 meters
  const TEXT_SIMILARITY_THRESHOLD = 0.3; // 30% word match

  const newTitleWords = getWordSet(newIssue.title);
  const newDescWords = getWordSet(newIssue.description);

  let highestScore = 0;
  let duplicate = null;

  for (const issue of existingIssues) {
    const distance = calculateDistance(newIssue.lat, newIssue.lng, issue.lat, issue.lng);
    
    // Quick filter: Must be within radius
    if (distance <= DISTANCE_THRESHOLD_KM) {
      const titleSim = jaccardSimilarity(newTitleWords, getWordSet(issue.title));
      const descSim = jaccardSimilarity(newDescWords, getWordSet(issue.description));
      
      const combinedSim = (titleSim * 0.6) + (descSim * 0.4); // weighted similarity

      if (combinedSim >= TEXT_SIMILARITY_THRESHOLD && combinedSim > highestScore) {
        highestScore = combinedSim;
        duplicate = issue;
      }
    }
  }

  return duplicate ? { issue: duplicate, confidence: highestScore } : null;
}

/**
 * Calculates a dynamic priority score for an issue.
 * For new issues, created_at is not yet set — base score on priority only.
 */
function calculatePriorityScore(issue) {
  let score = 0;

  // Base score from user-selected priority
  const priorityWeights = { 'Low': 10, 'Medium': 30, 'High': 60, 'Critical': 100 };
  score += (priorityWeights[issue.priority] || 10);

  // Age factor — only if created_at exists (existing issues)
  if (issue.created_at) {
    const daysOld = Math.floor((Date.now() - new Date(issue.created_at).getTime()) / 86400000);
    score += Math.min(daysOld * 2, 20);
  }

  // Upvotes factor
  score += (issue.upvotes_count || 0) * 5;

  return Math.min(score, 100);
}

module.exports = {
  calculateDistance,
  findDuplicate,
  calculatePriorityScore
};
