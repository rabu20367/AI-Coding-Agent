import dotenv from 'dotenv';
import { GitHubService } from './services/GitHubService';

// Load environment variables
dotenv.config();

async function main() {
  const prNumber = parseInt(process.argv[2]);

  if (!prNumber || isNaN(prNumber)) {
    console.error('❌ Usage: npm start <pr-number>');
    console.error('   Example: npm start 123');
    process.exit(1);
  }

  // Validate required environment variables
  const requiredEnvVars = ['GITHUB_TOKEN', 'GITHUB_OWNER', 'GITHUB_REPO'];
  const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:');
    missingVars.forEach((varName) => console.error(`   - ${varName}`));
    console.error('\nPlease copy env.example to .env and fill in the values.');
    process.exit(1);
  }

  try {
    console.log(`🚀 Starting AI Code Review for PR #${prNumber}...`);
    console.log(`📂 Repository: ${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}`);

    const githubService = new GitHubService(process.env.GITHUB_TOKEN!);
    const result = await githubService.processPullRequest(prNumber);

    console.log('\n✅ Analysis complete!');
    console.log(`   📊 Score: ${result.score}/100`);
    console.log(`   🔍 Findings: ${result.findings.length}`);
    console.log(`   ⏱️  Time: ${result.executionTime}ms`);
    console.log(`   🤖 Agents: ${result.agentsUsed.join(', ')}`);

    if (result.findings.length > 0) {
      console.log('\n🔍 Top Issues:');
      result.findings.slice(0, 3).forEach((finding) => {
        console.log(
          `   - ${finding.title} (${finding.severity}) - Line ${finding.line} in ${finding.file}`
        );
      });
    }
  } catch (error) {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  process.exit(1);
});

main();
