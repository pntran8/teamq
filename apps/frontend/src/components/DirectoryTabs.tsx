import React from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./TabsList.tsx"
import {ButtonBannerProps} from "./button-banner.tsx";

interface DirectoryTabs {
    toHospital: React.ReactNode;
}

const DirectoryTabs = ({toHospital}: DirectoryTabs) => {
    return (
        <Tabs defaultValue="toHospital" className="w-[400px]">
            <TabsList>
                <TabsTrigger value="toHospital">Go To Hospital</TabsTrigger>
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