import { ReviewFinding } from '../types';

export class SuggestionPrioritizer {
  prioritize(findings: ReviewFinding[]): ReviewFinding[] {
    return findings
      .map((finding) => ({
        ...finding,
        priority: this.calculatePriorityScore(finding),
      }))
      .sort((a, b) => b.priority - a.priority);
  }

  private calculatePriorityScore(finding: ReviewFinding): number {
    const severityScores = { critical: 100, high: 75, medium: 50, low: 25 };
    const categoryWeights = { security: 1.5, performance: 1.2, quality: 1.0, architecture: 0.8 };

    return (
      severityScores[finding.severity] * categoryWeights[finding.category] * finding.confidence
    );
  }
}
