import { CodeChunk } from '../types';

export class SemanticChunker {
  private readonly patterns = {
    javascript: [
      /^(?:function|class|const\s+\w+\s*=\s*(?:async\s+)?(?:\([^)]*\)\s*=>|function))/gm,
      /^(?:export\s+)?(?:function|class|const|let|var)\s+\w+/gm,
    ],
    python: [/^(?:def\s+\w+|class\s+\w+)/gm, /^(?:async\s+def\s+\w+)/gm],
    typescript: [
      /^(?:interface|type|enum)\s+\w+/gm,
      /^(?:export\s+)?(?:function|class|const|let|var)\s+\w+/gm,
    ],
  };

  chunkCode(content: string, filename: string): CodeChunk[] {
    const language = this.detectLanguage(filename);
    const boundaries = this.findLogicalBoundaries(content, language);

    return boundaries.map((boundary) => ({
      file: filename,
      content: boundary.content,
      startLine: boundary.startLine,
      endLine: boundary.endLine,
      tokens: this.estimateTokens(boundary.content),
      context: this.extractContext(boundary, content),
      type: this.detectChunkType(boundary.content),
    }));
  }

  private detectLanguage(filename: string): string {
    if (filename.endsWith('.ts') || filename.endsWith('.tsx')) return 'typescript';
    if (filename.endsWith('.js') || filename.endsWith('.jsx')) return 'javascript';
    if (filename.endsWith('.py')) return 'python';
    if (filename.endsWith('.java')) return 'java';
    if (filename.endsWith('.go')) return 'go';
    if (filename.endsWith('.rs')) return 'rust';
    return 'javascript';
  }

  private findLogicalBoundaries(
    content: string,
    language: string
  ): Array<{
    content: string;
    startLine: number;
    endLine: number;
  }> {
    const lines = content.split('\n');
    const boundaries: Array<{ content: string; startLine: number; endLine: number }> = [];
    const patterns =
      this.patterns[language as keyof typeof this.patterns] || this.patterns.javascript;

    let currentStart = 0;
    let currentContent: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const isBoundary = patterns.some((pattern) => pattern.test(line));

      if (isBoundary && currentContent.length > 0) {
        boundaries.push({
          content: currentContent.join('\n'),
          startLine: currentStart + 1,
          endLine: currentStart + currentContent.length,
        });
        currentContent = [line];
        currentStart = i;
      } else {
        currentContent.push(line);
      }
    }

    if (currentContent.length > 0) {
      boundaries.push({
        content: currentContent.join('\n'),
        startLine: currentStart + 1,
        endLine: currentStart + currentContent.length,
      });
    }

    return boundaries;
  }

  private estimateTokens(content: string): number {
    return Math.ceil(content.length / 4); // Rough estimate
  }

  private extractContext(boundary: any, fullContent: string): string {
    const lines = fullContent.split('\n');
    const contextLines = lines.slice(Math.max(0, boundary.startLine - 3), boundary.endLine + 3);
    return contextLines.join('\n');
  }

  private detectChunkType(content: string): CodeChunk['type'] {
    if (content.includes('class ')) return 'class';
    if (content.includes('function ') || content.includes('=>') || content.includes('def '))
      return 'function';
    if (content.includes('import ') || content.includes('export ')) return 'module';
    return 'block';
  }
}
