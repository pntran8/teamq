import { useAuth0 } from "@auth0/auth0-react";
import { useEffect, useState } from "react";

export const isAdminEmail = "admind25q@gmail.com";
export const isAdminEmail2 = "softengD25X@gmail.com";

// shared state that can be imported elsewhere
export const adminState = {
    isAdmin: false,
};

export const useAdminState = () => {
    const { user, isAuthenticated } = useAuth0();
    const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

    /*console.log("in use admin state before useEffect: ", isAdmin);*/

    useEffect(() => {
        console.log("user email: ", user?.email);
        if (isAuthenticated && (user?.email === isAdminEmail || user?.email === isAdminEmail2)) {
            setIsAdmin(true);
            adminState.isAdmin = true;
            console.log("you're admin");
        } else {
            setIsAdmin(false);
            adminState.isAdmin = false;
            console.log("you're NOT admin");
        }
    }, [isAuthenticated, user]);

    return isAdmin;
};
