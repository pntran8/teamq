import { Link } from "react-router-dom";
import bgImage from "../../public/hospitalblurry.jpg";

export default function ServiceRequestsPage() {
    return (
        <div
            className="min-h-screen flex items-center justify-center bg-cover bg-center px-4"
            style={{ backgroundImage: `url(${bgImage})` }}
        >
            <div className="w-full max-w-md p-8 bg-[#98aad2] bg-opacity-90 rounded-xl shadow-lg text-center">
                <h2 className="text-[#1e2749] text-2xl font-bold mb-6">
                    Submit a Service Request
                </h2>

                <div className="flex flex-col gap-4">
                    <Link
                        to="/request-device"
                        className="block w-full py-2 bg-[#1e2749] text-white rounded-md hover:bg-[#35408f] transition-colors"
                    >
                        Medical Device Request
                    </Link>
                    <Link
                        to="/interpreter-request"
                        className="block w-full py-2 bg-[#1e2749] text-white rounded-md hover:bg-[#35408f] transition-colors"
                    >
                        Interpreter Request
                    </Link>
                </div>

                <div className="mt-6">
                    <Link
                        to="/"
                        className="block w-full py-2 bg-[#3A4568] text-white rounded-md hover:bg-[#35408f] transition-colors"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}