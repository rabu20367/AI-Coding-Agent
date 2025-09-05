#!/bin/bash
echo "🤖 Starting AI Code Review Agent Web Demo..."
echo ""
echo "📋 Make sure you have:"
echo "   1. Built the main project: npm run build"
echo "   2. Installed web dependencies: cd web-demo && npm install"
echo ""
echo "🚀 Starting web server..."
echo "📱 Open your browser and go to: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

cd web-demo
node server.js
