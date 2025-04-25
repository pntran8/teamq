import React from "react";
import { Card, CardBody, Typography } from "@material-tailwind/react";

const teamMembers = [
    // team member cards
    {
        name: "Phuong Tran",
        position: "Lead Software Engineer",
        photo: "/path-to-photo/alice.jpg",
    },
    {
        name: "Sidharth Atluri (Sid)",
        position: "Frontend Assistant Lead",
        photo: "/path-to-photo/bob.jpg",
    },
    {
        name: "Abhi Chillara",
        position: "Co-backend Assistant Lead",
        photo: "/path-to-photo/charlie.jpg",
    },
    {
        name: "Robert Galpern-Levin (Robbie)",
        position: "Co-backend Assitant Lead",
        photo: "/path-to-photo/charlie.jpg",
    },
    {
        name: "Nicholas Kutschke (Nick)",
        position: "Frontend and Feature Engineer",
        photo: "/path-to-photo/charlie.jpg",
    },
    {
        name: "Cole Lentini",
        position: "Algorithms and Feature Engineer & Documentation Analyst",
        photo: "/path-to-photo/charlie.jpg",
    },
    {
        name: "Felicia Moua",
        position: "Frontend Engineer & Product Owner",
        photo: "/path-to-photo/charlie.jpg",
    },
    {
        name: "Michael Napoleone (Mike)",
        position: "Frontend Engineer & Project Manager",
        photo: "/path-to-photo/charlie.jpg",
    },
    {
        name: "An Phan",
        position: "Algorithms and Features",
        photo: "/path-to-photo/charlie.jpg",
    },
    {
        name: "Xin Yu Wu (Cindy)",
        position: "Frontend Engineer & SCRUM Master",
        photo: "/path-to-photo/charlie.jpg",
    },


];

const AboutUs: React.FC = () => {
  return (
    <div
      className="relative mt-0 px-4 md:px-12 lg:px-20 bg-cover bg-center min-h-screen w-full max-w-screen"
      style={{ backgroundImage: "url('/backgrounds/about-bg.jpg')" }}
    >
      <div className="absolute inset-0 bg-white bg-opacity-40 z-0"></div>
      <div className="relative z-10">
        <h1 className="text-4xl font-bold text-center mb-4">About Us</h1>
        <h2 className="text-xl text-center">WPI Computer Science Department</h2>
        <h2 className="text-xl text-center">CS3733-D25 Software Engineering</h2>
        <h2 className="text-xl text-center">Professor Wilson Wong</h2>
        <h2 className="text-xl text-center mb-8">Team Coach: Keira Schoolcraft</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 justify-center">
          {teamMembers.map((member, index) => (
            <Card key={index} className="w-full max-w-xs mx-auto bg-white shadow-lg">
              <CardBody className="text-center">
                <img
                  src={member.photo}
                  alt={member.name}
                  className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                />
                <Typography variant="h6" className="text-lg font-semibold">
                  {member.name}
                </Typography>
                <Typography className="text-sm text-gray-600">
                  {member.position}
                </Typography>
              </CardBody>
            </Card>
          ))}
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
    </div>
  );
};

export default AboutUs;