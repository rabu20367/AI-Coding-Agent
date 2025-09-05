import { BaseAgent } from './BaseAgent';
import { CodeChunk, ReviewFinding } from '../types';

export class QualityAgent extends BaseAgent {
  name = 'QualityAgent';
  category = 'quality' as const;

  async analyze(chunk: CodeChunk): Promise<ReviewFinding[]> {
    const findings: ReviewFinding[] = [];
    const lines = chunk.content.split('\n');

    lines.forEach((line, index) => {
      findings.push(...this.detectCodeSmells(chunk, line, index + 1));
      findings.push(...this.detectNamingIssues(chunk, line, index + 1));
      findings.push(...this.detectComplexityIssues(chunk, line, index + 1));
    });

    return findings;
  }

  private detectCodeSmells(chunk: CodeChunk, line: string, lineNumber: number): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // Long functions
    if (this.isLongFunction(chunk, lineNumber)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'medium',
          'Function Too Long',
          'Function exceeds recommended length of 20 lines',
          'Extract helper functions to reduce complexity and improve readability',
          0.8
        )
      );
    }

    // Magic numbers
    if (this.hasMagicNumbers(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'low',
          'Magic Number',
          'Hardcoded numeric value without explanation',
          'Extract to named constant with descriptive name',
          0.7
        )
      );
    }

    return findings;
  }

  private detectNamingIssues(chunk: CodeChunk, line: string, lineNumber: number): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // Poor variable names
    if (this.hasPoorVariableNames(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'low',
          'Poor Variable Naming',
          'Variable name is not descriptive or follows naming conventions',
          'Use descriptive names that clearly indicate purpose',
          0.6
        )
      );
    }

    return findings;
  }

  private detectComplexityIssues(
    chunk: CodeChunk,
    line: string,
    lineNumber: number
  ): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // High cyclomatic complexity
    if (this.hasHighComplexity(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'medium',
          'High Cyclomatic Complexity',
          'Function has too many conditional branches',
          'Refactor into smaller functions with single responsibility',
          0.75
        )
      );
    }

    return findings;
  }

  private isLongFunction(chunk: CodeChunk, lineNumber: number): boolean {
    const lines = chunk.content.split('\n');
    const functionStart = lines.findIndex((line) => /function\s+\w+|const\s+\w+\s*=/.test(line));
    return functionStart !== -1 && lineNumber - functionStart > 20;
  }

  private hasMagicNumbers(line: string): boolean {
    return (
      /\b(?:[0-9]{2,}|[0-9]+\.[0-9]+)\b/.test(line) && !/\b(?:0|1|2|3|4|5|6|7|8|9|10)\b/.test(line)
    );
  }

  private hasPoorVariableNames(line: string): boolean {
    return /(?:var|let|const)\s+(?:a|b|c|temp|tmp|data|item|obj|arr)\b/.test(line);
  }

  private hasHighComplexity(line: string): boolean {
    const complexityKeywords = [
      'if',
      'else',
      'for',
      'while',
      'switch',
      'case',
      'catch',
      '&&',
      '||',
    ];
    return complexityKeywords.filter((keyword) => line.includes(keyword)).length > 3;
  }
}
