import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useState } from "react";

export const isAdminEmail = "admind25q@gmail.com";

export const useAdminState = () => {
    const { user, isAuthenticated } = useAuth0();
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

    console.log("in use admin state before useEffect: ", isAdmin);

    // check if the user is authenticated and an admin
    useEffect(() => {
        console.log("user email: ", user?.email);
        if (isAuthenticated && user?.email === isAdminEmail) {
            setIsAdmin(true); // admin
            console.log("you're admin");
        } else {
            setIsAdmin(false); // user NOT admin
            console.log("you're NOT admin");
        }
    }, [isAuthenticated, user]);

    return isAdmin;
};