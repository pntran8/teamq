import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useAuth0 } from "@auth0/auth0-react";
import { Button } from "./ui/Button.tsx";
import { User } from "lucide-react";
import { X } from "lucide-react";
import {useNavigate} from "react-router-dom";
import {useSpeech} from "./SpeechContext";
import {useEffect} from "react";
import { FaUser } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { FaBuilding } from "react-icons/fa6";
import { FaIdCard } from "react-icons/fa";

const ProfileSidebar: React.FC = () => {
    const {isAuthenticated, user, loginWithRedirect, logout} = useAuth0();
    const [open, setOpen] = React.useState(false);
    const navigate = useNavigate();

    const { transcript } = useSpeech();

    const handleAuthClick = async () => {
        if (isAuthenticated) {
            await logout({
                logoutParams: {returnTo: window.location.origin}
            });
            navigate('/');
        } else {
            await loginWithRedirect();
            console.log("profile icon authenticated");
            setOpen(false);
            navigate('/');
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
                    className="fixed top-0 right-0 w-75 rounded-l h-full bg-[#FBF8F3] shadow-xl z-50 flex flex-col px-6 py-5 gap-4"
                >
                    <div className="flex justify-between items-center mb-1">
                        <h2 className="text-xl font-semibold">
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
                                <div className="flex flex col gap-1 items-center">
                                    <FaIdCard className="text-sm"/>
                                    <p><strong>Employee ID:</strong> {user.sub?.split("|")[1].slice(0, 8).toUpperCase()}</p> {/*user.sub is the FULL unique id, but I cut  it to make it look nicer. When putting in db, use the one that cuts off the first part*/}
                                </div>
                                </div>
                        )}

                        <Button
                            onClick={handleAuthClick}
                            variant="outline"
                            className="bg-[#6A9091] text-white rounded-full px-6 py-2 hover:bg-[#9BB8B9] transition duration-230"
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