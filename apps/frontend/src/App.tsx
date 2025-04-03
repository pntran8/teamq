import React from 'react';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import Homepage from './routes/Homepage.tsx';
import DirectoryPage from "./routes/directory-page.tsx";

function App() {
    const router = createBrowserRouter([
        {
            path: '/',
            errorElement: <div />,
            element: <Homepage />
        },
        {path:'/directorylist', element: <DirectoryPage />},
    ]);

    return <RouterProvider router={router} />;
}

export default App;
