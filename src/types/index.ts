export interface ReviewFinding {
  id: string;
  file: string;
  line: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: 'security' | 'performance' | 'quality' | 'architecture';
  title: string;
  description: string;
  suggestion: string;
  confidence: number;
  priority: number;
}

export interface CodeChunk {
  file: string;
  content: string;
  startLine: number;
  endLine: number;
  tokens: number;
  context: string;
  type: 'function' | 'class' | 'module' | 'block';
}

export interface ReviewResult {
  findings: ReviewFinding[];
  summary: string;
  score: number;
  executionTime: number;
  agentsUsed: string[];
}

export interface AnalysisConfig {
  maxTokensPerChunk: number;
  enableCaching: boolean;
  concurrentFiles: number;
  memoryLimitMB: number;
}

export interface PullRequest {
  number: number;
  title: string;
  body: string;
  head: {
    ref: string;
    sha: string;
  };
  base: {
    ref: string;
    sha: string;
  };
  files: PullRequestFile[];
  author: {
    login: string;
  };
  created_at: string;
  updated_at: string;
}

export interface PullRequestFile {
  filename: string;
  status: 'added' | 'modified' | 'removed' | 'renamed';
  additions: number;
  deletions: number;
  changes: number;
  patch?: string;
  content?: string;
}
