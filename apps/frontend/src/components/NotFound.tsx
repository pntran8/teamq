import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/Button';
import ContactUsHeader from './contact_us_heading';
import Footer from './home-page-footer';

const NotFound: React.FC = () => {
    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            <ContactUsHeader />

            <div className="flex-grow flex flex-col items-center justify-center text-center px-4">
                <img
                    src="/wwong2.png"
                    alt="Wong Page"
                    className="w-64 h-auto mb-6"
                />
                <h1 className="text-3xl md:text-4xl font-bold text-[#6D9396] mb-3">
                    You're on the WONG page!
                </h1>
                <p className="text-lg text-gray-600 mb-6">
                    Looks like that page doesn’t exist or has moved.
                </p>
                <Link to="/">
                    <Button className="text-white bg-[#6D9396] hover:bg-[#E1C16E] px-6 py-3 rounded-full transition duration-300 font-semibold">
                        Take me home
                    </Button>
                </Link>
            </div>

            <Footer />
        </div>
    );
};

export default NotFound;
