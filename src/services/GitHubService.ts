import { Octokit } from '@octokit/rest';
import { ReviewResult, PullRequest, PullRequestFile } from '../types';
import { SemanticChunker } from '../utils/SemanticChunker';
import { ProgressiveAnalyzer } from '../analysis/ProgressiveAnalyzer';

export class GitHubService {
  private octokit: Octokit;
  private chunker: SemanticChunker;
  private analyzer: ProgressiveAnalyzer;

  constructor(token: string) {
    this.octokit = new Octokit({ auth: token });
    this.chunker = new SemanticChunker();
    this.analyzer = new ProgressiveAnalyzer();
  }

  async processPullRequest(prNumber: number): Promise<ReviewResult> {
    console.log(`🔍 Fetching PR #${prNumber}...`);

    await this.getPullRequest(prNumber);
    const files = await this.getChangedFiles(prNumber);

    console.log(`📁 Found ${files.length} changed files`);

    // Process files in parallel with concurrency control
    const chunks = await this.processFilesInParallel(files);

    console.log(`🧩 Created ${chunks.length} code chunks for analysis`);

    // Run analysis
    const result = await this.analyzer.analyze(chunks);

    // Post results to GitHub
    await this.postReview(prNumber, result);

    return result;
  }

  private async getPullRequest(prNumber: number): Promise<PullRequest> {
    const { data } = await this.octokit.pulls.get({
      owner: process.env.GITHUB_OWNER!,
      repo: process.env.GITHUB_REPO!,
      pull_number: prNumber,
    });

    return {
      number: data.number,
      title: data.title,
      body: data.body || '',
      head: {
        ref: data.head.ref,
        sha: data.head.sha,
      },
      base: {
        ref: data.base.ref,
        sha: data.base.sha,
      },
      files: [], // Will be populated by getChangedFiles
      author: {
        login: data.user?.login || 'unknown',
      },
      created_at: data.created_at,
      updated_at: data.updated_at || data.created_at,
    };
  }

  private async getChangedFiles(prNumber: number): Promise<PullRequestFile[]> {
    const { data } = await this.octokit.pulls.listFiles({
      owner: process.env.GITHUB_OWNER!,
      repo: process.env.GITHUB_REPO!,
      pull_number: prNumber,
    });

    return data.map((file) => ({
      filename: file.filename,
      status: file.status as any,
      additions: file.additions,
      deletions: file.deletions,
      changes: file.changes,
      patch: file.patch,
    }));
  }

  private async processFilesInParallel(files: PullRequestFile[]): Promise<any[]> {
    const concurrency = parseInt(process.env.CONCURRENT_FILES || '3');
    const chunks: any[] = [];

    for (let i = 0; i < files.length; i += concurrency) {
      const batch = files.slice(i, i + concurrency);
      const batchChunks = await Promise.all(batch.map((file) => this.processFile(file)));
      chunks.push(...batchChunks.flat());
    }

    return chunks;
  }

  private async processFile(file: PullRequestFile): Promise<any[]> {
    if (!this.shouldAnalyzeFile(file.filename)) {
      console.log(`⏭️  Skipping ${file.filename} (not a supported file type)`);
      return [];
    }

    try {
      const content = await this.getFileContent(
        file.filename,
        file.status === 'added' ? 'HEAD' : 'HEAD~1'
      );
      const chunks = this.chunker.chunkCode(content, file.filename);
      console.log(`📄 Processed ${file.filename}: ${chunks.length} chunks`);
      return chunks;
    } catch (error) {
      console.warn(`⚠️  Could not process ${file.filename}: ${error}`);
      return [];
    }
  }

  private async getFileContent(filename: string, ref: string): Promise<string> {
    const { data } = await this.octokit.repos.getContent({
      owner: process.env.GITHUB_OWNER!,
      repo: process.env.GITHUB_REPO!,
      path: filename,
      ref: ref,
    });

    if ('content' in data && data.content) {
      return Buffer.from(data.content, 'base64').toString('utf-8');
    }

    throw new Error('File content not found');
  }

  private shouldAnalyzeFile(filename: string): boolean {
    const relevantExtensions = ['.ts', '.js', '.tsx', '.jsx', '.py', '.java', '.go', '.rs'];
    return relevantExtensions.some((ext) => filename.endsWith(ext));
  }

  private async postReview(prNumber: number, result: ReviewResult): Promise<void> {
    console.log(`📝 Posting review for PR #${prNumber}...`);

    // Create inline comments for critical and high severity issues
    const comments = result.findings
      .filter((f) => f.severity === 'critical' || f.severity === 'high')
      .slice(0, 10) // Limit to 10 comments to avoid spam
      .map((finding) => ({
        path: finding.file,
        line: finding.line,
        body: `**${finding.title}** (${finding.severity})\n\n${finding.description}\n\n**Suggestion:** ${finding.suggestion}`,
      }));

    if (comments.length > 0) {
      await this.octokit.pulls.createReview({
        owner: process.env.GITHUB_OWNER!,
        repo: process.env.GITHUB_REPO!,
        pull_number: prNumber,
        event: 'COMMENT',
        comments,
      });
      console.log(`💬 Posted ${comments.length} inline comments`);
    }

    // Post summary comment
    const summaryBody = this.generateSummaryBody(result);
    await this.octokit.pulls.createReview({
      owner: process.env.GITHUB_OWNER!,
      repo: process.env.GITHUB_REPO!,
      pull_number: prNumber,
      event: 'COMMENT',
      body: summaryBody,
    });

    console.log(`📊 Posted summary review`);
  }

  private generateSummaryBody(result: ReviewResult): string {
    const criticalCount = result.findings.filter((f) => f.severity === 'critical').length;
    const highCount = result.findings.filter((f) => f.severity === 'high').length;
    const mediumCount = result.findings.filter((f) => f.severity === 'medium').length;
    const lowCount = result.findings.filter((f) => f.severity === 'low').length;

    return `## 🤖 AI Code Review Summary

${result.summary}

### 📊 Statistics
- **Overall Score:** ${result.score}/100
- **Total Findings:** ${result.findings.length}
- **Critical:** ${criticalCount} | **High:** ${highCount} | **Medium:** ${mediumCount} | **Low:** ${lowCount}
- **Execution Time:** ${result.executionTime}ms
- **Agents Used:** ${result.agentsUsed.join(', ')}

### 🔍 Top Issues
${result.findings
  .slice(0, 5)
  .map((f) => `- **${f.title}** (${f.severity}) - Line ${f.line} in \`${f.file}\``)
  .join('\n')}

${result.findings.length > 5 ? `\n*... and ${result.findings.length - 5} more issues*` : ''}

---
*This review was generated by the AI Code Review Agent*`;
  }
}
