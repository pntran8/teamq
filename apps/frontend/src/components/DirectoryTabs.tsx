import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./TabsList.tsx";
import

interface TabsProps {
    content: MapContainer;
}

const DirectoryTabs = () => {
    return (
        <div>
            <Tabs defaultValue="toParking" className="w-full">
                <TabsList>
                    <TabsTrigger value="toParking">Go To Hospital</TabsTrigger>
                    <TabsTrigger value="toRoom">Go To Department</TabsTrigger>
                </TabsList>
                <TabsContent value="toParking"></TabsContent>
                <TabsContent value="password"></TabsContent>
            </Tabs>
        </div>
    );
};

export default DirectoryTabs;


