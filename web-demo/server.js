const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

// Import our AI Code Review Agent
const { SecurityAgent } = require('../dist/agents/SecurityAgent');
const { PerformanceAgent } = require('../dist/agents/PerformanceAgent');
const { QualityAgent } = require('../dist/agents/QualityAgent');
const { SemanticChunker } = require('../dist/utils/SemanticChunker');
const { ProgressiveAnalyzer } = require('../dist/analysis/ProgressiveAnalyzer');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize agents
const chunker = new SemanticChunker();
const analyzer = new ProgressiveAnalyzer();

// API endpoint to analyze code
app.post('/api/analyze', async (req, res) => {
  try {
    const { code, filename = 'input.js' } = req.body;
    
    if (!code) {
      return res.status(400).json({ error: 'Code is required' });
    }

    console.log(`🔍 Analyzing code: ${filename}`);
    
    // Step 1: Chunk the code
    const chunks = chunker.chunkCode(code, filename);
    console.log(`📄 Created ${chunks.length} chunks`);
    
    // Step 2: Analyze with progressive analyzer
    const result = await analyzer.analyze(chunks);
    console.log(`✅ Analysis complete: ${result.findings.length} findings`);
    
    // Return results
    res.json({
      success: true,
      result: {
        ...result,
        chunks: chunks.map(chunk => ({
          type: chunk.type,
          startLine: chunk.startLine,
          endLine: chunk.endLine,
          tokens: chunk.tokens,
          content: chunk.content.substring(0, 200) + (chunk.content.length > 200 ? '...' : '')
        }))
      }
    });
    
  } catch (error) {
    console.error('❌ Analysis error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Analysis failed: ' + error.message 
    });
  }
});

// API endpoint to get sample code
app.get('/api/samples', (req, res) => {
  const samples = [
    {
      name: 'Security Issues',
      filename: 'security.js',
      code: `// Security vulnerabilities
const query = \`SELECT * FROM users WHERE id = \${userId}\`;
const apiKey = "sk-1234567890abcdef";
const hashedPassword = md5(password);
console.log("User password:", password);`
    },
    {
      name: 'Performance Issues',
      filename: 'performance.js',
      code: `// Performance problems
for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    process(i, j);
  }
}
items.forEach(item => { process(item); });
element.addEventListener("click", handler);`
    },
    {
      name: 'Quality Issues',
      filename: 'quality.js',
      code: `// Code quality problems
const temp = processData(input);
const timeout = 5000;
if (a && b) { if (c || d) { for (let i = 0; i < n; i++) { if (x) { process(i); } } } }`
    },
    {
      name: 'Clean Code',
      filename: 'clean.js',
      code: `// Well-written code
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.value, 0);
}

class UserService {
  constructor(apiClient) {
    this.apiClient = apiClient;
  }
  
  async getUser(id) {
    return await this.apiClient.get(\`/users/\${id}\`);
  }
}`
    },
    {
      name: 'Python Code',
      filename: 'algorithm.py',
      code: `# Python performance issues
def process_data(items):
    for i in range(len(items)):
        for j in range(len(items)):
            if items[i] == items[j]:
                process(items[i])

class DataProcessor:
    def __init__(self):
        self.data = []
    
    def process(self):
        return self.data`
    }
  ];
  
  res.json({ samples });
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 AI Code Review Web Demo running at http://localhost:${PORT}`);
  console.log(`📱 Open your browser and navigate to the URL above`);
});
