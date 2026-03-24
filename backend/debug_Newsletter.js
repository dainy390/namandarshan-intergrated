const fs = require('fs');
const path = require('path');

const fileToFind = path.resolve(__dirname, 'api/models/Newsletter.js');
console.log('Searching for:', fileToFind);

if (fs.existsSync(fileToFind)) {
    console.log('✓ File Exists');
    try {
        const mod = require(fileToFind);
        console.log('✓ Module loaded successfully');
    } catch (err) {
        console.error('✗ Module load failed:', err);
    }
} else {
    console.error('✗ File DOES NOT exist');
}
