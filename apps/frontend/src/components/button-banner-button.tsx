import React from 'react';
import {Button} from './ui/Button.tsx';
import { Link } from "react-router-dom";

const ButtonBannerButton = ({text, href}) => {
    return (
        <>
            <Link to={href} >
                <Button className="text-home-light bg-transparent hover:bg-[#E1C16E] hover:text-white px-4 py-2 rounded-full transition duration-200" variant="default"><b>{text}</b>

                </Button>
            </Link>
        </>

    );
};

export default ButtonBannerButton;
