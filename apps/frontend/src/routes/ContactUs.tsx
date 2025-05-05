import React, { useState, useEffect } from 'react';
import HomePageHeader from "../components/contact_us_heading.tsx";
import HomePageFooter from '../components/home-page-footer';
import { useNavigate } from 'react-router-dom';
import "@fontsource/poppins";
import { FaMapMarkerAlt, FaPhoneAlt } from "react-icons/fa";
import {
    Card,
    CardBody,
    Typography,
    Button,
} from "@material-tailwind/react";
import {string} from "prop-types";
import { useSpeech } from "../components/SpeechContext";
import { PiArrowClockwiseBold } from "react-icons/pi";

interface messageData {
    name: string;
    comment: string;
}

interface ContactUsProps {
    onSubmit: (data: messageData) => void;
}

const ContactUs: React.FC<ContactUsProps> = ({ onSubmit }) => {
    const [formData, setFormData] = useState<messageData>({ name: '', comment: '' });
    const { transcript } = useSpeech();

    // handle voice commands
    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase();
        if (normalized.includes('name')) {
            const nameMatch = normalized.match(/name\s+(.+)/);
            if (nameMatch && nameMatch[1]) {
                const name = nameMatch[1].trim();
                console.log('Extracted name:', name);
                setFormData(prev => ({ ...prev, name }));
            }
        }
        else if (normalized.includes('message')) {
            const messageMatch = normalized.match(/message\s+(.+)/);
            if (messageMatch && messageMatch[1]) {
                const comment = messageMatch[1].trim();
                console.log('Extracted message:', comment);
                setFormData(prev => ({ ...prev, comment }));
            }
        }
        else if (normalized.includes('submit')) {
            submitForm();
        }
    }, [transcript]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        onSubmit(formData);
        setFormData({ name: '', comment: '' });
    };

    // function for submitting (used above with voice control)
    const submitForm = () => {
        onSubmit(formData);
        setFormData({ name: '', comment: '' });
    };

    /*
    const themes = ['light', 'dark'];
    const [theme, setTheme]= useState<string><(themes[0]);


     */
    return (
        <div className="min-h-screen w-full text-gray-900 flex flex-col font-poppins">
            <div className="bg-[#6D9396] text-white">
                <HomePageHeader isAdmin={false} className="h-[40px] z-10" />
                <div className="">
                    <div className="flex flex-col flex-row items-center gap-8 max-w-7xl">
                        <div className="md:w-1/2 flex flex-col items-center text-center">
                            <Typography variant="h1"
                                        className="mb-4 text-5xl text-[#121E14] font-pt-serif">
                                Contact Us
                            </Typography>
                            <Typography variant="paragraph"
                                        className="max-w-xl pt-4 font-poppins text-[#F8F9FB]">
                                Need an expert? Find us through the below information.
                                <br />
                                We will be in touch shortly.
                            </Typography>
                        </div>
                        <div className="md:w-1/2 flex justify-center">
                            <img
                                src="/BHBuilding.svg"
                                alt="Brigham Building"
                                className="w-full h-full object-cover "
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-[#F8F9FB] flex-grow">
                <div className="flex flex-col md:flex-row justify-center items-start gap-8 px-6 py-10">
                    <Card className="ml-12 w-full md:w-[60%] bg-[#D0E2E6] text-center">
                        <CardBody>
                            <Typography variant="h5" className="mb-2 mt-4 font-poppins text-[#101E15] text-2xl">
                                Message Us
                            </Typography>
                            <form className="space-y-4 text-left" onSubmit={handleSubmit}>
                                <div>
                                    <label htmlFor="name" className="block mb-1 text-sm font-semibold font-istok-web text-[#101E15]">
                                        Your Name
                                    </label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full p-2 border rounded-xl bg-[#EBF4F9] text-sm font-poppins"
                                        placeholder="Enter your name"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="comment" className="block mb-1 text-sm font-semibold font-poppins text-[#101E15]">
                                        Your Message
                                    </label>
                                    <textarea
                                        id="comment"
                                        name="comment"
                                        value={formData.comment}
                                        onChange={handleChange}
                                        rows={4}
                                        className="w-full p-2 border rounded-xl border-transparent bg-[#EBF4F9] text-sm font-poppins"
                                        placeholder="Write your message"
                                    ></textarea>
                                </div>
                                <div className="flex justify-end">
                                    <Button type="submit" className="bg-[#121E14] hover:bg-[#669295] text-sm text-[#EBF4F9] px-4 py-2 font-poppins">
                                        Submit
                                    </Button>
                                </div>
                            </form>
                        </CardBody>
                    </Card>

                    <div className="flex flex-col gap-5.5 ml-12">
                        <div className="flex flex-col gap-6">
                            <Card className="w-[25vw] bg-[#D0E2E6] text-center p-4 rounded-3xl">
                                <CardBody>
                                    <Typography variant="h6" className="flex items-center justify-center gap-2 mb-4 font-bold font-poppins text-lg">
                                        <FaMapMarkerAlt className="text-2xl" />
                                        <span>Foxborough, MA</span>
                                    </Typography>
                                    <Typography className="font-poppins text-sm text-[#5A5B5B] font-semibold">20 &amp; 22 Patriot Place</Typography>
                                    <Typography className="font-poppins text-sm text-[#5A5B5B] font-semibold">Foxborough, MA 02035</Typography>
                                </CardBody>
                            </Card>
                        </div>
                        <div className="flex-col justify-center mt-4">
                            <Card className=" bg-[#9BB8B9] text-center p-4 rounded-3xl">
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
                                    <Typography className="font-poppins text-sm text-[#5A5B5B] font-semibold">
                                        <>Urgent Care Line:</> (508) 718-4400
                                    </Typography>
                                </CardBody>
                            </Card>
                        </div>
                    </div>

                    <div className="w-[50vw] flex flex-row items-start">
                        <Card className=" ml-12 w-full md:w-[70%] bg-[#D2DDD8] text-[#121E14] text-center rounded-3xl">
                            <CardBody>
                                <Typography className="font-bold text-[#121E14] mb-2 font-istok-web ">
                                    Hours of Operation:
                                </Typography>
                                <div className=" p-5">
                                    <Typography className="mb-2 font-istok-web text-[#5A5B5B] text-sm font-semibold"> Monday  10AM-9PM</Typography>
                                    <Typography className="mb-2 font-istok-web text-[#5A5B5B] text-sm font-semibold"> Tuesday 10AM-9PM</Typography>
                                    <Typography className="mb-2 font-istok-web text-[#5A5B5B] text-sm font-semibold"> Wednesday 10AM-9PM</Typography>
                                    <Typography className="mb-2 font-istok-web text-[#5A5B5B] text-sm font-semibold"> Thursday 10AM-9PM</Typography>
                                    <Typography className="mb-2 font-istok-web text-[#5A5B5B] text-sm font-semibold"> Friday 10AM-9PM</Typography>
                                    <Typography className="mb-2 font-istok-web text-[#5A5B5B] text-sm font-semibold"> Saturday 10AM-9PM</Typography>
                                    <Typography className="mb-2 font-istok-web text-[#5A5B5B] text-sm font-semibold"> Sunday  10AM-7PM</Typography>
                                </div>
                            </CardBody>
                        </Card>


                    </div>


                </div>
            </div>

            <footer className="mt-auto">
                <HomePageFooter />
            </footer>
        </div>
    );
};

export default ContactUs;
