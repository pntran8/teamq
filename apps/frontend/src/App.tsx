import React from 'react';
import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import HomePage from './routes/HomePage.tsx';
import DirectoryPage from "./routes/directory-page.tsx";
import LoginForm from "./components/LoginForm.tsx";


function App() {
    const router = createBrowserRouter([
        {
            path: '/',
            errorElement: <div />,
            element: <HomePage />,
        },
        {
            path: '/login',
            errorElement: <div />,
            element: <LoginForm />,
        },
        {
            path: '/directory-list',
            errorElement: <div />,
            element: <DirectoryPage />,
        },
    ]);

    return <RouterProvider router={router} />;
}

export default App;
