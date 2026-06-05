const fs = require('fs');
const lines = fs.readFileSync('src/App.tsx', 'utf8').split('\n');
const start = 306; // array index for line 307
const end = 666; // array index for line 666
lines.splice(start, end - start);
fs.writeFileSync('src/App.tsx', lines.join('\n'));
