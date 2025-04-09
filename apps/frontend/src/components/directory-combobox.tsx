"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"


import { cn } from "../../lib/utils.ts";
import { Button } from "./button.tsx";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "./command.tsx"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "./popover.tsx"

const frameworks = [
    {
        value: "imaging",
        label: "Imaging: Imaging Suite",
    },
    {
        value: "urgent",
        label: "Ambulatory Care: Urgent Care",
    },
    {
        value: "phlebotomy",
        label: "Phlebotomy",
    },
    {
        value: "pharmacy",
        label: "Pharmacy",
    },
    {
        value: "specialty",
        label: "Specialty Clinic",
    },
    {
        value: "wards",
        label: "Hospital Wards",
    }
]

interface DirectoryComboboxProps {
    onDepartmentChange: (value: string) => void;
}

export function DirectoryCombobox({ onDepartmentChange }: DirectoryComboboxProps) {

        const [open, setOpen] = React.useState(false)
        const [value, setValue] = React.useState("")

        return (
            <div className="p-5">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="bg-other-dark text-other-light w-[300px] justify-between hover:bg-other-mid"
                    >
                        {value
                            ? frameworks.find((framework) => framework.value === value)?.label
                            : "Select Department..."}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50"/>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="bg-white w-[300px] p-0 ">
                    <Command>
                        <CommandInput placeholder="Search Directory..."/>
                        <CommandList>
                            <CommandEmpty>No department found.</CommandEmpty>
                            <CommandGroup>
                                {frameworks.map((framework) => (
                                    <CommandItem
                                        key={framework.value}
                                        value={framework.value}
                                        onSelect={(currentValue) => {
                                            const newValue = currentValue === value ? "" : currentValue;
                                            setValue(newValue);
                                            onDepartmentChange(newValue);
                                            setOpen(false);
                                        }}
                                        className={cn(
                                            "flex items-center px-2 py-1.5 cursor-pointer",
                                            "hover:bg-other-mid hover:text-white",
                                            value === framework.value ? "bg-other-primary text-white" : "text-black"
                                        )}
                                    >

                                    <Check
                                            className={cn(
                                                "mr-2 h-4 w-4",
                                                value === framework.value ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                        {framework.label}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </div>
        )
    }
