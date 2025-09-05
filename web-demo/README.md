# 🌐 AI Code Review Agent - Web Demo

An interactive web interface to demonstrate the AI Code Review Agent in real-time through your browser.

## 🚀 Quick Start

### Option 1: Use the startup script
```bash
# Windows
start-web-demo.bat

# Linux/Mac
chmod +x start-web-demo.sh
./start-web-demo.sh
```

### Option 2: Manual setup
```bash
# 1. Build the main project
npm run build

# 2. Install web dependencies
cd web-demo
npm install

# 3. Start the web server
npm start
```

### Option 3: Development mode
```bash
cd web-demo
npm run dev
```

## 🌐 Access the Demo

Once the server is running, open your browser and navigate to:
**http://localhost:3000**

## 🎯 Features

### 📝 Interactive Code Editor
- **Real-time analysis**: Paste code and get instant results
- **Multiple languages**: Supports JavaScript, TypeScript, Python, Java, Go, Rust
- **Syntax highlighting**: Clean, readable code display
- **File naming**: Specify filename for better analysis context

### 📊 Comprehensive Results
- **Quality Score**: Overall code quality rating (0-100)
- **Detailed Findings**: Security, performance, and quality issues
- **Severity Levels**: Critical, High, Medium, Low with color coding
- **Actionable Suggestions**: Specific recommendations for each issue
- **Code Chunks**: See how your code was analyzed

### 🧪 Sample Code Library
- **Security Issues**: SQL injection, hardcoded secrets, weak hashing
- **Performance Issues**: Nested loops, memory leaks, inefficient methods
- **Quality Issues**: Code smells, naming problems, complexity
- **Clean Code**: Examples of well-written code
- **Multi-language**: JavaScript, Python, and more

## 🎮 How to Use

1. **Load Sample Code**: Click "Load Sample" to try pre-written examples
2. **Paste Your Code**: Copy and paste any code you want to analyze
3. **Set Filename**: Specify the file type for better analysis
4. **Click Analyze**: Get instant AI-powered code review results
5. **Review Findings**: See detailed issues with suggestions
6. **Try Different Code**: Experiment with various code samples

## 🔍 What You'll See

### Analysis Results Include:
- **Overall Quality Score** (0-100)
- **Total Findings Count**
- **Issues by Severity** (Critical, High, Medium, Low)
- **Analysis Time** (milliseconds)
- **Code Chunks** (how your code was processed)
- **Detailed Findings** with:
  - Issue title and description
  - Severity level and category
  - Specific line numbers
  - Actionable suggestions
  - Confidence scores

### Sample Findings:
- 🚨 **SQL Injection Vulnerability** (Critical)
- ⚠️ **Hardcoded Secret** (Critical)
- 🔧 **Inefficient Array Method** (Medium)
- 📝 **Poor Variable Naming** (Low)
- 🏗️ **High Cyclomatic Complexity** (Medium)

## 🛠️ Technical Details

### Backend
- **Express.js** web server
- **RESTful API** for code analysis
- **Real-time processing** with the AI Code Review Agent
- **CORS enabled** for cross-origin requests

### Frontend
- **Responsive design** works on desktop and mobile
- **Real-time updates** without page refresh
- **Interactive UI** with loading states
- **Color-coded results** for easy understanding

### AI Analysis
- **Progressive Analysis Engine** (pattern matching → contextual → deep)
- **Semantic Code Chunking** (logical boundary detection)
- **Specialized AI Agents** (Security, Performance, Quality)
- **Intelligent Prioritization** (ML-driven suggestion ranking)

## 🎯 Perfect for Demonstrations

This web interface is ideal for:
- **Live demos** to clients or stakeholders
- **Interactive presentations** at conferences
- **Testing the system** with real code samples
- **Educational purposes** to show AI code analysis
- **Proof of concept** demonstrations

## 🔧 Troubleshooting

### Server won't start?
1. Make sure you're in the `web-demo` directory
2. Run `npm install` to install dependencies
3. Ensure the main project is built (`npm run build` in parent directory)

### Analysis not working?
1. Check that the main project is built
2. Verify all dependencies are installed
3. Check the browser console for errors

### Port 3000 in use?
The server will show an error if port 3000 is already in use. You can modify the port in `server.js` if needed.

## 🚀 Next Steps

After trying the web demo:
1. **Set up environment variables** for real GitHub integration
2. **Run on actual pull requests**: `npm start <pr-number>`
3. **Customize the analysis** by modifying the agents
4. **Deploy to production** for team use

---

**Enjoy exploring the AI Code Review Agent! 🤖✨**
