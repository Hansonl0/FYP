/**
 * Score Calculator
 * Calculates weighted scores based on rubric results
 */

/**
 * Calculate final weighted score
 * @param {array} rubricResults - Array of rubric results
 * @param {object} rubricConfig - Original rubric configuration
 * @returns {object} Final score and breakdown
 */
function calculateWeightedScore(rubricResults, rubricConfig) {
  let totalWeightedScore = 0;
  let totalWeight = 0;
  let totalPossiblePoints = 0;
  let totalEarnedPoints = 0;
  
  const breakdown = [];
  
  for (let i = 0; i < rubricResults.length; i++) {
    const result = rubricResults[i];
    const rubric = rubricConfig.rubrics[i];
    
    const weight = rubric.weight || 0;
    const percentage = result.percentage || 0;
    
    // Calculate weighted contribution
    const weightedContribution = (percentage / 100) * weight;
    totalWeightedScore += weightedContribution;
    totalWeight += weight;
    
    // Track points
    totalPossiblePoints += result.maxScore;
    totalEarnedPoints += result.score;
    
    breakdown.push({
      rubricName: result.rubricName,
      type: result.type,
      score: result.score,
      maxScore: result.maxScore,
      percentage: result.percentage,
      weight: weight,
      weightedContribution: Math.round(weightedContribution * 100) / 100,
      passed: result.passed,
      feedback: result.feedback
    });
  }
  
  // Calculate final percentage (0-100)
  const finalPercentage = totalWeight > 0 
    ? Math.round((totalWeightedScore / totalWeight) * 100)
    : 0;
  
  // Calculate final score out of total points
  const finalScore = Math.round((finalPercentage / 100) * rubricConfig.totalPoints);
  
  return {
    finalScore,
    totalPoints: rubricConfig.totalPoints,
    finalPercentage,
    breakdown,
    summary: {
      totalRubrics: rubricResults.length,
      passedRubrics: rubricResults.filter(r => r.passed).length,
      totalWeight,
      totalWeightedScore: Math.round(totalWeightedScore * 100) / 100,
      earnedPoints: totalEarnedPoints,
      possiblePoints: totalPossiblePoints
    }
  };
}

/**
 * Generate letter grade based on percentage
 * @param {number} percentage - Score percentage (0-100)
 * @returns {string} Letter grade
 */
function getLetterGrade(percentage) {
  if (percentage >= 97) return 'A+';
  if (percentage >= 93) return 'A';
  if (percentage >= 90) return 'A-';
  if (percentage >= 87) return 'B+';
  if (percentage >= 83) return 'B';
  if (percentage >= 80) return 'B-';
  if (percentage >= 77) return 'C+';
  if (percentage >= 73) return 'C';
  if (percentage >= 70) return 'C-';
  if (percentage >= 67) return 'D+';
  if (percentage >= 63) return 'D';
  if (percentage >= 60) return 'D-';
  return 'F';
}

module.exports = {
  calculateWeightedScore,
  getLetterGrade
};
