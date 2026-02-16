const fs = require('fs');
const path = require('path');

try {
  const filePath = path.join(__dirname, 'test_fs.txt');
  fs.writeFileSync(filePath, 'Hello World');
  console.log('File written to:', filePath);
} catch (err) {
  console.error('Error writing file:', err);
}
