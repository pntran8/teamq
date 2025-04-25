import React, { createContext, useContext, useState } from "react";
import useSpeechToText from "./useSpeechToText";

const SpeechContext = createContext();

export const SpeechProvider = ({ children }) => {
    const speech = useSpeechToText({ continuous: true });

    return (
        <SpeechContext.Provider value={{ ...speech }}>
            {children}
        </SpeechContext.Provider>
    );
};

export const useSpeech = () => useContext(SpeechContext);