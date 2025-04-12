"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "../../lib/utils.ts";
import { Button } from "./button.tsx";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, } from "./command.tsx";
import { Popover, PopoverContent, PopoverTrigger, } from "./popover.tsx";
var frameworks = [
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
];
export function DirectoryCombobox(_a) {
    var _b;
    var onDepartmentChange = _a.onDepartmentChange;
    var _c = React.useState(false), open = _c[0], setOpen = _c[1];
    var _d = React.useState(""), value = _d[0], setValue = _d[1];
    return (_jsx("div", { children: _jsxs(Popover, { open: open, onOpenChange: setOpen, children: [_jsx(PopoverTrigger, { asChild: true, children: _jsxs(Button, { variant: "outline", role: "combobox", "aria-expanded": open, className: "bg-other-dark text-other-light w-[300px] justify-between hover:bg-other-mid", children: [value
                                ? (_b = frameworks.find(function (framework) { return framework.value === value; })) === null || _b === void 0 ? void 0 : _b.label
                                : "Select Department...", _jsx(ChevronsUpDown, { className: "ml-2 h-4 w-4 shrink-0 opacity-50" })] }) }), _jsx(PopoverContent, { className: "bg-white w-[300px] p-0 ", children: _jsxs(Command, { children: [_jsx(CommandInput, { placeholder: "Search Directory..." }), _jsxs(CommandList, { children: [_jsx(CommandEmpty, { children: "No department found." }), _jsx(CommandGroup, { children: frameworks.map(function (framework) { return (_jsxs(CommandItem, { value: framework.value, onSelect: function (currentValue) {
                                                var newValue = currentValue === value ? "" : currentValue;
                                                setValue(newValue);
                                                onDepartmentChange(newValue);
                                                setOpen(false);
                                            }, className: "hover:other-primary hover:bg-other-mid hover:text-white hover:shadow-sm", children: [_jsx(Check, { className: cn("mr-2 h-4 w-4", value === framework.value ? "opacity-100" : "opacity-0") }), framework.label] }, framework.value)); }) })] })] }) })] }) }));
}
