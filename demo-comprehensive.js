// Comprehensive Demo of AI Code Review Agent
const { SecurityAgent } = require('./dist/agents/SecurityAgent');
const { PerformanceAgent } = require('./dist/agents/PerformanceAgent');
const { QualityAgent } = require('./dist/agents/QualityAgent');
const { SemanticChunker } = require('./dist/utils/SemanticChunker');
const { ProgressiveAnalyzer } = require('./dist/analysis/ProgressiveAnalyzer');
const { SuggestionPrioritizer } = require('./dist/utils/SuggestionPrioritizer');

console.log('🤖 AI Code Review Agent - Comprehensive Demo\n');
console.log('=' .repeat(60));

// Sample code with various types of issues
const sampleCode = `
// Security vulnerabilities
const query = \`SELECT * FROM users WHERE id = \${userId}\`;
const apiKey = "sk-1234567890abcdef";
const hashedPassword = md5(password);
console.log("User password:", password);

// Performance issues
for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    process(i, j);
  }
}
items.forEach(item => { process(item); });
element.addEventListener("click", handler);

// Quality issues
const temp = processData(input);
const timeout = 5000;
if (a && b) { if (c || d) { for (let i = 0; i < n; i++) { if (x) { process(i); } } } }

// Clean code (should not trigger issues)
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.value, 0);
}
`;

