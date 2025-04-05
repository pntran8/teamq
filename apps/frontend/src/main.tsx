import React from 'react';
import ReactDOM from 'react-dom/client';
import './mystyles.css'; // Custom styles
import './styles.css';   // Global styles
import App from './App'; // Fixed typo: `Apps` → `App`

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
