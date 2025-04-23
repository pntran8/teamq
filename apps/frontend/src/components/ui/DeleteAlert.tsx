import * as React from "react"
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {Button} from "./Button.tsx"
import {Trash2} from "lucide-react"
import type {Request} from "../../routes/RequestDashboard.tsx";

interface DeleteAlertProps {
    request: Request;
    deleteCard: (id: number) => void;
}

const DeleteAlert: React.FC<DeleteAlertProps> = ({request, deleteCard}) => (
    <DialogPrimitive.Root>
        <DialogPrimitive.Trigger className="flex items-center gap-1 bg-[#E97982] text-white hover:bg-[#BE6D6F] rounded-md p-2">
            <Trash2 size={16} />
            Delete
        </DialogPrimitive.Trigger>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80" />
        <DialogPrimitive.Content className="fixed z-50 inset-0 flex items-center justify-center p-4">
        <div className="bg-other-mid p-6 rounded-lg w-1/3 h-1/2 overflow-y-auto shadow-lg">
            <h2 className="text-2xl font-semibold text-black mb-6 text-center">WARNING</h2>
            <br/>
            <p className="text-center"> Action cannot be undone! </p><br/>
            <p className="text-center "> This will permanently delete this request!</p><br/>
            <br/>
            <div className="flex flex-row justify-center items-end gap-10 mt-5">
                <Button
                    className="flex rounded-md items-center gap-1 bg-[#E97982] text-white hover:bg-[#BE6D6F]"
                    onClick={() => {deleteCard(request.requestID!)}}
                >
                    <Trash2 size={16} />
                    Delete
                </Button>
                <DialogPrimitive.Close>
                    <button
                        type="button"
                        className="bg-[#35408f] text-white hover:bg-[#2a326e] p-2 rounded-md transition"
                    >
                        Cancel
                    </button>
                </DialogPrimitive.Close>
            </div>
        </div>
        </DialogPrimitive.Content>
    </DialogPrimitive.Root>
);

export default DeleteAlert;

