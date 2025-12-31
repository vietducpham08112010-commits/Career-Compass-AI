import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';

// Polyfill process.env if missing
if (typeof window !== 'undefined') {
  (window as any).process = (window as any).process || {};
  (window as any).process.env = (window as any).process.env || {};
}

const container = document.getElementById('root');

if (container) {
  try {
    const root = createRoot(container);
    root.render(<App />);
  } catch (error) {
    console.error("React Render Error:", error);
    // Fallback UI handled by index.html window.onerror or manual injection
    container.innerHTML = `
      <div style="height: 100vh; display: flex; align-items: center; justify-content: center; color: white; flex-direction: column; text-align: center;">
        <h1 style="font-size: 24px; margin-bottom: 10px;">Lỗi ứng dụng</h1>
        <p style="opacity: 0.7;">Vui lòng tải lại trang.</p>
        <button onclick="location.reload()" style="margin-top: 20px; padding: 10px 20px; background: #6366f1; color: white; border: none; border-radius: 6px; cursor: pointer;">Reload</button>
      </div>
    `;
  }
} else {
  console.error("Root element not found");
}