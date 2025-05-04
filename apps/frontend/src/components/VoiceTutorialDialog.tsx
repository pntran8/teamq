import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { useSpeech } from "./SpeechContext";

type CardData = {
    title: string;
    commands: string[];
};

const rawCards: CardData[] = [
    { title: "Map", commands: ['"main map"', '"directory"', '"directories"'] },
    { title: "Contact", commands: ['"contact"'] },
    { title: "Games", commands: ['"games"'] },
    { title: "Home", commands: ['"home"'] },
    { title: "Requests", commands: ['"dashboard"'] },
    { title: "Admin Page", commands: ['"admin"'] },
    { title: "About Page", commands: ['"about"'] },
    { title: "Credit Page", commands: ['"credit"'] },
    { title: "Create Request Form", commands: ['"create new request"'] },
    { title: "Set Full Name", commands: ['"set full name <name>"'] },
    { title: "Set Location", commands: ['"set location <location>"'] },
    { title: "Set Service Request Type", commands: ['"set service request type <type>"'] },
    { title: "Set Date", commands: ['"set date <date>"'] },
    { title: "Set Priority", commands: ['"set priority <priority>"'] },
    { title: "Set Status", commands: ['"set status <status>"'] },
    { title: "Set Device", commands: ['"set device <device>"'] },
    { title: "Set Quantity", commands: ['"set quantity <quantity>"'] },
    { title: "Set Language", commands: ['"set language <language>"'] },
    { title: "Set Preferred Communication Mode", commands: ['"set preferred communication mode <mode>"'] },
    { title: "Set Number of Patients", commands: ['"set number of patients <number>"'] },
    { title: "Set Broken Item", commands: ['"set broken item <item>"'] },
    { title: "Set Last Fixed Date", commands: ['"set last fixed <date>"'] },
    { title: "Set Comments", commands: ['"set comments <comments>"'] },
    { title: "Cancel Request", commands: ['"cancel"'] },
    { title: "Submit Request", commands: ['"submit request"'] },
    { title: "Open Filters", commands: ['"open filters"'] },
    { title: "Open Status Filter", commands: ['"open status"'] },
    { title: "Close Status Filter", commands: ['"close status"'] },
    { title: "Open Request Type Filter", commands: ['"open request type"'] },
    { title: "Close Request Type Filter", commands: ['"close request type"'] },
    { title: "Open Location Filter", commands: ['"open location"'] },
    { title: "Close Location Filter", commands: ['"close location"'] },
    { title: "Open Priority Filter", commands: ['"open priority"'] },
    { title: "Close Priority Filter", commands: ['"close priority"'] },
    { title: "Open Date Range Filter", commands: ['"open date range"'] },
    { title: "Close Date Range Filter", commands: ['"close date range"'] },
    { title: "Select Filter Option", commands: ['"select <filter_option>"'] },
    { title: "Select Start Date", commands: ['"select start date <date>"'] },
    { title: "Select End Date", commands: ['"select end date <date>"'] },
    { title: "Deselect Filter Option", commands: ['"deselect <filter_option>"'] },
    { title: "Clear Start Date", commands: ['"clear start date"'] },
    { title: "Clear End Date", commands: ['"clear end date"'] },
    { title: "Apply Filters", commands: ['"apply filters"'] },
    { title: "Clear Filters", commands: ['"clear filters"'] },
    { title: "Close Filters", commands: ['"close filters"'] },
    { title: "Card View", commands: ['"card view"'] },
    { title: "Table View", commands: ['"table view"'] },
    { title: "Sort Name Ascending", commands: ['"sort name ascending"'] },
    { title: "Sort Name Descending", commands: ['"sort name descending"'] },
    { title: "Sort Date Ascending", commands: ['"sort date ascending"'] },
    { title: "Sort Date Descending", commands: ['"sort date descending"'] },
    { title: "Sort Location Ascending", commands: ['"sort location ascending"'] },
    { title: "Sort Location Descending", commands: ['"sort location descending"'] },
    { title: "Sort Type Ascending", commands: ['"sort type ascending"'] },
    { title: "Sort Type Descending", commands: ['"sort type descending"'] },
    { title: "Sort Status Ascending", commands: ['"sort status ascending"'] },
    { title: "Sort Status Descending", commands: ['"sort status descending"'] },
    { title: "Sort Priority Ascending", commands: ['"sort priority ascending"'] },
    { title: "Sort Priority Descending", commands: ['"sort priority descending"'] },
    { title: "Set Name", commands: ['"set name <name>"'] },
    { title: "Set Message", commands: ['"set message <message>"'] },
    { title: "Submit Contact Form", commands: ['"submit"'] }
];

