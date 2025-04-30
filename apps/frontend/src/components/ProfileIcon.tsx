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

const ProfileSidebar: React.FC = () => {
    const { isAuthenticated, user, loginWithRedirect, logout } = useAuth0();
    const [open, setOpen] = React.useState(false);
    const navigate = useNavigate();
    // to track request statistics
    const [myRequests, setMyRequests] = useState(0);
    const [assignedToMe, setAssignedToMe] = useState(0);


    const { transcript } = useSpeech();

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

    // fetch request data when sidebar opens, user is authenticated
    useEffect(() => {
        if (open && isAuthenticated && user) {
            fetchRequestData();
        }
    }, [open, isAuthenticated, user]);

        const fetchRequestData = async () => {
            if (!user || !user.email) return;

            try {
                // use the email as identifier
                const response = await fetch(`/api/serviceRequest?email=${user.email}`);

                if (response.ok) {
                    const requests = await response.json();
                    console.log("Requests received:", requests);
                    if (Array.isArray(requests)) {
                        // Count my requests created and assigned to me
                        let created = 0;
                        let numAssigned = 0;

                        //increment
                        requests.forEach(req => {
                            if (req.employee.email === user.email) created++;
                        });

                        setMyRequests(created);
                        setAssignedToMe(numAssigned);
                        console.log("Updated profile's requests");
                    }
                }
            } catch (err) {
                console.error("Failed to load request data:", err);
            }
    };

    // Listen for login/logout voice commands
    useEffect(() => {
        if (!transcript) return;

        const normalized = transcript.toLowerCase();

        if ((normalized.includes("login") || normalized.includes("log in")) && !isAuthenticated) {
            console.log("vc: login");
            handleAuthClick();
        } else if ((normalized.includes("logout") || normalized.includes("log out")) && isAuthenticated) {
            console.log("vc: logout");
            handleAuthClick();
        }

        if ((normalized.includes("profile"))) {
            setOpen(!open);
        }
    }, [transcript]);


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

                                    <div className="flex flex-col gap-2">
                                        <div className="flex flex-row gap-2 items-center ">
                                            <TbClipboardList className="text-lg text-[#6A9091]" />
                                            <p><strong>My Requests:</strong> {myRequests}</p>
                                        </div>
                                        <div className="flex flex-row gap-2 items-center">
                                            <MdAssignmentTurnedIn className="text-lg text-[#6A9091]" />
                                            <p><strong>Assigned to Me:</strong> {assignedToMe}</p>
                                        </div>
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