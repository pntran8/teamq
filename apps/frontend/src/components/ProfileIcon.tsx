import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "./ui/Button.tsx";
import { User } from "lucide-react";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSpeech } from "./SpeechContext";
import { useEffect, useState } from "react";
import { FaUser } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { FaBuilding } from "react-icons/fa6";
import { FaIdCard } from "react-icons/fa";
import { TbClipboardList } from "react-icons/tb";
import { MdAssignmentTurnedIn } from "react-icons/md";
import { FaArrowRight } from "react-icons/fa";
import {UserID} from "./UserID.tsx";
import {useAdminState} from "./IsAdmin.ts";

const ProfileSidebar: React.FC = () => {
    const { isAuthenticated, user, loginWithRedirect, logout } = useAuth0();
    const [open, setOpen] = React.useState(false);
    const navigate = useNavigate();

    // For request statistics
    const [myRequests, setMyRequests] = useState(0);
    const [assignedToMe, setAssignedToMe] = useState(0);
    const userID = UserID();
    const isAdmin = useAdminState();


    const { transcript, language, setLanguage, stopListening, startListening } = useSpeech();

    const handleAuthClick = async () => {
        if (isAuthenticated) {
            await logout({
                logoutParams: { returnTo: window.location.origin }
            });
            navigate('/');
        } else {
            await loginWithRedirect();
            console.log("profile icon authenticated");
            setOpen(false);
            navigate('/');
        }
    };

    useEffect(() => {
        if (open && isAuthenticated && user) {
            fetchRequestData();
        }
    }, [open, isAuthenticated, user]);

    const fetchRequestData = async () => {
        if (!userID) return;

        try {
            const requestData = await fetch(`http://localhost:3000/api/assigned?userID=${userID}&isAdmin=${isAdmin}`);

            if (requestData.ok) {
                const info = await requestData.json();
                setMyRequests(info.totalRequests);
                setAssignedToMe(info.assignedRequests);
            }
        } catch (err) {
            console.error("Failed to get request statistics:", err);
        }
    };

    // Listen for login/logout voice commands
    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase();

        if (language === "en-US") {
            // english
            if (normalized.includes("login") || normalized.includes("log in")) {
                console.log("vc: login");
                handleAuthClick();
            } else if (normalized.includes("logout") || normalized.includes("log out")) {
                console.log("vc: logout");
                handleAuthClick();
            } else if (normalized.includes("profile")) {
                setOpen(!open);
            }
        } else if (language === "es-ES") {
            // spanish
            if (normalized.includes("iniciar sesión")) {
                console.log("vc: login");
                handleAuthClick();
            } else if (normalized.includes("cerrar sesión")) {
                console.log("vc: logout");
                handleAuthClick();
            } else if (normalized.includes("perfil")) {
                setOpen(!open);
            }
        } else if (language === "fr-FR") {
            // french
            if (normalized.includes("connexion")) {
                console.log("vc: login");
                handleAuthClick();
            } else if (normalized.includes("déconnexion")) {
                console.log("vc: logout");
                handleAuthClick();
            } else if (normalized.includes("profil")) {
                setOpen(!open);
            }
        }

        if (
            normalized.includes("set language") ||
            normalized.includes("establecer idioma") || // es
            normalized.includes("changer la langue") // fr
        ) {
            if (
                normalized.includes("english") ||
                normalized.includes("inglés") || // es
                normalized.includes("anglais") // fr
            ) {
                console.log("Setting language to English");
                setLanguage("en-US");
                stopListening();
            } else if (
                normalized.includes("spanish") ||
                normalized.includes("español") // es, fr
            ) {
                console.log("Setting language to Spanish");
                setLanguage("es-ES");
                stopListening();
            } else if (
                normalized.includes("french") ||
                normalized.includes("francés") || // Spanish
                normalized.includes("français") // French
            ) {
                console.log("Setting language to French");
                setLanguage("fr-FR");
                stopListening();
            }
        }
    }, [transcript, setLanguage]);

    const handleLanguageChange = (e) => {
        console.log("Setting language to ", e.target.value);
        setLanguage(e.target.value);
    };

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
                <Button variant="ghost" size="icon"
                        className="rounded-full bg-black transition hover:bg-neutral-800 duration-150">
                    <User className="w-5 h-5 text-[#6D9396]"/>
                </Button>
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/20 z-40"/>
                <Dialog.Content
                    className="fixed top-0 right-0 w-75 rounded-l-2xl h-full bg-[#FBF8F3] shadow-xl z-50 flex flex-col px-6 py-5 gap-4"
                >
                    <div className="flex justify-between items-center mb-1">
                        <h2 className="text-xl font-semibold ">
                            {isAuthenticated && "Profile"}
                            {!isAuthenticated && "Welcome!"}
                        </h2>
                        <Dialog.Close asChild>
                            <button aria-label="Close" className="hover:bg-[#9BB8B9] transition duration-150">
                                <X className="w-5 h-5"/>
                            </button>
                        </Dialog.Close>
                    </div>

                    <div className="flex flex-col gap-4">
                        {isAuthenticated && user && (
                            <div className="flex flex-col gap-2 text-sm text-gray-700">
                                <div className="flex flex-row gap-1 items-center">
                                    <FaUser className="text-sm"/>
                                    <p><strong>Name:</strong> {user.name}</p>
                                </div>
                                <div className="flex flex-row gap-1 items-center">
                                    <MdEmail className='text-m'/>
                                    <p><strong>Email:</strong> {user.email}</p>
                                </div>
                                <div className="flex flex-row gap-1 items-center">
                                    <FaBuilding className="text-sm"/>
                                    <p><strong>Department:</strong> {user["https://brighamsandwomens.com/department"]}</p>
                                </div>
                                <div className="flex flex-col gap-1 items-start">
                                    <div className="flex flex-row gap-1 items-center">
                                        <FaIdCard className="text-sm"/>
                                        <p><strong>Employee ID:</strong> {user.sub?.slice(-8).toUpperCase()}</p>
                                    </div>
                                </div>

                                <div className="mt-6 ">
                                    <h3 className="text-md font-xs font-semibold mb-2 text-[#5A5A58] ">Request Summary</h3>

                                    <div className="flex flex-col gap-2 mb-6">
                                        <div className="flex flex-row gap-2 items-center ">
                                            <TbClipboardList className="text-lg text-[#6A9091]" />
                                            <p><strong>{isAdmin ? "Total Requests" : "My Requests"}:</strong> {myRequests}</p>
                                        </div>
                                        <div className="flex flex-row gap-2 items-center">
                                            <MdAssignmentTurnedIn className="text-lg text-[#6A9091]" />
                                            <p><strong>{isAdmin ? "Total Assigned Requests" : "Assigned to Me"}:</strong> {assignedToMe}</p>
                                        </div>
                                    </div>

                                    <div className="text-md font-xs font-semibold mb-2">
                                        <label htmlFor="language">Select Language: </label>
                                        <select id="language" value={language} onChange={handleLanguageChange} className=" text-[#5A5A58]">
                                            <option value="en-US"><strong>English</strong></option>
                                            <option value="es-ES"><strong>Spanish</strong></option>
                                            <option value="fr-FR"><strong>French</strong></option>
                                        </select>
                                    </div>

                                    <Button
                                        onClick={() => navigate('/dashboard')}

                                        className="mt-4 mb-6 w-[2/3] bg-[#6A9091] text-white text-sm font-bold rounded-full py-1 hover:bg-[#395957] transition duration-150 outline-none"
                                    >
                                        Go to Dashboard <FaArrowRight className = "text-sm" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        <Button
                            onClick={handleAuthClick}

                            className={`${
                                isAuthenticated ? "bg-[#293b37] text-white absolute bottom-0 right-0 m-4 w-1/3 hover:bg-[#192421]" : "bg-[#1E2749] text-[#EBF4F9] hover:bg-slate-950"
                            } rounded-full px-6 py-2 transition duration-230 text-base font-bold font-istok-web`}
                        >
                            {isAuthenticated ? "Logout" : "Login"}
                        </Button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default ProfileSidebar;