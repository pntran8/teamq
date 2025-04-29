import * as React from "react"
import * as DialogPrimitive from '@radix-ui/react-dialog';

interface TutorialAlertProps {

}

const TutorialAlert: React.FC<TutorialAlertProps> = () => (
    <DialogPrimitive.Root>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/80" />
        <DialogPrimitive.Content className="fixed z-50 inset-0 flex items-center justify-center p-4">
            <DialogPrimitive.Close>
            </DialogPrimitive.Close>
        </DialogPrimitive.Content>
    </DialogPrimitive.Root>
)

export default TutorialAlert;

