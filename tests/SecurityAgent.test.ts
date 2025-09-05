import { SecurityAgent } from '../src/agents/SecurityAgent';
import { CodeChunk } from '../src/types';

describe('SecurityAgent', () => {
  const agent = new SecurityAgent();
  
  test('detects SQL injection vulnerability', async () => {
    const chunk: CodeChunk = {
      file: 'test.js',
      content: 'const query = `SELECT * FROM users WHERE id = ${userId}`;',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('SQL Injection Vulnerability');
    expect(findings[0].severity).toBe('critical');
    expect(findings[0].category).toBe('security');
  });

  test('detects hardcoded secrets', async () => {
    const chunk: CodeChunk = {
      file: 'config.js',
      content: 'const apiKey = "sk-1234567890abcdef";',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('Hardcoded Secret');
    expect(findings[0].severity).toBe('critical');
  });

  test('detects weak password hashing', async () => {
    const chunk: CodeChunk = {
      file: 'auth.js',
      content: 'const hashedPassword = md5(password);',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('Weak Password Hashing');
    expect(findings[0].severity).toBe('high');
  });

  test('detects sensitive data logging', async () => {
    const chunk: CodeChunk = {
      file: 'auth.js',
      content: 'console.log("User password:", password);',
      startLine: 1,
      endLine: 1,
      tokens: 10,
      context: '',
      type: 'block'
    };
    
    const findings = await agent.analyze(chunk);
    
    expect(findings).toHaveLength(1);
    expect(findings[0].title).toBe('Sensitive Data Exposure');
    expect(findings[0].severity).toBe('high');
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
