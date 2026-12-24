import { jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import ReaderPage from './ReaderPage';
import './index.css';
const readerPath = window.location.pathname.match(/^\/([^/]+)\/?$/);
const reservedPaths = new Set(['api', 'assets', 'admin', 'virtualreadingworld', 'favicon.ico', 'robots.txt']);
let readerName = null;
if (readerPath) {
    try {
        const decodedName = decodeURIComponent(readerPath[1]).trim();
        if (decodedName && !decodedName.includes('/') && !reservedPaths.has(decodedName.toLowerCase())) {
            readerName = decodedName;
        }
    }
    catch {
        readerName = null;
    }
}
ReactDOM.createRoot(document.getElementById('root')).render(_jsx(React.StrictMode, { children: readerName ? _jsx(ReaderPage, { username: readerName }) : _jsx(App, {}) }));
//# sourceMappingURL=main.js.map