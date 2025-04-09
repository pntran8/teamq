import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./TabsList.tsx";
import { DirectoryCombobox } from "./directory-combobox.tsx";
import { MyrtleTurtle } from '../components/pathfinding/MyrtleTurtle.tsx';

// Map department values to endpoint node names
const departmentEndpoints: Record<string, string> = {
    imaging: "AD",
    urgent: "AE",
    phlebotomy: "AF",
    pharmacy: "AG",
    specialty: "AH",
    wards: "AI"
};
interface DirectoryTabsProps {
    toHospital: React.ReactNode;
}

const DirectoryTabs: React.FC<DirectoryTabsProps> = ({ toHospital }) => {
    const [selectedDepartment, setSelectedDepartment] = React.useState<string>("");

    const endpoint = departmentEndpoints[selectedDepartment] || "AG"; // Fallback endpoint if none selected

    return (
        <div className={"bg-other-dark"}>
            <Tabs defaultValue="toParking" className="w-full">
                <TabsList className="flex w-full bg-other-dark text-other-light">
                    <TabsTrigger value="toParking" className="w-1/2 h-full border-2 border-other-primary hover:bg-other-mid">Go To Hospital</TabsTrigger>
                    <TabsTrigger value="toRoom" className="w-1/2 h-full border-2 border-other-primary hover:bg-other-mid">Go To Department</TabsTrigger>
                </TabsList>
                <TabsContent value="toParking">
                    <div className="bg-other-primary flex-col justify-center items-center min-h-screen">
                        {toHospital}
                    </div>
                </TabsContent>
                <TabsContent value="toRoom">
                    <div className="bg-other-primary flex-col justify-center items-center min-h-screen">
                        <div className={"w-full h-full flex flex-col items-center mt-2"}>
                            <DirectoryCombobox onDepartmentChange={setSelectedDepartment} />
                            <div className="flex justify-center items-center min-h-screen bg-[#98aad2]">
                                <MyrtleTurtle startNode="AL" endNode={endpoint} department={selectedDepartment}/>
                            </div>
                        </div>
                        <div className={"w-full h-full flex flex-col items-center"}>
                            <DirectoryCombobox onDepartmentChange={function(value: string): void {
                                    throw new Error('Function not implemented.');
                                } }/>

                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default DirectoryTabs;