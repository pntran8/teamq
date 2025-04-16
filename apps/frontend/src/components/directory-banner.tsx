import React from 'react';
import {Button} from './ui/Button.tsx';
import { Link } from "react-router-dom";

const DirectoryBanner = () => {
    return (
        <div>
            <div className="bg-other-dark text-left text-other-light w-full h-1/4">
                <Link to={"/"}>
                    <Button className="text-highlight border-solid border-2 border-other-primary" variant="outline"><b>Back</b>
                    </Button>
                </Link>
            </div>
        </div>
    );
};

export default DirectoryBanner;
