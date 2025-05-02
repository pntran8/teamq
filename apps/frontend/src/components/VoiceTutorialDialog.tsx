import {useEffect, useState} from "react";
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {useSpeech} from "./SpeechContext";
import { MdOutlineRecordVoiceOver } from "react-icons/md";

const tutorialPages = [
    // Page 1
    [
        { title: "Map", commands: ['"main map"', '"directory"', '"directories"'] },
        { title: "Contact", commands: ['"contact"'] },
        { title: "Games", commands: ['"games"'] },
    ],
    // Page 2
    [
        { title: "Home", commands: ['"home"'] },
        { title: "Requests", commands: ['"dashboard"'] },
        { title: "Admin Page", commands: ['"admin"'] },
    ],
    // Page 3
    [
        { title: "About Page", commands: ['"about"'] },
        { title: "Credit Page", commands: ['"credit"'] },
    ],
    // Page 4 – Request Form
    [
        { title: "Create Request Form", commands: ['"create new request"'] },
        { title: "Set Full Name", commands: ['"set full name <name>"'] },
        { title: "Set Location", commands: ['"set location <location>"'] },
    ],
    [
        { title: "Set Service Request Type", commands: ['"set service request type <type>"'] },
        { title: "Set Date", commands: ['"set date <date>"'] },
        { title: "Set Priority", commands: ['"set priority <priority>"'] },
    ],
    [
        { title: "Set Status", commands: ['"set status <status>"'] },
        { title: "Set Device", commands: ['"set device <device>"'] },
        { title: "Set Quantity", commands: ['"set quantity <quantity>"'] },
    ],
    [
        { title: "Set Language", commands: ['"set language <language>"'] },
        { title: "Set Preferred Communication Mode", commands: ['"set preferred communication mode <mode>"'] },
        { title: "Set Number of Patients", commands: ['"set number of patients <number>"'] },
    ],
    [
        { title: "Set Broken Item", commands: ['"set broken item <item>"'] },
        { title: "Set Last Fixed Date", commands: ['"set last fixed <date>"'] },
        { title: "Set Comments", commands: ['"set comments <comments>"'] },
        ],
    [
        { title: "Cancel Request", commands: ['"cancel"'] },
        { title: "Submit Request", commands: ['"submit request"']},
        { title: "Open Filters", commands: ['"open filters"'] },
        ],
    [
        { title: "Open Status Filter", commands: ['"open status"'] },
        { title: "Close Status Filter", commands: ['"close status"'] },
        { title: "Open Request Type Filter", commands: ['"open request type"'] },
    ],
    [
        { title: "Close Request Type Filter", commands: ['"close request type"'] },
        { title: "Open Location Filter", commands: ['"open location"'] },
        { title: "Close Location Filter", commands: ['"close location"'] },
    ],
    [
        { title: "Open Priority Filter", commands: ['"open priority"'] },
        { title: "Close Priority Filter", commands: ['"close priority"'] },
        { title: "Open Date Range Filter", commands: ['"open date range"'] },
    ],
    [
        { title: "Close Date Range Filter", commands: ['"close date range"'] },
        { title: "Select Filter Option", commands: ['"select <filter_option>"'] },
        { title: "Select Start Date", commands: ['"select start date <date>"'] },
    ],
    [
        { title: "Select End Date", commands: ['"select end date <date>"'] },
        { title: "Deselect Filter Option", commands: ['"deselect <filter_option>"'] },
        { title: "Clear Start Date", commands: ['"clear start date"'] },
    ],
    [
        { title: "Clear End Date", commands: ['"clear end date"'] },
        { title: "Apply Filters", commands: ['"apply filters"'] },
        { title: "Clear Filters", commands: ['"clear filters"'] },
    ],
    [
        { title: "Close Filters", commands: ['"close filters"'] },
        { title: "Card View", commands: ['"card view"'] },
        { title: "Table View", commands: ['"table view"'] },
    ],
    [
        { title: "Sort Name Ascending", commands: ['"sort name ascending"'] },
        { title: "Sort Name Descending", commands: ['"sort name descending"'] },
        { title: "Sort Date Ascending", commands: ['"sort date ascending"'] },
    ],
    [
        { title: "Sort Date Descending", commands: ['"sort date descending"'] },
        { title: "Sort Location Ascending", commands: ['"sort location ascending"'] },
        { title: "Sort Location Descending", commands: ['"sort location descending"'] },
    ],
    [
        { title: "Sort Type Ascending", commands: ['"sort type ascending"'] },
        { title: "Sort Type Descending", commands: ['"sort type descending"'] },
        { title: "Sort Status Ascending", commands: ['"sort status ascending"'] },
    ],
    [
        { title: "Sort Status Descending", commands: ['"sort status descending"'] },
        { title: "Sort Priority Ascending", commands: ['"sort priority ascending"'] },
        { title: "Sort Priority Descending", commands: ['"sort priority descending"'] }
    ],
    // Page 7 – Contact Us
    [
        { title: "Set Name", commands: ['"set name <name>"'] },
        { title: "Set Message", commands: ['"set message <message>"'] },
        { title: "Submit Contact Form", commands: ['"submit"'] }
    ]
];

