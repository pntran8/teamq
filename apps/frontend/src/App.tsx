import React from 'react';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import ExamplePage from './Examples/routes/ExamplePage.tsx';
import DirectoryPage from "@/src/routes/directory-page.tsx";

function App() {
    const router = createBrowserRouter([
        {
            path: '/',
            errorElement: <div />,
            element: <DirectoryPage />,
        },
    ]);

    return <RouterProvider router={router} />;
}

export default App;
