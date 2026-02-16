
const http = require('http');

console.log('Checking connectivity to localhost:5000...');

const req = http.request({
  host: 'localhost',
  port: 5000,
  path: '/api/courses/all',
  method: 'GET',
  timeout: 5000 // 5s timeout
}, (res) => {
  console.log('Connected!');
  console.log(`STATUS: ${res.statusCode}`);
  console.log(`HEADERS: ${JSON.stringify(res.headers)}`);
  
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('BODY START:');
    console.log(data.substring(0, 500));
    console.log('BODY END');
    process.exit(0);
  });
});

req.on('error', (e) => {
  console.error(`CONNECTION ERROR: ${e.message}`);
  process.exit(1);
});

req.on('timeout', () => {
  console.error('TIMEOUT: Request took too long.');
  req.destroy();
  process.exit(1);
});

req.end();
console.log('Request sent, waiting for response...');
