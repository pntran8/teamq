import React from 'react';
import ReactDOM from 'react-dom/client';
import './mystyles.css'; // Import from the same directory as main.tsx
import './styles.css';
import LoginForm from './components/LoginForm';
import Apps from './App.tsx'

// Entry point where root component is rendered into the DOM
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
        <LoginForm />
    </React.StrictMode>
);