const VoiceTutorialDialog: React.FC<{ tutorialOpen: boolean; handleCloseTutorial: () => void }> = ({ tutorialOpen, handleCloseTutorial }) => {
    const [pageIndex, setPageIndex] = useState(0);
    const isFirst = pageIndex === 0;
    const isLast = pageIndex === tutorialPages.length - 1;
    const { transcript } = useSpeech();

    useEffect(() => {
        const normalized = transcript.toLowerCase();

        if (normalized.includes("next") && !isLast) {
            setPageIndex((prev) => prev + 1);  // Go to next card
        } else if (normalized.includes("back") && !isFirst) {
            setPageIndex((prev) => prev - 1);  // Go back to previous card
        }
    }, [transcript, isFirst, isLast]);

    return (
        <DialogPrimitive.Root open={tutorialOpen} onOpenChange={handleCloseTutorial}>
            <DialogPrimitive.Overlay className="w-screen h-screen fixed inset-0 z-50 bg-black/50" />
            <DialogPrimitive.Content className="w-screen h-screen fixed z-50 inset-0 flex items-center justify-center p-4">
                <div className="w-100 h-100 bg-[#D2DDD8] rounded-md p-5 overflow-y-auto flex flex-col justify-between">

                    <div>
                        <button
                            onClick={handleCloseTutorial}
                            className=" top-4 text-xl font-bold text-gray-800 hover:text-gray-600"
                        >
                            ✖
                        </button>

                        <h1 className="text-2xl font-extrabold text-gray-800 mb-4 text-center">
                            -- Voice Command Tutorial --
                        </h1>

                        <p className="text-gray-700 text-sm mb-6 text-center">
                            Use the voice commands below to navigate through the different sections of the app:
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {tutorialPages[pageIndex].map((card, index) => (
                                <div key={index} className="bg-white p-4 rounded-lg shadow">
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

                    {/* Navigation buttons */}
                    <div className="flex justify-between mt-6">
                        <button
                            disabled={isFirst}
                            onClick={() => setPageIndex((prev) => prev - 1)}
                            className={`px-4 py-2 rounded-md font-semibold ${
                                isFirst ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-gray-700 text-white hover:bg-gray-800'
                            }`}
                        >
                            Back
                        </button>
                        <button
                            disabled={isLast}
                            onClick={() => setPageIndex((prev) => prev + 1)}
                            className={`px-4 py-2 rounded-md font-semibold ${
                                isLast ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </DialogPrimitive.Content>
        </DialogPrimitive.Root>
    );
}
export default VoiceTutorialDialog;