async function runComprehensiveDemo() {
  try {
    console.log('📄 STEP 1: SEMANTIC CODE CHUNKING');
    console.log('-'.repeat(40));
    
    const chunker = new SemanticChunker();
    const chunks = chunker.chunkCode(sampleCode, 'demo.js');
    
    console.log(`✅ Created ${chunks.length} code chunks:`);
    chunks.forEach((chunk, index) => {
      console.log(`   ${index + 1}. ${chunk.type} (lines ${chunk.startLine}-${chunk.endLine}, ${chunk.tokens} tokens)`);
    });
    
    console.log('\n🔍 STEP 2: INDIVIDUAL AGENT ANALYSIS');
    console.log('-'.repeat(40));
    
    const securityAgent = new SecurityAgent();
    const performanceAgent = new PerformanceAgent();
    const qualityAgent = new QualityAgent();
    
    let totalFindings = 0;
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      console.log(`\n📝 Analyzing Chunk ${i + 1} (${chunk.type}):`);
      console.log(`   Content: "${chunk.content.substring(0, 50)}..."`);
      
      const securityFindings = await securityAgent.analyze(chunk);
      const performanceFindings = await performanceAgent.analyze(chunk);
      const qualityFindings = await qualityAgent.analyze(chunk);
      
      const chunkTotal = securityFindings.length + performanceFindings.length + qualityFindings.length;
      totalFindings += chunkTotal;
      
      console.log(`   🔒 Security: ${securityFindings.length} issues`);
      console.log(`   ⚡ Performance: ${performanceFindings.length} issues`);
      console.log(`   ✨ Quality: ${qualityFindings.length} issues`);
      console.log(`   📊 Total: ${chunkTotal} issues`);
      
      // Show top finding from each category
      if (securityFindings.length > 0) {
        console.log(`   🚨 Top Security: ${securityFindings[0].title} (${securityFindings[0].severity})`);
      }
      if (performanceFindings.length > 0) {
        console.log(`   ⚡ Top Performance: ${performanceFindings[0].title} (${performanceFindings[0].severity})`);
      }
      if (qualityFindings.length > 0) {
        console.log(`   ✨ Top Quality: ${qualityFindings[0].title} (${qualityFindings[0].severity})`);
      }
    }
    
    console.log('\n🚀 STEP 3: PROGRESSIVE ANALYSIS ENGINE');
    console.log('-'.repeat(40));
    
    const analyzer = new ProgressiveAnalyzer();
    const result = await analyzer.analyze(chunks);
    
    console.log(`✅ Progressive Analysis Complete:`);
    console.log(`   📊 Overall Score: ${result.score}/100`);
    console.log(`   🔍 Total Findings: ${result.findings.length}`);
    console.log(`   ⏱️  Execution Time: ${result.executionTime}ms`);
    console.log(`   🤖 Agents Used: ${result.agentsUsed.join(', ')}`);
    console.log(`   📝 Summary: ${result.summary}`);
    
    console.log('\n🎯 STEP 4: INTELLIGENT PRIORITIZATION');
    console.log('-'.repeat(40));
    
    const prioritizer = new SuggestionPrioritizer();
    const prioritizedFindings = prioritizer.prioritize(result.findings);
    
    console.log(`✅ Prioritized ${prioritizedFindings.length} findings by importance:`);
    
    // Group findings by severity
    const bySeverity = {
      critical: prioritizedFindings.filter(f => f.severity === 'critical'),
      high: prioritizedFindings.filter(f => f.severity === 'high'),
      medium: prioritizedFindings.filter(f => f.severity === 'medium'),
      low: prioritizedFindings.filter(f => f.severity === 'low')
    };
    
    Object.entries(bySeverity).forEach(([severity, findings]) => {
      if (findings.length > 0) {
        console.log(`   ${severity.toUpperCase()}: ${findings.length} issues`);
        findings.slice(0, 2).forEach((finding, index) => {
          console.log(`     ${index + 1}. ${finding.title} (priority: ${finding.priority})`);
        });
      }
    });
    
    console.log('\n🔍 STEP 5: DETAILED FINDINGS ANALYSIS');
    console.log('-'.repeat(40));
    
    console.log('Top 5 Most Critical Issues:');
    prioritizedFindings.slice(0, 5).forEach((finding, index) => {
      console.log(`\n${index + 1}. ${finding.title} (${finding.severity})`);
      console.log(`   📁 File: ${finding.file}`);
      console.log(`   📍 Line: ${finding.line}`);
      console.log(`   🎯 Category: ${finding.category}`);
      console.log(`   📊 Priority: ${finding.priority}`);
      console.log(`   🔍 Description: ${finding.description}`);
      console.log(`   💡 Suggestion: ${finding.suggestion}`);
      console.log(`   🎯 Confidence: ${(finding.confidence * 100).toFixed(1)}%`);
    });
    
    console.log('\n📈 STEP 6: PERFORMANCE METRICS');
    console.log('-'.repeat(40));
    
    const metrics = {
      'Total Chunks Processed': chunks.length,
      'Total Findings Generated': result.findings.length,
      'Analysis Execution Time': `${result.executionTime}ms`,
      'Average Time per Chunk': `${(result.executionTime / chunks.length).toFixed(2)}ms`,
      'Findings per Chunk': (result.findings.length / chunks.length).toFixed(2),
      'Critical Issues': bySeverity.critical.length,
      'High Priority Issues': bySeverity.high.length,
      'Medium Priority Issues': bySeverity.medium.length,
      'Low Priority Issues': bySeverity.low.length,
      'Code Quality Score': `${result.score}/100`,
      'Agents Utilized': result.agentsUsed.length
    };
    
    Object.entries(metrics).forEach(([metric, value]) => {
      console.log(`   ${metric}: ${value}`);
    });
    
    console.log('\n🎉 DEMO COMPLETED SUCCESSFULLY!');
    console.log('=' .repeat(60));
    console.log('\n🚀 The AI Code Review Agent is fully operational and ready for production use!');
    console.log('\n📋 Next Steps:');
    console.log('   1. Set up environment variables (.env file)');
    console.log('   2. Run on real GitHub PRs: npm start <pr-number>');
    console.log('   3. Run tests: npm test');
    console.log('   4. Check code quality: npm run lint');
    
  } catch (error) {
    console.error('❌ Demo failed:', error);
    process.exit(1);
  }
}

runComprehensiveDemo();
