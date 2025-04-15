import React from "react";
import HomePageHeader from "../components/contact_us_heading.tsx";
import "@fontsource/poppins";
//import './styles.css';

import { FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import {
    Card,
    CardBody,
    Typography,
    Button,
    Input,
    Textarea,
} from "@material-tailwind/react";

const ContactUs = () => {
    return (
        <div className="text-gray-900 min-h-screen flex flex-col font-poppins">
            {/* Green background container that spans the entire top section */}
            <div className="bg-[#6D9396] text-white">
                {/* Header placed inside the green background */}
                <HomePageHeader isAdmin={false} className="h-[40px] z-10" />

                {/* Header Section-green container */}
                <section className="py-1 px-4 text-center">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="md:w-1/2 flex flex-col items-center text-center">
                            <Typography variant="h1"
                                        className="mb-4 text-5xl text-[#121E14] font-pt-serif">
                                Contact Us
                            </Typography>
                            <Typography variant="paragraph"
                                        className="max-w-xl pt-4 font-poppins text-[F8F9FB]">
                                Need an expert? Find us through the below information.
                                <br />
                                We will be in touch shortly.
                            </Typography>
                        </div>
                        <div className="md:w-1/2 flex justify-center">
                            <img
                                src="/BHBuilding.svg"
                                alt="Brigham Building"
                                className="w-full h-auto object-cover rounded-lg"
                            />
                        </div>
                    </div>
                </section>
            </div>

            {/* The rest of the content with the light background */}
            <div className="bg-[#F8F9FB] flex-grow">
                {/* Contact Content */}
                <section className="flex flex-col md:flex-row justify-around items-start px-8 py-10 gap-8">
                    {/* Message Box */}
                    <Card className="w-full md:w-[40%] bg-[#D0E2E6] text-center ml-6 mr-6">
                        <CardBody>
                            <Typography variant="h5" className="mb-2 mt-4 font-poppins text-[#101E15] text-2xl">
                                Message Us
                            </Typography>
                            <form className="space-y-4 text-left">
                                <div>
                                    <label htmlFor="name" className="block mb-1 text-sm font-semibold font-istok-web text-[#101E15]">
                                        Your Name
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        className="w-full p-2 border rounded-xl bg-[#EBF4F9] text-sm font-poppins"
                                        placeholder="Enter your name"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="message" className="block mb-1 text-sm font-semibold font-poppins text-[#101E15]">
                                        Your Message
                                    </label>
                                    <textarea
                                        id="message"
                                        rows={4}
                                        className="w-full p-2 border rounded-xl border-transparent bg-[#EBF4F9] text-sm font-poppins"
                                        placeholder="Write your message"
                                    ></textarea>
                                </div>

                                <div className="flex justify-end">
                                    <Button className="bg-[#121E14] hover:bg-[#669295] text-sm px-4 py-2 font-poppins">
                                        Submit
                                    </Button>
                                </div>
                            </form>
                        </CardBody>
                    </Card>

                    {/* Address Box */}
                    <Card className="w-full md:w-[22%] bg-[#D0E2E6] text-center p-4 rounded-3xl">
                        <CardBody>
                            <Typography variant="h6"
                                        className="flex items-center justify-center gap-2 mb-4 font-bold font-poppins text-lg"
                            >
                                <FaMapMarkerAlt className="text-2xl"/>
                                <span className=""> Foxborough, MA </span>
                            </Typography>
                            <Typography className="font-poppins text-sm text-[#5A5B5B] font-semibold">20 &amp; 22 Patriot Place</Typography>
                            <Typography className="font-poppins text-sm text-[#5A5B5B] font-semibold">Foxborough, MA 02035</Typography>
                        </CardBody>
                    </Card>

                    {/* Phone Box */}
                    <Card className="w-full md:w-[22%] bg-[#D2DDD8] text-center pt-4 pb-4 rounded-3xl">
                        <CardBody>
                            <Typography variant="h6" className="flex items-center justify-center gap-2 mb-4 font-poppins text-lg">
                                <FaPhoneAlt className="text-2xl" /> (617) 732-5500
                            </Typography>
                            <Typography className="font-istok-web text-[#5A5B5B] text-sm font-semibold">
                                <>New Patients:</> 1-800-294-9999
                            </Typography>
                            <Typography className="font-poppins text-sm text-[#5A5B5B] font-semibold">
                                <>Existing Patients:</> (508) 718-4000
                            </Typography>
                        </CardBody>
                    </Card>
                </section>

                <section className="flex justify-end transform -translate-y-55 -translate-x-16 -mb-40">
                    {/* External Link Box */}
                    <div className="w-full md:w-[42%] bg-[#444443] text-[#F8F9FB] text-center pb-10 pt-10 m-3 rounded-3xl">
                        <Typography
                            className="text-lg mb-2 font-Istok-Web">
                            For more information, please visit us at:
                        </Typography>
                        <a href="https://www.brighamandwomens.org"
                           className="font-semibold underline hover:text-gray-300 font-Istok-Web">
                            www.brighamandwomens.org ↗
                        </a>
                    </div>
                </section>
            </div>

            {/* Footer */}
            <footer className="bg-[#669295] text-white text-left pt-2 mt-0 font-Istok-Web">
                © 2025 Brigham and Women's Hospital
            </footer>
        </div>
    );
};

export default ContactUs;