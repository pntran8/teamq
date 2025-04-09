import React from 'react';
import {Button} from './button.tsx';
import ButtonBanner from './button-banner.tsx'

const DirectoryBanner = () => {
    return (
        <div>
            <div className="bg-other-dark text-left text-other-light w-full h-1/4">
                <div className="flex flex-col text-center p-1">
                    <Button variant="outline" className={"w-20 h-10 border-solid border-other-mid hover:bg-other-mid"}>Back</Button>
                    <h1 className="font-bold text-xl pb-4">Welcome, User!</h1>
                    <ButtonBanner/>
                </div>
            </div>
        </div>
    );
};

export default DirectoryBanner;
