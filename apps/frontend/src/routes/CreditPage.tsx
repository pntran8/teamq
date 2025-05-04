import HomePageHeader from "../components/contact_us_heading.tsx";
import HomePageFooter from '../components/home-page-footer';
import {useRef} from "react";
import HandMotion from "../components/HandMotion.tsx"

const stack = [
    { name: "PostgreSQL", image: "postgresql.png", description: "Relational Database for reliable data storage", link: "https://www.postgresql.org/" },
    { name: "Express", image: "express.png", description: "Minimal and flexible Node.js web application framework", link: "https://expressjs.com/" },
    { name: "React", image: "react.png", description: "Library for building dynamic UIs", link: "https://react.dev/" },
    { name: "Node.js", image: "nodejs.png", description: "Runtime Program for server-side part of program", link: "https://nodejs.org/en" },
];

const tools = [
    { name: "Vite", image: "Vitejs-logo.svg", description: "Fast frontend tooling and development server.", link: "https://vitejs.dev/" },
    { name: "Tailwind CSS", image: "tailwindcss.png", description: "Utility-first CSS framework for styling.", link: "https://tailwindcss.com/" },
    { name: "Material Tailwind", image: "materialtailwind.png", description: "React components built with TailwindCSS.", link: "https://www.material-tailwind.com/" },
    { name: "Auth0", image: "auth0.png", description: "Authentication and authorization platform.", link: "https://auth0.com/" },
    { name: "Docker", image: "docker.png", description: "Platform to develop, ship, and run applications in containers.", link: "https://www.docker.com/" },
    { name: "AWS ECS & ECR", image: "aws.png", description: "Amazon cloud services for compute and database hosting.", link: "https://aws.amazon.com/" },
    { name: "React Router", image: "reactrouter.png", description: "Routing library for React.", link: "https://reactrouter.com/" },
    { name: "ShadCN UI", image: "shadcn.png", description: "Beautifully styled React components.", link: "https://ui.shadcn.com/" },
    { name: "Lucide Icons", image: "lucide.png", description: "Open source icon library.", link: "https://lucide.dev/" },
    { name: "Axios", image: "axios.png", description: "Promise-based HTTP client for the browser and node.js.", link: "https://axios-http.com/" },
];


const CreditPage: React.FC = () => {
    const scrollableRef = useRef<HTMLDivElement>(null);
    return (
        <div className="min-h-screen bg-[#d2ddd7] ref={scrollableRef}>">
            <HandMotion scrollableRef={scrollableRef} />
            <HomePageHeader />

            <div className="flex flex-col items-center px-6 py-16 space-y-16 max-w-7xl mx-auto">
                <h1 className="text-5xl font-extrabold text-center mb-12 tracking-tight">Credit Page</h1>

                {/*pern stack section*/}
                <section className="mb-12 w-full">
                    <h2 className="text-3xl font-semibold mb-8 text-gray-800">PERN Stack</h2>
                    <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 place-items-center px-8">
                        {stack.map((item) => (
                            <div
                                key={item.name}
                                className="w-64 h-64 p-6 bg-white rounded-3xl shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex flex-col justify-center items-center text-center space-y-3"
                            >
                                <img
                                    src={`/credit_logos/${item.image}`}
                                    alt={`${item.name} logo`}
                                    className="w-16 h-16 object-contain mb-2"
                                />
                                <h3 className="text-2xl font-bold mb-3 text-primary">
                                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                        {item.name}
                                    </a>
                                </h3>
                                <p className="text-md text-gray-500 leading-relaxed">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/*Tool Section*/}
                <section className="w-full">
                    <h2 className="text-3xl font-semibold mb-8 text-gray-800">Additional Tools, Libraries, and Frameworks</h2>
                    <div className="grid gap-8 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 place-items-center px-8">
                        {tools.map((tool) => (
                            <div
                                key={tool.name}
                                className="w-64 h-64 p-6 bg-white rounded-3xl shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 flex flex-col justify-center items-center text-center space-y-3"
                            >
                                <img
                                    src={`/credit_logos/${tool.image}`}
                                    alt={`${tool.name} logo`}
                                    className="w-16 h-16 object-contain mb-2"
                                />
                                <h3 className="text-2xl font-bold mb-3 text-primary">
                                    <a href={tool.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                        {tool.name}
                                    </a>
                                </h3>
                                <p className="text-md text-gray-500 leading-relaxed">{tool.description}</p>
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <HomePageFooter />
        </div>
    );
};

export default CreditPage;
