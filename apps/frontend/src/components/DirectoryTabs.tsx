import React from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./TabsList.tsx"
import {ButtonBannerProps} from "./button-banner.tsx";

interface DirectoryTabs {
    toHospital: React.ReactNode;
}

const DirectoryTabs = ({toHospital}: DirectoryTabs) => {
    return (
        <Tabs defaultValue="toHospital" className="flex w-full">
            <TabsList>
                <TabsTrigger value="toHospital" className={"w-1/2 h-30 bg-other-dark"}>Go To Hospital</TabsTrigger>
                <TabsTrigger value="toRoom">Go To Room</TabsTrigger>
            </TabsList>
            <TabsContent value="toHospital">
                {toHospital}
            </TabsContent>
            <TabsContent value="toRoom">


            </TabsContent>
        </Tabs>
    );
}

export default DirectoryTabs;