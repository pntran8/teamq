import React, { useState, useEffect } from "react";
import HomePageHeader from "../components/contact_us_heading.tsx";
import HomePageFooter from '../components/home-page-footer';
import {useSpeech} from "../components/SpeechContext";

const teamMembers = [
  { name: "Phuong Tran", position: "Lead Software Engineer", photo: "/Pfps/Tran.jpg", quotes: ["Do you ever feel..."] },
  { name: "Sidharth Atluri (Sid)", position: "Frontend Assistant Lead", photo: "/Pfps/Sid.jpeg", quotes: ["like a plastic bag..."] },
  { name: "Abhi Chillara", position: "Co-backend Assistant Lead", photo: "/Pfps/Abhi.jpg", quotes: ["Drifting through the wind..."] },
  { name: "Robert Galpern-Levin (Robbie)", position: "Co-backend Assistant Lead", photo: "/Pfps/Robbie.png", quotes: ["Wanting to start again..."] },
  { name: "Nicholas Kutschke (Nick)", position: "Frontend and Feature Engineer", photo: "/Pfps/Nick.png", quotes: ["Do you ever feel..."] },
  { name: "Cole Lentini", position: "Algorithms and Feature Engineer & Documentation Analyst", photo: "/Pfps/Cole.jpg", quotes: ["feel so paper thin..."] },
  { name: "Felicia Moua", position: "Frontend Engineer & Product Owner", photo: "/Pfps/Felicia.png", quotes: ["Like a house of cards..."] },
  { name: "Michael Napoleone (Mike)", position: "Frontend Engineer & Project Manager", photo: "/Pfps/Mike.jpg", quotes: ["One blow from caving in..."] },
  { name: "An Phan", position: "Algorithms and Features", photo: "/Pfps/An.png", quotes: ["Do you ever feel..."] },
  { name: "Xin Yu Wu (Cindy)", position: "Frontend Engineer & SCRUM Master", photo: "/Pfps/Cindy.png", quotes: ["already buried deep."] },
];

// AboutUs page displaying in carousel layout
const AboutUs: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { transcript } = useSpeech();

  // function to navigate to the previous team member
  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + teamMembers.length) % teamMembers.length);
  };

  // function to navigate to the next team member
  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % teamMembers.length);
  };

  // array of three visible members: previous, current, next
  const visibleMembers = [
    teamMembers[(currentIndex - 1 + teamMembers.length) % teamMembers.length],
    teamMembers[currentIndex],
    teamMembers[(currentIndex + 1) % teamMembers.length],
  ];

  useEffect(() => {
    if (!transcript) return;

    const normalized = transcript.toLowerCase();
    if (normalized.includes('next')) {
      handleNext();
    }
    if (normalized.includes('back')) {
      handlePrev();
    }

  }, [transcript]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#d2ddd7" }}>
      {/* header */}
      <HomePageHeader />

      <div className="flex flex-col items-center px-4 py-5 bg-background bg-cover bg-center">
        {/* main heading for the team carousel */}
        <h1 className="text-4xl font-bold text-center mb-6">Meet the Team</h1>

        {/* carousel w/ navigation arrows & visible team member cards */}
        <div className="flex justify-center items-center w-full gap-4">
          <button
              onClick={handlePrev}
              className="flex items-center justify-center w-14 h-14 rounded-full bg-white text-gray-800 shadow-md hover:bg-gray-200"
          >
            &lt;
          </button>

          <div className="flex items-center gap-4">
            {visibleMembers.map((member, index) => (
                <div
                    key={member.name}
                    onClick={() => {
                      if (index === 0) handlePrev();
                      if (index === 2) handleNext();
                    }}
                    className={`cursor-pointer flex flex-col items-center bg-white rounded-2xl overflow-hidden shadow-md p-4 w-72 md:w-80 duration-500 ${
                        index === 1 ? "scale-110 shadow-xl cursor-default" : "scale-85 opacity-60 hover:scale-90"
                    }`}
                >
                  <div className="w-40 h-40">
                    <img
                        src={member.photo}
                        alt={member.name}
                        className="w-full h-full rounded-full object-cover border-4 border-gray-300"
                    />
                  </div>

                  {/* Fix card heights here */}
                  <div className="flex flex-col items-center justify-center text-center min-h-18">
                    <h2 className="text-lg font-bold">{member.name}</h2>
                    <p className="text-sm text-gray-500">{member.position}</p>
                    {member.quotes && (
                      <p className="mt-2 italic text-xs text-gray-600">"{member.quotes[0]}"</p>
                    )}
                  </div>
                </div>
            ))}
          </div>

          <button
              onClick={handleNext}
              className="flex items-center justify-center w-14 h-14 rounded-full bg-white text-gray-800 shadow-md hover:bg-gray-200"
          >
            &gt;
          </button>
        </div>
      </div>

      {/* AboutUs page department & course information */}
      <div className="flex w-full mb-0">
        {/* Left column */}
        <div className="w-1/2 flex flex-col items-center justify-center p-3">
          <h2 className="text-lg font-bold mb-2 text-center">WPI Computer Science Department</h2>
          <div className="text-sm text-center space-y-1 text-gray-500">
            <p>CS3733-D25 Software Engineering</p>
            <p>Professor Wilson Wong</p>
            <p>Team Coach: Keira Schoolcraft</p>
          </div>
        </div>

        {/* Right column */}
        <div className="w-1/2 flex flex-col items-center justify-center p-3">
          <h2 className="text-lg font-bold mb-2 text-center">Special Thanks</h2>
          <div className="text-xs text-center">
            <p className="mt-2 text-gray-500">
              Thank you to Brigham and Women’s Hospital and their representative, Andrew Shinn.
            </p>
            <p className="text-gray-500 mt-2 px-2">
              The Brigham & Women’s Hospital maps and data used in this application are copyrighted
              and provided for the sole use of educational purposes.
            </p>
          </div>
        </div>
      </div>

      <footer className="mt-auto">
        <HomePageFooter />
      </footer>

    </div>
  );
};

export default AboutUs;