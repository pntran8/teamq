import React from 'react';
import {Button} from './button.tsx';
import { Link } from "react-router-dom";

// @ts-ignore
const ButtonBannerButton = ({text, href}) => {
    return (
        <div>
            <Link to={href}>
                <Button className="text-highlight border-none" variant="outline"><b>{text}</b>
                </Button>
            </Link>

        </div>
    );
};

export default ButtonBannerButton;
