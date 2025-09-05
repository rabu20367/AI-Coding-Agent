#!/usr/bin/env ts-node

import * as fs from 'fs';
import * as path from 'path';

console.log('🚀 Setting up AI Code Review Agent...\n');

// Check if .env exists
const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file from template...');
  const envExample = fs.readFileSync(path.join(process.cwd(), 'env.example'), 'utf8');
  fs.writeFileSync(envPath, envExample);
  console.log('✅ .env file created. Please edit it with your configuration.');
} else {
  console.log('✅ .env file already exists.');
}

// Check if node_modules exists
const nodeModulesPath = path.join(process.cwd(), 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  console.log('Please run: npm install');
} else {
  console.log('✅ Dependencies are installed.');
}

// Check if dist exists
const distPath = path.join(process.cwd(), 'dist');
if (!fs.existsSync(distPath)) {
  console.log('🔨 Building project...');
  console.log('Please run: npm run build');
} else {
  console.log('✅ Project is built.');
}

console.log('\n🎉 Setup complete!');
console.log('\nNext steps:');
console.log('1. Edit .env with your GitHub token and repository details');
console.log('2. Run: npm install');
console.log('3. Run: npm run build');
console.log('4. Run: npm start <pr-number>');
console.log('\nFor more information, see README.md');
