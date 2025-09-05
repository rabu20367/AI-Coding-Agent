import { QualityAgent } from '../src/agents/QualityAgent';
import { CodeChunk } from '../src/types';

describe('QualityAgent', () => {
  const agent = new QualityAgent();
  
  test('detects magic numbers', async () => {
    const chunk: CodeChunk = {
      file: 'config.js',
      content: 'const timeout = 5000;',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('Magic Number');
    expect(findings[0].severity).toBe('low');
    expect(findings[0].category).toBe('quality');
  });

  test('detects poor variable names', async () => {
    const chunk: CodeChunk = {
      file: 'utils.js',
      content: 'const temp = processData(input);',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('Poor Variable Naming');
    expect(findings[0].severity).toBe('low');
  });

  test('detects high complexity', async () => {
    const chunk: CodeChunk = {
      file: 'logic.js',
      content: 'if (a && b) { if (c || d) { for (let i = 0; i < n; i++) { if (x) { process(i); } } } }',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('High Cyclomatic Complexity');
    expect(findings[0].severity).toBe('medium');
  });

  test('returns empty array for clean code', async () => {
    const chunk: CodeChunk = {
      file: 'utils.js',
      content: 'const result = processData(input);',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(0);
  });
});
