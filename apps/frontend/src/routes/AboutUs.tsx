import React, { useState } from "react";

const teamMembers = [
  { name: "Phuong Tran", position: "Lead Software Engineer", photo: "/path-to-photo/alice.jpg" },
  { name: "Sidharth Atluri (Sid)", position: "Frontend Assistant Lead", photo: "/path-to-photo/bob.jpg" },
  { name: "Abhi Chillara", position: "Co-backend Assistant Lead", photo: "/path-to-photo/charlie.jpg" },
  { name: "Robert Galpern-Levin (Robbie)", position: "Co-backend Assistant Lead", photo: "/path-to-photo/charlie.jpg" },
  { name: "Nicholas Kutschke (Nick)", position: "Frontend and Feature Engineer", photo: "/path-to-photo/charlie.jpg" },
  { name: "Cole Lentini", position: "Algorithms and Feature Engineer & Documentation Analyst", photo: "/path-to-photo/charlie.jpg" },
  { name: "Felicia Moua", position: "Frontend Engineer & Product Owner", photo: "/path-to-photo/charlie.jpg" },
  { name: "Michael Napoleone (Mike)", position: "Frontend Engineer & Project Manager", photo: "/path-to-photo/charlie.jpg" },
  { name: "An Phan", position: "Algorithms and Features", photo: "/path-to-photo/charlie.jpg" },
  { name: "Xin Yu Wu (Cindy)", position: "Frontend Engineer & SCRUM Master", photo: "/path-to-photo/charlie.jpg" },
];

const AboutUs: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + teamMembers.length) % teamMembers.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % teamMembers.length);
  };

  const visibleMembers = [
    teamMembers[(currentIndex - 1 + teamMembers.length) % teamMembers.length],
    teamMembers[currentIndex],
    teamMembers[(currentIndex + 1) % teamMembers.length],
  ];

  return (
    <div className="flex flex-col items-center min-h-screen px-4 py-12 bg-background bg-cover bg-center" style={{ backgroundColor: "#d2ddd7" }}>
      <h1 className="text-4xl font-bold text-center mb-10">Meet the Team</h1>

      <div className="flex items-center space-x-6">
        <button onClick={handlePrev} className="text-2xl font-bold">&lt;</button>

        <div className="flex space-x-4">
          {visibleMembers.map((member, index) => (
            <div
              key={member.name}
              className={`flex flex-col items-center justify-between bg-white rounded-lg shadow-md p-6 w-64 min-h-[300px] transition-transform duration-300 ${
                index === 1 ? "scale-110" : "scale-90 opacity-60"
              }`}
            >
              <div className="w-24 h-24 mb-4">
                <img
                  src={member.photo}
                  alt={member.name}
                  className="w-full h-full rounded-full object-cover border-4 border-gray-300"
                />
              </div>
              <div className="text-center">
                <h2 className="text-lg font-bold">{member.name}</h2>
                <p className="text-sm text-gray-500">{member.position}</p>
              </div>
            </div>
          ))}
        </div>

        <button onClick={handleNext} className="text-2xl font-bold">&gt;</button>
      </div>

      <div className="text-center mt-12">
        <h2 className="text-lg font-semibold">Special Thanks</h2>
        <p className="mt-2">
          Thank you to Brigham and Women’s Hospital and their representative, Andrew Shinn.
        </p>
        <p className="text-sm text-gray-500 mt-4 px-4">
          The Brigham & Women’s Hospital maps and data used in this application are copyrighted
          and provided for the sole use of educational purposes.
        </p>
      </div>
    </div>
  );
};

export default AboutUs;