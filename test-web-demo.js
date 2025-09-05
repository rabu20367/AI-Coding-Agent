// Quick test to verify the web demo is working
const http = require('http');

console.log('🧪 Testing AI Code Review Web Demo...\n');

// Test the web server
const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/samples',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log(`✅ Web server is running (Status: ${res.statusCode})`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    try {
      const samples = JSON.parse(data);
      console.log(`✅ API is working - Found ${samples.samples.length} sample codes`);
      console.log('✅ Ready for demo recording!');
      console.log('\n🌐 Open your browser and go to: http://localhost:3000');
      console.log('🎬 Start your screen recording and follow the script in RECORDING_SCRIPT.md');
    } catch (error) {
      console.log('❌ API response error:', error.message);
    }
  });
});

req.on('error', (error) => {
  console.log('❌ Web server is not running');
  console.log('💡 Start the server with: node server.js');
});

req.end();
