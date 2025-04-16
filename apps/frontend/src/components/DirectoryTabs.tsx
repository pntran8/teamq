import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/TabsList.tsx";
import { DirectoryCombobox } from "./directory-combobox.tsx";

// Map department values to endpoint node names
const departmentEndpoints: Record<string, string> = {
    imaging: "RP105",
    urgent: "RP110",
    phlebotomy: "LP403",
    pharmacy: "RP108",
    specialty: "RP112",
    wards: "LP304"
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
                <TabsContent value="toParking">
                    <div className="bg-other-primary flex-col justify-center items-center min-h-screen">
                        {toHospital}
                    </div>
                </TabsContent>
                <TabsContent value="toRoom">
                    <div className="bg-other-primary flex-col justify-center items-center min-h-screen">
                        <div className={"w-full h-full flex flex-col items-center mt-2"}>
                            <DirectoryCombobox onDepartmentChange={setSelectedDepartment} />
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default DirectoryTabs;