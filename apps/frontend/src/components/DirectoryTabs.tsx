import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./TabsList.tsx";

interface DirectoryTabProps {
    content: React.ReactNode;
}

const DirectoryTabs:React.FC<DirectoryTabProps> = ({content}: DirectoryTabProps) => {
    return (
        <div  className={"bg-other-dark"}>
            <Tabs defaultValue="toParking" className="w-full">
                <TabsList className="flex w-full bg-other-dark text-other-light">
                    <TabsTrigger value="toParking" className="w-1/2 h-full border-2 border-other-primary">Go To Hospital</TabsTrigger>
                    <TabsTrigger value="toRoom" className="w-1/2 h-full border-2 border-other-primary">Go To Department</TabsTrigger>
                </TabsList>
                <TabsContent value="toParking">
                    <div className="bg-other-primary flex-col justify-center items-center min-h-screen">
                        {content}
                    </div>
                </TabsContent>
                <TabsContent value="toRoom">
                    <div className="bg-other-primary flex-col justify-center items-center min-h-screen">
                        Department pathing
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default DirectoryTabs;


