import { BaseAgent } from './BaseAgent';
import { CodeChunk, ReviewFinding } from '../types';

export class SecurityAgent extends BaseAgent {
  name = 'SecurityAgent';
  category = 'security' as const;

  async analyze(chunk: CodeChunk): Promise<ReviewFinding[]> {
    const findings: ReviewFinding[] = [];
    const lines = chunk.content.split('\n');

    lines.forEach((line, index) => {
      findings.push(...this.detectInjectionVulnerabilities(chunk, line, index + 1));
      findings.push(...this.detectAuthenticationIssues(chunk, line, index + 1));
      findings.push(...this.detectDataExposure(chunk, line, index + 1));
    });

    return findings;
  }

  private detectInjectionVulnerabilities(
    chunk: CodeChunk,
    line: string,
    lineNumber: number
  ): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // SQL Injection
    if (this.hasSQLInjection(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'critical',
          'SQL Injection Vulnerability',
          'Direct string concatenation in SQL query allows injection attacks',
          'Use parameterized queries: db.query("SELECT * FROM users WHERE id = ?", [userId])',
          0.95
        )
      );
    }

    // Command Injection
    if (this.hasCommandInjection(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'critical',
          'Command Injection Vulnerability',
          'User input directly passed to system command',
          'Use execFile() with proper argument validation or escape user input',
          0.9
        )
      );
    }

    return findings;
  }

  private detectAuthenticationIssues(
    chunk: CodeChunk,
    line: string,
    lineNumber: number
  ): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // Weak password hashing
    if (this.hasWeakPasswordHashing(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'high',
          'Weak Password Hashing',
          'Using MD5 or SHA1 for password hashing is insecure',
          'Use bcrypt, scrypt, or Argon2 for password hashing',
          0.85
        )
      );
    }

    // Hardcoded secrets
    if (this.hasHardcodedSecrets(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'critical',
          'Hardcoded Secret',
          'API keys or passwords hardcoded in source code',
          'Move secrets to environment variables or secure vault',
          0.95
        )
      );
    }

    return findings;
  }

  private detectDataExposure(chunk: CodeChunk, line: string, lineNumber: number): ReviewFinding[] {
    const findings: ReviewFinding[] = [];

    // Sensitive data logging
    if (this.hasSensitiveDataLogging(line)) {
      findings.push(
        this.createFinding(
          chunk,
          lineNumber,
          'high',
          'Sensitive Data Exposure',
          'Logging sensitive information like passwords or tokens',
          'Remove or mask sensitive data in logs',
          0.8
        )
      );
    }

    return findings;
  }

  private hasSQLInjection(line: string): boolean {
    return (
      /SELECT.*\+.*\$|INSERT.*\+.*\$|UPDATE.*\+.*\$|DELETE.*\+.*\$/.test(line) ||
      /`.*\$\{.*\}`/.test(line)
    );
  }

  private hasCommandInjection(line: string): boolean {
    return /exec\(.*\+|spawn\(.*\+|system\(.*\+/.test(line);
  }

  private hasWeakPasswordHashing(line: string): boolean {
    return /md5\(|sha1\(|createHash\('md5'\)|createHash\('sha1'\)/.test(line);
  }

  private hasHardcodedSecrets(line: string): boolean {
    return /(?:api[_-]?key|secret|password|token)\s*[:=]\s*['"][^'"]{8,}['"]/i.test(line);
  }

  private hasSensitiveDataLogging(line: string): boolean {
    return /console\.log.*password|console\.log.*token|console\.log.*secret/i.test(line);
  }
}
