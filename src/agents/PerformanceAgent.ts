import { BaseAgent } from './BaseAgent';
import { CodeChunk, ReviewFinding } from '../types';

export class PerformanceAgent extends BaseAgent {
  name = 'PerformanceAgent';
  category = 'performance' as const;

  async analyze(chunk: CodeChunk): Promise<ReviewFinding[]> {
    const findings: ReviewFinding[] = [];
    const lines = chunk.content.split('\n');

    lines.forEach((line, index) => {
      findings.push(...this.detectInefficientLoops(chunk, line, index + 1));
      findings.push(...this.detectMemoryLeaks(chunk, line, index + 1));
      findings.push(...this.detectNPlusOneQueries(chunk, line, index + 1));
    });

    return findings;
  }

  private detectInefficientLoops(
    chunk: CodeChunk,
    line: string,
    lineNumber: number
  ): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // Nested loops
    if (this.hasNestedLoops(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'high',
          'Nested Loop Performance Issue',
          'Nested loops can cause O(n²) complexity',
          'Consider using Map/Set for O(1) lookups or optimize algorithm',
          0.8
        )
      );
    }

    // Inefficient array methods
    if (this.hasInefficientArrayMethods(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'medium',
          'Inefficient Array Method',
          'Using forEach instead of for...of for better performance',
          'Replace with: for (const item of items) { process(item); }',
          0.7
        )
      );
    }

    return findings;
  }

  private detectMemoryLeaks(chunk: CodeChunk, line: string, lineNumber: number): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // Event listeners without cleanup
    if (this.hasUncleanedEventListeners(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'medium',
          'Potential Memory Leak',
          'Event listener added without corresponding removeEventListener',
          'Add cleanup in componentWillUnmount or useEffect cleanup',
          0.75
        )
      );
    }

    return findings;
  }

  private detectNPlusOneQueries(
    chunk: CodeChunk,
    line: string,
    lineNumber: number
  ): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // Database queries in loops
    if (this.hasQueriesInLoops(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'high',
          'N+1 Query Problem',
          'Database query inside loop can cause N+1 queries',
          'Use batch queries or eager loading to fetch all data at once',
          0.85
        )
      );
    }

    return findings;
  }

  private hasNestedLoops(line: string): boolean {
    return /for\s*\([^)]*\)\s*\{[^}]*for\s*\([^)]*\)/.test(line);
  }

  private hasInefficientArrayMethods(line: string): boolean {
    return /\.forEach\([^)]*\)/.test(line) && !/\.map\(|\.filter\(|\.reduce\(/.test(line);
  }

  private hasUncleanedEventListeners(line: string): boolean {
    return /addEventListener\(/.test(line) && !/removeEventListener\(/.test(line);
  }

  private hasQueriesInLoops(line: string): boolean {
    return /for\s*\([^)]*\)\s*\{[^}]*\.(?:find|findOne|query|select)/.test(line);
  }
}
