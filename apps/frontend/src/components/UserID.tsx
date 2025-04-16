import {useAuth0} from "@auth0/auth0-react";

export const UserID = () => {
    const {user, isAuthenticated} = useAuth0();

    if (isAuthenticated) {
        return user?.sub?.split("|")[1];
    } else {
        return null;
    }
}