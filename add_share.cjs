const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\roya6\\OneDrive\\Desktop\\Naman-newfront\\namandarshan\\src\\pages\\Blogs';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    // Skip if already imported
    if (content.includes('ShareGuide')) {
        continue;
    }

    // Add import statement at the top of the file
    // Find the last import statement or the beginning of the file
    let importLines = [];
    let otherLines = [];
    const lines = content.split('\n');
    let inImports = true;
    for (let i = 0; i < lines.length; i++) {
        if (inImports && (lines[i].trim().startsWith('import') || lines[i].trim() === '')) {
            importLines.push(lines[i]);
        } else {
            inImports = false;
            otherLines.push(lines[i]);
        }
    }

    // Add our import to the end of importLines
    importLines.push('import { ShareGuide } from "@/components/common/ShareGuide";');

    content = [...importLines, ...otherLines].join('\n');

    // Replace before CommentSection
    if (content.includes('<CommentSection />')) {
        content = content.replace('<CommentSection />', '<div className="mb-12"><ShareGuide /></div>\n                            <CommentSection />');
    } else {
        console.log(`No CommentSection in ${file}`);
    }

    fs.writeFileSync(filePath, content, 'utf8');
}
console.log('Done replacing before CommentSection');
