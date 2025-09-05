import { CodeChunk, ReviewFinding } from '../types';

export abstract class BaseAgent {
  abstract name: string;
  abstract category: ReviewFinding['category'];

  abstract analyze(_chunk: CodeChunk): Promise<ReviewFinding[]>;

  protected createFinding(
    chunk: CodeChunk,
    line: number,
    severity: ReviewFinding['severity'],
    title: string,
    description: string,
    suggestion: string,
    confidence: number = 0.8
  ): ReviewFinding {
    return {
      id: `${this.name}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      file: chunk.file,
      line: chunk.startLine + line - 1,
      severity,
      category: this.category,
      title,
      description,
      suggestion,
      confidence,
      priority: this.calculatePriority(severity, confidence),
    };
  }

  private calculatePriority(severity: ReviewFinding['severity'], confidence: number): number {
    const severityScores = { critical: 100, high: 75, medium: 50, low: 25 };
    return severityScores[severity] * confidence;
  }
}
