import { PerformanceAgent } from '../src/agents/PerformanceAgent';
import { CodeChunk } from '../src/types';

describe('PerformanceAgent', () => {
  const agent = new PerformanceAgent();
  
  test('detects nested loops', async () => {
    const chunk: CodeChunk = {
      file: 'algorithm.js',
      content: 'for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { process(i, j); } }',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('Nested Loop Performance Issue');
    expect(findings[0].severity).toBe('high');
    expect(findings[0].category).toBe('performance');
  });

  test('detects inefficient array methods', async () => {
    const chunk: CodeChunk = {
      file: 'data.js',
      content: 'items.forEach(item => { process(item); });',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('Inefficient Array Method');
    expect(findings[0].severity).toBe('medium');
  });

  test('detects uncleaned event listeners', async () => {
    const chunk: CodeChunk = {
      file: 'component.js',
      content: 'element.addEventListener("click", handler);',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('Potential Memory Leak');
    expect(findings[0].severity).toBe('medium');
  });

  test('detects N+1 query problem', async () => {
    const chunk: CodeChunk = {
      file: 'service.js',
      content: 'for (const user of users) { const profile = db.find(user.id); }',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('N+1 Query Problem');
    expect(findings[0].severity).toBe('high');
  });

  test('returns empty array for clean code', async () => {
    const chunk: CodeChunk = {
      file: 'utils.js',
      content: 'const result = data.map(item => item.value);',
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
