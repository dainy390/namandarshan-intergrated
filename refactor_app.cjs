const fs = require('fs');
const path = require('path');

const appTsxPath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(appTsxPath, 'utf8');

if (!content.includes('import React, { Suspense, lazy }')) {
    // Add it after the first couple imports
    content = "import React, { Suspense, lazy } from 'react';\n" + content;
}

const keepSync = [
    'Index', 'ScrollToTop', 'FloatingActionButtons', 'AuthProvider', 'SocketProvider',
    'ProtectedRoute', 'ThemeProvider', 'BackButtonListener', 'QueryClient', 'QueryClientProvider',
    'BrowserRouter', 'Routes', 'Route', 'Navigate', 'HelmetProvider', 'Toaster', 'Sonner', 'TooltipProvider'
];

const defaultImportRegex = /^import\s+([A-Z][a-zA-Z0-9_]*)\s+from\s+['"]([^'"]+)['"];/gm;

content = content.replace(defaultImportRegex, (match, componentName, importPath) => {
    if (keepSync.includes(componentName) || importPath.startsWith('@/') || !importPath.includes('./pages')) {
        return match; // Keep as is
    }
    return `const ${componentName} = lazy(() => import("${importPath}"));`;
});

const namedImportRegex = /import\s+\{([^}]+)\}\s+from\s+['"]\.\/pages\/CRM['"];/g;
content = content.replace(namedImportRegex, (match, importsStr) => {
    const imports = importsStr.split(',').map(s => s.trim()).filter(Boolean);
    let replacement = '';
    imports.forEach(imp => {
        replacement += `const ${imp} = lazy(() => import("./pages/CRM").then(module => ({ default: module.${imp} })));\n`;
    });
    return replacement;
});

if (!content.includes('<Suspense')) {
    content = content.replace(/<Routes>/, '<Suspense fallback={<div className="h-screen w-full flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div></div>}>\n                  <Routes>');
    content = content.replace(/<\/Routes>\s*<\/TooltipProvider>/, '</Routes>\n                </Suspense>\n              </TooltipProvider>');
}

fs.writeFileSync(appTsxPath, content);
console.log('App.tsx refactored successfully.');
