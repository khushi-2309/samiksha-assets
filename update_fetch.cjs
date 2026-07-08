const fs = require('fs');

let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Replace fetch('/api/...
code = code.replace(/fetch\('\/api\//g, "apiFetch('/api/");

// Replace fetch(`/api/...
code = code.replace(/fetch\(`\/api\//g, "apiFetch(`/api/");

const apiFetchCode = `
  const apiFetch = async (url: string, options: any = {}) => {
    const token = localStorage.getItem('samiksha_token');
    const headers = { ...options.headers };
    if (token) headers['Authorization'] = \`Bearer \${token}\`;
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401 || res.status === 403) {
      localStorage.removeItem('samiksha_token');
      setRole(null);
    }
    return res;
  };
`;

code = code.replace('export default function App() {', 'export default function App() {' + apiFetchCode);

fs.writeFileSync('src/App.tsx', code);
