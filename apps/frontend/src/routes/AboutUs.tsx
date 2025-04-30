import React, { useState } from "react";
import HomePageHeader from "../components/contact_us_heading.tsx";
import HomePageFooter from '../components/home-page-footer';

const teamMembers = [
  { name: "Phuong Tran", position: "Lead Software Engineer", photo: "/Pfps/Tran.png" },
  { name: "Sidharth Atluri (Sid)", position: "Frontend Assistant Lead", photo: "/Pfps/Sid.png" },
  { name: "Abhi Chillara", position: "Co-backend Assistant Lead", photo: "/Pfps/Abhi.png" },
  { name: "Robert Galpern-Levin (Robbie)", position: "Co-backend Assistant Lead", photo: "/Pfps/Robbie.png" },
  { name: "Nicholas Kutschke (Nick)", position: "Frontend and Feature Engineer", photo: "/Pfps/Nick.png" },
  { name: "Cole Lentini", position: "Algorithms and Feature Engineer & Documentation Analyst", photo: "/Pfps/Cole.png" },
  { name: "Felicia Moua", position: "Frontend Engineer & Product Owner", photo: "/Pfps/Felicia.png" },
  { name: "Michael Napoleone (Mike)", position: "Frontend Engineer & Project Manager", photo: "/Pfps/Mike.png" },
  { name: "An Phan", position: "Algorithms and Features", photo: "/Pfps/An.png" },
  { name: "Xin Yu Wu (Cindy)", position: "Frontend Engineer & SCRUM Master", photo: "/Pfps/Cindy.png" },
];

// AboutUs page displaying in carousel layout
const AboutUs: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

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

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#d2ddd7" }}>
      <div className="flex-grow">
        {/* header */}
        <HomePageHeader />
        <div className="flex flex-col items-center px-4 py-3 bg-background bg-cover bg-center">
          {/* AboutUs page department & course information */}
          <div className="flex flex-row items-start justify-center mb-4 gap-4">
            <div className="min-h-15 text-center p-2">
              <p className="text-md font-semibold">WPI Computer Science Department</p>
              <p className="text-xs mt-4">CS3733-D25 Software Engineering</p>
              <p className="text-xs mt-4">Professor Wilson Wong</p>
              <p className="text-xs mt-4">Team Coach: Keira Schoolcraft</p>
            </div>
            {/* special thanks & copyright notice */}
            <div className="min-h-15 text-center p-2">
              <h2 className="text-lg font-semibold">Special Thanks</h2>
              <p className="w-100 text-xs mt-2">
                Thank you to Brigham and Women’s Hospital and their representative, Andrew Shinn.
              </p>
              <p className="w-100 text-xs text-black mt-4 px-4">
                The Brigham & Women’s Hospital maps and data used in this application are copyrighted
                and provided for the sole use of educational purposes.
              </p>
            </div>
          </div>

          {/* main heading for the team carousel */}
          <h1 className="text-4xl font-bold text-center mb-5">Meet the Team</h1>

          {/* carousel w/ navigation arrows & visible team member cards */}
          <div className="flex justify-center items-center w-full space-x-6">
            <button
              onClick={handlePrev}
              className="flex items-center justify-center w-14 h-14 rounded-full bg-white text-gray-800 shadow-md hover:bg-gray-200 transition"
            >
              &lt;
            </button>

            <div className="flex justify-center items-center w-full space-x-6">
              {visibleMembers.map((member, index) => (
                <div
                  key={member.name}
                  onClick={() => {
                    if (index === 0) handlePrev();
                    if (index === 2) handleNext();
                  }}
                  className=
                  {`cursor-pointer flex flex-col items-center justify-between bg-white rounded-2xl overflow-hidden shadow-md p-6 w-72 md:w-80 duration-500 
                  ${index === 1 ? "scale-110 shadow-xl cursor-default" : ""}
                  `}
                >
                  <div className="w-40 h-40 mb-2">
                    <img
                      src={member.photo}
                      alt={member.name}
                      className="w-full h-full rounded-full object-cover border-4 border-gray-300"
                    />
                  </div>
                  <div className="text-center -mt-2">
                    <h2 className="text-lg font-bold">{member.name}</h2>
                    <p className="text-sm text-gray-500">{member.position}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleNext}
              className="flex items-center justify-center w-14 h-14 rounded-full bg-white text-gray-800 shadow-md hover:bg-gray-200 transition"
            >
              &gt;
            </button>
          </div>
        </div>
      </div>

      <HomePageFooter />
    </div>
  );
};

export default AboutUs;