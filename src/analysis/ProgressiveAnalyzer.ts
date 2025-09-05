import { CodeChunk, ReviewFinding, ReviewResult } from '../types';
import { SecurityAgent } from '../agents/SecurityAgent';
import { PerformanceAgent } from '../agents/PerformanceAgent';
import { QualityAgent } from '../agents/QualityAgent';
import { SuggestionPrioritizer } from '../utils/SuggestionPrioritizer';

export class ProgressiveAnalyzer {
  private agents = [new SecurityAgent(), new PerformanceAgent(), new QualityAgent()];

  private prioritizer = new SuggestionPrioritizer();

  async analyze(chunks: CodeChunk[]): Promise<ReviewResult> {
    const startTime = Date.now();

    // Pass 1: Quick pattern matching
    const quickFindings = await this.quickAnalysis(chunks);

    // Early return for critical issues
    if (this.hasCriticalIssues(quickFindings)) {
      return this.createResult(quickFindings, startTime);
    }

    // Pass 2: Contextual analysis
    const contextualFindings = await this.contextualAnalysis(chunks, quickFindings);

    // Pass 3: Deep analysis for complex code
    const deepFindings = this.needsDeepAnalysis(chunks)
      ? await this.deepAnalysis(chunks, contextualFindings)
      : [];

    const allFindings = [...quickFindings, ...contextualFindings, ...deepFindings];
    const prioritizedFindings = this.prioritizer.prioritize(allFindings);

    return this.createResult(prioritizedFindings, startTime);
  }

  private async quickAnalysis(chunks: CodeChunk[]): Promise<ReviewFinding[]> {
    const findings: ReviewFinding[] = [];

    for (const chunk of chunks) {
      for (const agent of this.agents) {
        const agentFindings = await agent.analyze(chunk);
        findings.push(...agentFindings);
      }
    }

    return findings;
  }

  private async contextualAnalysis(
    chunks: CodeChunk[],
    _existingFindings: ReviewFinding[]
  ): Promise<ReviewFinding[]> {
    // Additional context-aware analysis
    const findings: ReviewFinding[] = [];

    for (const chunk of chunks) {
      // Check for patterns across multiple chunks
      const relatedChunks = this.findRelatedChunks(chunk, chunks);
      if (relatedChunks.length > 1) {
        findings.push(...this.analyzeCrossChunkPatterns(chunk, relatedChunks));
      }
    }

    return findings;
  }

  private async deepAnalysis(
    chunks: CodeChunk[],
    _existingFindings: ReviewFinding[]
  ): Promise<ReviewFinding[]> {
    // Deep analysis for complex code patterns
    const findings: ReviewFinding[] = [];

    for (const chunk of chunks) {
      if (this.isComplexCode(chunk)) {
        // Additional deep analysis logic
        findings.push(...this.analyzeComplexPatterns(chunk));
      }
    }

    return findings;
  }

  private hasCriticalIssues(findings: ReviewFinding[]): boolean {
    return findings.some((f) => f.severity === 'critical');
  }

  private needsDeepAnalysis(chunks: CodeChunk[]): boolean {
    return chunks.some((chunk) => this.isComplexCode(chunk));
  }

  private isComplexCode(chunk: CodeChunk): boolean {
    return chunk.tokens > 500 || chunk.content.split('\n').length > 50;
  }

  private findRelatedChunks(chunk: CodeChunk, allChunks: CodeChunk[]): CodeChunk[] {
    return allChunks.filter(
      (c) => c.file === chunk.file && Math.abs(c.startLine - chunk.startLine) < 20
    );
  }

  private analyzeCrossChunkPatterns(
    _chunk: CodeChunk,
    _relatedChunks: CodeChunk[]
  ): ReviewFinding[] {
    // Analyze patterns across related chunks
    return [];
  }

  private analyzeComplexPatterns(_chunk: CodeChunk): ReviewFinding[] {
    // Deep analysis for complex code
    return [];
  }

  private createResult(findings: ReviewFinding[], startTime: number): ReviewResult {
    const executionTime = Date.now() - startTime;
    const score = this.calculateScore(findings);
    const summary = this.generateSummary(findings);

    return {
      findings,
      summary,
      score,
      executionTime,
      agentsUsed: this.agents.map((a) => a.name),
    };
  }

  private calculateScore(findings: ReviewFinding[]): number {
    if (findings.length === 0) return 100;

    let score = 100;
    findings.forEach((finding) => {
      const severityScores = { critical: 20, high: 15, medium: 10, low: 5 };
      score -= severityScores[finding.severity] * finding.confidence;
    });

    return Math.max(0, Math.round(score));
  }

  private generateSummary(findings: ReviewFinding[]): string {
    const criticalCount = findings.filter((f) => f.severity === 'critical').length;
    const highCount = findings.filter((f) => f.severity === 'high').length;
    const mediumCount = findings.filter((f) => f.severity === 'medium').length;

    if (criticalCount > 0) {
      return `🚨 Critical issues found: ${criticalCount} critical, ${highCount} high, ${mediumCount} medium. Immediate attention required.`;
    } else if (highCount > 0) {
      return `⚠️ High priority issues: ${highCount} high, ${mediumCount} medium. Review recommended.`;
    } else if (mediumCount > 0) {
      return `ℹ️ Minor issues: ${mediumCount} medium. Consider addressing.`;
    } else {
      return `✅ No significant issues found.`;
    }
  }
}
