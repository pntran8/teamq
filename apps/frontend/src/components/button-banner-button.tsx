import React from 'react';
import {Button} from './button.tsx';
import { Link } from "react-router-dom";

const ButtonBannerButton = ({text, href}) => {
    return (

            <Link to={href} >
                <Button className="text-home-light border-none m-0 p-0" variant="outline"><b>{text}</b>
                </Button>
            </Link>

    );
};

export default ButtonBannerButton;
