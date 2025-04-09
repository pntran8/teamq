import React from 'react';
import {Button} from './button.tsx';
import { Link } from "react-router-dom";
import ButtonBanner from "./button-banner.tsx";

const DirectoryBanner = () => {
    return (
        <div>
            <div className="bg-other-dark text-left text-other-light w-full h-1/4">
                <Link to={"/"}>
                    <Button className="text-highlight border-solid border-2 border-other-primary" variant="outline"><b>Back</b>
                    </Button>
                </Link>
                <div className="text-center">
                    <h1 className="font-bold text-xl pb-4">Welcome, User!</h1>
                    <ButtonBanner/>
                </div>
            </div>
        </div>
    );
};

export default DirectoryBanner;
