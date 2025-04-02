import React from 'react';
import ReactDOM from 'react-dom/client';
import MapApp from './MapApp.tsx';
import './styles.css';

// Entry point where root component is rendered into the DOM
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
        <MapApp />
    </React.StrictMode>
);
