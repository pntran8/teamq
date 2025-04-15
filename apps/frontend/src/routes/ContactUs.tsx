import React from "react";
import HomePageHeader from "../components/home-page-header";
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
        <div className="bg-[#E9EEE8] text-gray-900 min-h-screen flex flex-col font-poppins">
            <HomePageHeader isAdmin={false} className="h-[40px]" />

            {/* Header Section */}
            <section className=" bg-[#6D9396] text-[white] py-1 px-4 text-center">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="md:w-1/2 flex flex-col items-center text-center">
                        <Typography variant="h2" className="mb-4 text-[#121E14] font-pt-serif">
                            Contact Us
                        </Typography>
                        <Typography variant="paragraph" className="max-w-xl font-poppins">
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

            {/* Contact Content */}
            <section className="flex flex-col md:flex-row justify-around items-start px-8 py-12 gap-8">
                {/* Message Box */}
                <Card className="w-full md:w-[40%] bg-[#D0E2E6] text-center ml-6 mr-6">
                    <CardBody>
                        <Typography variant="h5" className="mb-4 mt-4 font-poppins text-[#101E15]">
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
                                <label htmlFor="message" className="block mb-1 text-sm font-semibold font-poppins">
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
                                <Button className="bg-[#121E14] hover:bg-[#669295] text-sm px-4 py-2 font-poppins font-poppins">
                                    Submit
                                </Button>
                            </div>
                        </form>
                    </CardBody>
                </Card>

                {/* Address Box */}
                <Card className="w-full md:w-[20%] bg-[#D0E2E6] text-center p-5 ">
                    <CardBody>
                        <Typography variant="h6" className="flex items-center justify-center gap-2 mb-2 font-bold font-poppins">
                            <FaMapMarkerAlt /> Foxborough, MA
                        </Typography>
                        <Typography className="font-poppins">20 &amp; 22 Patriot Place</Typography>
                        <Typography className="font-poppins">Foxborough, MA 02035</Typography>
                    </CardBody>
                </Card>

                {/* Phone Box */}
                <Card className="w-full md:w-[20%] bg-[#D2DDD8] text-center p-5">
                    <CardBody>
                        <Typography variant="h6" className="flex items-center justify-center gap-2 mb-2 font-poppins">
                            <FaPhoneAlt /> (617) 732-5500
                        </Typography>
                        <Typography className="font-poppins">
                            <>New Patients:</> 1-800-294-9999
                        </Typography>
                        <Typography className="font-poppins">
                            <>Existing Patients:</> (508) 718-4000
                        </Typography>
                    </CardBody>
                </Card>
            </section>

            {/* External Link Box */}
            <div className="bg-[#444443] text-white text-center p-2 mx-3 rounded-2xl mb-8 mt-8 w-100">
                <Typography className="text-lg font-semibold mb-2 font-poppins">
                    For more information, please visit us at:
                </Typography>
                <a href="https://www.brighamandwomens.org" className="underline hover:text-gray-300 font-Istok-Web">
                    www.brighamandwomens.org ↗
                </a>
            </div>

            {/* Footer */}
            <footer className="bg-[#669295] text-white text-left p-2 mt-auto font-Istok-Web">
                © 2025 Brigham and Women's Hospital
            </footer>
        </div>
    );
};

export default ContactUs;
