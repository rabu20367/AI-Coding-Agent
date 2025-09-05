// Demo script to showcase the AI Code Review Agent
const { SecurityAgent } = require('./dist/agents/SecurityAgent');
const { PerformanceAgent } = require('./dist/agents/PerformanceAgent');
const { QualityAgent } = require('./dist/agents/QualityAgent');
const { SemanticChunker } = require('./dist/utils/SemanticChunker');
const { ProgressiveAnalyzer } = require('./dist/analysis/ProgressiveAnalyzer');

console.log('🤖 AI Code Review Agent Demo\n');

// Sample code with various issues
const sampleCode = `
// Security issues
const query = \`SELECT * FROM users WHERE id = \${userId}\`;
const apiKey = "sk-1234567890abcdef";
const hashedPassword = md5(password);

// Performance issues
for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    process(i, j);
  }
}
items.forEach(item => { process(item); });

// Quality issues
const temp = processData(input);
const timeout = 5000;
`;

async function runDemo() {
  try {
    // 1. Demonstrate semantic chunking
    console.log('📄 Step 1: Semantic Chunking');
    const chunker = new SemanticChunker();
    const chunks = chunker.chunkCode(sampleCode, 'demo.js');
    console.log(`   Created ${chunks.length} code chunks\n`);

    // 2. Demonstrate individual agents
    console.log('🔍 Step 2: Individual Agent Analysis');
    
    const securityAgent = new SecurityAgent();
    const performanceAgent = new PerformanceAgent();
    const qualityAgent = new QualityAgent();

    for (const chunk of chunks) {
      console.log(`   Analyzing chunk: ${chunk.type} (${chunk.tokens} tokens)`);
      
      const securityFindings = await securityAgent.analyze(chunk);
      const performanceFindings = await performanceAgent.analyze(chunk);
      const qualityFindings = await qualityAgent.analyze(chunk);

      const totalFindings = securityFindings.length + performanceFindings.length + qualityFindings.length;
      console.log(`   Found ${totalFindings} issues (${securityFindings.length} security, ${performanceFindings.length} performance, ${qualityFindings.length} quality)`);
    }

    // 3. Demonstrate progressive analysis
    console.log('\n🚀 Step 3: Progressive Analysis');
    const analyzer = new ProgressiveAnalyzer();
    const result = await analyzer.analyze(chunks);

    console.log(`   Overall Score: ${result.score}/100`);
    console.log(`   Total Findings: ${result.findings.length}`);
    console.log(`   Execution Time: ${result.executionTime}ms`);
    console.log(`   Agents Used: ${result.agentsUsed.join(', ')}`);

    // 4. Show top findings
    console.log('\n🔍 Step 4: Top Findings');
    result.findings.slice(0, 5).forEach((finding, index) => {
      console.log(`   ${index + 1}. ${finding.title} (${finding.severity})`);
      console.log(`      File: ${finding.file}, Line: ${finding.line}`);
      console.log(`      Description: ${finding.description}`);
      console.log(`      Suggestion: ${finding.suggestion}\n`);
    });

    console.log('✅ Demo completed successfully!');
    console.log('\nTo analyze a real GitHub PR, run:');
    console.log('npm start <pr-number>');

  } catch (error) {
    console.error('❌ Demo failed:', error);
  }
}

runDemo();