function chunkArray<T>(arr: T[], size: number): T[][] {
    const result: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
        result.push(arr.slice(i, i + size));
    }
    return result;
}

const tutorialPages = chunkArray<CardData>(rawCards, 3);

const VoiceTutorialDialog: React.FC<{ tutorialOpen: boolean; handleCloseTutorial: () => void }> = ({
                                                                                                       tutorialOpen,
                                                                                                       handleCloseTutorial
                                                                                                   }) => {
    const [pageIndex, setPageIndex] = useState(0);
    const { transcript } = useSpeech();

    const isFirst = pageIndex === 0;
    const isLast = pageIndex === tutorialPages.length - 1;

    useEffect(() => {
        const normalized = transcript.toLowerCase();
        if (normalized.includes("next") && !isLast) {
            setPageIndex((prev) => prev + 1);
        } else if ((normalized.includes("back") || normalized.includes("previous")) && !isFirst) {
            setPageIndex((prev) => prev - 1);
        } else if (normalized.includes("start") || normalized.includes("beginning")) {
            setPageIndex(0);
        } else if (normalized.includes("end")) {
            setPageIndex(tutorialPages.length - 1);
        } else if (normalized.includes("close")) {
            handleCloseTutorial();
        }
    }, [transcript, isFirst, isLast, handleCloseTutorial]);

    return (
        <DialogPrimitive.Root open={tutorialOpen} onOpenChange={handleCloseTutorial}>
            <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-black/50" />
            <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl max-h-[90vh] bg-[#D2DDD8] rounded-lg p-6 shadow-lg overflow-y-auto">
                <div className="flex flex-col justify-between min-h-[540px]">
                    <div>
                        <button
                            onClick={handleCloseTutorial}
                            className="text-sm font-semibold text-gray-800 hover:text-gray-600 mb-3 underline"
                        >
                            Close
                        </button>

                        <h1 className="text-xl font-bold text-gray-800 mb-1 text-center">
                            Voice Command Tutorial
                        </h1>

                        <div className="relative h-8 flex justify-center items-center ">
                            <div className="relative w-full max-w-xs h-1 bg-gray-200 rounded-full overflow-hidden">
                                <div className="absolute inset-0 flex">
                                    {tutorialPages.map((_, idx) => (
                                        <div key={idx} className="flex-1" />
                                    ))}
                                </div>

                                <div
                                    className="absolute h-full bg-[#1F3D36] rounded-full transition-all duration-300 ease-out"
                                    style={{
                                        width: `${100 / tutorialPages.length}%`,
                                        left: `${(pageIndex * 100) / tutorialPages.length}%`
                                    }}
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-4 items-center">
                            {tutorialPages[pageIndex].map((card, index) => (
                                <div key={index} className="w-full bg-white p-4 rounded-md shadow max-w-md">
                                    <h2 className="font-semibold text-gray-800 mb-1">{card.title}</h2>
                                    <code className="font-mono text-sm text-gray-700 block">
                                        {card.commands.map((cmd, i) => (
                                            <div key={i}>{cmd}</div>
                                        ))}
                                    </code>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-between items-center gap-2 mt-6">
                        {[
                            { label: "Go to Start", action: () => setPageIndex(0), disabled: isFirst },
                            { label: "Back", action: () => setPageIndex((prev) => prev - 1), disabled: isFirst },
                            { label: "Next", action: () => setPageIndex((prev) => prev + 1), disabled: isLast },
                            { label: "Go to End", action: () => setPageIndex(tutorialPages.length - 1), disabled: isLast }
                        ].map((btn, i) => (
                            <button
                                key={i}
                                disabled={btn.disabled}
                                onClick={btn.action}
                                className={`px-4 py-1.5 rounded-md font-semibold transition ${
                                    btn.disabled
                                        ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                                        : "bg-[#1F3D36] text-white hover:bg-[#285249]"
                                }`}
                            >
                                {btn.label}
                            </button>
                        ))}
                    </div>
                </div>
            </DialogPrimitive.Content>
        </DialogPrimitive.Root>
    );
};

export default VoiceTutorialDialog;
