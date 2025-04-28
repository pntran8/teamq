import React, { useState } from "react";
import HomePageHeader from "../components/contact_us_heading.tsx";

const stack = [
    {
        name: "PostgreSQL",
        description: "Relational Database for reliable data storage",
        link: "https://www.postgresql.org/"
    },
    {
        name: "Express",
        description: "Minimal and flexible Node.js web application framework",
        link: "https://expressjs.com/"
    },
    {
        name: "React",
        description: "Library for building dynamic UIs",
        link: "https://react.dev/"
    },
    {
        name: "Node.js",
        description: "Runtime Program for server-side part of program",
        link:"https://nodejs.org/en"
    }
];

const tools = [
    { name: "Vite", description: "Fast frontend tooling and development server.", link: "https://vitejs.dev/" },
    { name: "Tailwind CSS", description: "Utility-first CSS framework for styling.", link: "https://tailwindcss.com/" },
    { name: "Material Tailwind", description: "React components built with TailwindCSS.", link: "https://www.material-tailwind.com/" },
    { name: "Auth0", description: "Authentication and authorization platform.", link: "https://auth0.com/" },
    { name: "Docker", description: "Platform to develop, ship, and run applications in containers.", link: "https://www.docker.com/" },
    { name: "AWS ECS & ECR", description: "Amazon cloud services for compute and database hosting.", link: "https://aws.amazon.com/" },
    { name: "React Router", description: "Routing library for React.", link: "https://reactrouter.com/" },
    { name: "ShadCN UI", description: "Beautifully styled React components.", link: "https://ui.shadcn.dev/" },
    { name: "Lucide Icons", description: "Open source icon library.", link: "https://lucide.dev/" },
    { name: "Axios", description: "Promise-based HTTP client for the browser and node.js.", link: "https://axios-http.com/" },
];


const CreditPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-[#d2ddd7]">
            <HomePageHeader />

            <div className="flex flex-col items-center px-6 py-10">
                <h1 className="text-4xl font-bold text-center mb-8">Credit Page</h1>

                {/*Pern Stack Section*/}
                <section className="mb-12 w-full max-w-5xl">
                    <h2 className="text-2xl font-bold mb-6">PERN Stack</h2>
                    <div className="grid gap-6 md:grid-cols-2">
                        {stack.map((item) => (
                            <div key={item.name} className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition duration-300">
                                <h3 className="text-xl font-semibold mb-2">
                                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                        {item.name}
                                    </a>
                                </h3>
                                <p className="text-sm text-gray-600">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/*Tool Section*/}
                <section className="w-full max-w-5xl">
                    <h2 className="text-2xl font-bold mb-6">Additional Tools, Libraries, and Frameworks</h2>
                    <div className="grid gap-6 md:grid-cols-2">
                        {tools.map((tool) => (
                            <div
                                key={tool.name}
                                className="p-6 bg-white rounded-2xl shadow-md hover:shadow-lg transition duration-300"
                            >
                                <h3 className="text-xl font-semibold mb-2">
                                    <a href={tool.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                        {tool.name}
                                    </a>
                                </h3>
                                <p className="text-sm text-gray-600">{tool.description}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default CreditPage;
