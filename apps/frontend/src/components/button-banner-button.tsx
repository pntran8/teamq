import React from 'react';
import {Button} from './ui/Button.tsx';
import { Link } from "react-router-dom";

const ButtonBannerButton = ({text, href}) => {
    return (
        <>
            <Link to={href} >
                <Button className="text-home-light border-none m-0 p-0 hover:underline hover:text-[#1E2749]" variant="default"><b>{text}</b>

                </Button>
            </Link>
        </>

    );
};

export default ButtonBannerButton;
