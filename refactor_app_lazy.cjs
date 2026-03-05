const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(appPath, 'utf8');

// List of exceptions not to lazy load (context providers, core UI)
const exceptions = [
    'Toaster', 'Sonner', 'TooltipProvider', 'QueryClient', 'QueryClientProvider',
    'BrowserRouter', 'Routes', 'Route', 'Navigate', 'HelmetProvider',
    'ScrollToTop', 'FloatingActionButtons', 'AuthProvider', 'SocketProvider',
    'ProtectedRoute', 'ThemeProvider', 'BackButtonListener'
];

// Regex to find page imports
// e.g. import Index from "./pages/Index";
// or import { CRMLogin, ... } from "./pages/CRM";

let newContent = content;

// Replace standard default imports
// Pattern: import Name from "./pages/some_path";
newContent = newContent.replace(/import\s+([A-Z][a-zA-Z0-9]+)\s+from\s+['"]([^'"]+)['"];?/g, (match, name, modulePath) => {
    if (modulePath.startsWith('./pages') || modulePath.startsWith('@/pages')) {
        if (exceptions.includes(name)) return match;
        return `const ${name} = React.lazy(() => import('${modulePath}'));`;
    }
    return match;
});

// Replace CRM named imports
// import { CRMLogin, CRMDashboard, ... } from "./pages/CRM";
newContent = newContent.replace(/import\s*\{\s*([^}]+)\s*\}\s*from\s*['"](\.\/pages\/[^'"]+)['"];?/g, (match, namesString, modulePath) => {
    const names = namesString.split(',').map(n => n.trim()).filter(Boolean);
    const replacements = names.map(name => {
        return `const ${name} = React.lazy(() => import('${modulePath}').then(module => ({ default: module.${name} })));`;
    });
    return replacements.join('\n');
});

// Ensure React is imported
if (!newContent.includes('import React')) {
    newContent = `import React, { Suspense } from 'react';\n` + newContent;
}

// Ensure Suspense is wrapped around <Routes>
if (!newContent.includes('<Suspense')) {
    newContent = newContent.replace(/<Routes>/, '<Suspense fallback={<div className="flex h-screen w-screen items-center justify-center">Loading...</div>}>\n                  <Routes>');
    newContent = newContent.replace(/<\/Routes\s*>/, '</Routes>\n                  </Suspense>');
}

fs.writeFileSync(appPath, newContent, 'utf8');
console.log('App.tsx refactored for code splitting');
