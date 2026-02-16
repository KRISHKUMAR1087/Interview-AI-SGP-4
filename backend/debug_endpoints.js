
const http = require('http');

function makeRequest(path) {
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: path,
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
      // Note: We are not sending x-auth-token here, so we expect 401 or 403 for protected routes, 
      // but valid JSON. 200 for public routes.
    }
  };

  const req = http.request(options, (res) => {
    console.log(`GET ${path} -> Status: ${res.statusCode}`);
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      try {
        if (data.trim().startsWith('<')) {
            console.log('Response is HTML (likely error page):');
            console.log(data.substring(0, 200) + '...');
        } else {
            console.log('Response is JSON/Text:');
            console.log(data.substring(0, 200));
            JSON.parse(data); // Try parsing
            console.log('(Valid JSON)');
        }
      } catch (e) {
        console.error('JSON Parse Error:', e.message);
      }
      console.log('-----------------------------------');
    });
  });

  req.on('error', (e) => {
    console.error(`Problem with request to ${path}: ${e.message}`);
  });

  req.end();
}

console.log('Testing endpoints...');
makeRequest('/api/courses/all'); // Should be public or at least exist
makeRequest('/api/admin/users/1/details'); // Should exist (protected likely returns 401 JSON)
makeRequest('/api/non-existent-route'); // Should return 404 HTML
