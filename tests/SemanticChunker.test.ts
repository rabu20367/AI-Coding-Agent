import { SemanticChunker } from '../src/utils/SemanticChunker';

describe('SemanticChunker', () => {
  const chunker = new SemanticChunker();
  
  test('chunks JavaScript function', () => {
    const content = `
function processData(input) {
  return input.map(item => item.value);
}

function validateInput(input) {
  return input && input.length > 0;
}
    `.trim();
    
    const chunks = chunker.chunkCode(content, 'test.js');
    
    expect(chunks).toHaveLength(2);
    expect(chunks[0].type).toBe('function');
    expect(chunks[0].content).toContain('processData');
    expect(chunks[1].type).toBe('function');
    expect(chunks[1].content).toContain('validateInput');
  });

  test('chunks TypeScript interface', () => {
    const content = `
interface User {
  id: number;
  name: string;
}

class UserService {
  getUser(id: number): User {
    return { id, name: 'John' };
  }
}
    `.trim();
    
    const chunks = chunker.chunkCode(content, 'test.ts');
    
    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks.some(chunk => chunk.type === 'class')).toBe(true);
  });

  test('chunks Python function', () => {
    const content = `
def process_data(input_data):
    return [item.value for item in input_data]

class DataProcessor:
    def __init__(self):
        self.data = []
    
    def process(self):
        return self.data
    `.trim();
    
    const chunks = chunker.chunkCode(content, 'test.py');
    
    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks.some(chunk => chunk.type === 'function')).toBe(true);
    expect(chunks.some(chunk => chunk.type === 'class')).toBe(true);
  });

  test('estimates tokens correctly', () => {
    const content = 'const result = processData(input);';
    const chunks = chunker.chunkCode(content, 'test.js');
    
    expect(chunks[0].tokens).toBeGreaterThan(0);
    expect(chunks[0].tokens).toBeLessThan(content.length);
  });

  test('detects chunk types correctly', () => {
    const functionChunk = chunker.chunkCode('function test() {}', 'test.js')[0];
    const classChunk = chunker.chunkCode('class Test {}', 'test.js')[0];
    const moduleChunk = chunker.chunkCode('export const test = 1;', 'test.js')[0];
    
    expect(functionChunk.type).toBe('function');
    expect(classChunk.type).toBe('class');
    expect(moduleChunk.type).toBe('module');
  });
});
