import React from 'react';
import {Button} from './button.tsx';

const DirectoryBanner = () => {
    return (
        <div>
            <div className="bg-other-dark text-left text-other-light w-full h-20">
                <div className="flex flex-col text-center p-1">
                    <Button variant="outline" className={"w-20 h-10 border-solid border-other-mid hover:bg-other-mid"}>Back</Button>
                    <h1 className="font-bold text-xl pb-4">Welcome, User!</h1>
                </div>
            </div>
        </div>
    );
};

export default DirectoryBanner;
