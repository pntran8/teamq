import React, { useState } from "react";
import HomePageHeader from "../components/contact_us_heading.tsx";
import WongyBird from '../components/Wongy_Bird.tsx';

const ForKids: React.FC = () => {
  const [showWongyBird, setShowWongyBird] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f9f9] px-0 py-0 text-center">
      <HomePageHeader />
        {/* intro */}
      <h1 className="text-4xl font-bold text-[#1c3d5a] mb-6">Fun and Games for Kids</h1>
      <p className="text-lg text-gray-700 mb-10 max-w-2xl mx-auto">
        Visiting the hospital can be scary—but it doesn’t have to be! Here are some fun games to help make your visit more enjoyable.
      </p>

        {/* game 1: Quiz */}
      <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        <a href="/games/maze" className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition">
          <h2 className="text-2xl font-semibold text-[#6A9091] mb-2">Quiz</h2>
          <p className="text-gray-600">Don't Get it WONG!</p>
        </a>

          {/* game 2: WongyBird */}
        <div
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition cursor-pointer w-full"
          onClick={() => setShowWongyBird(true)}
        >
          <h2 className="text-2xl font-semibold text-[#6A9091] mb-2">WongyBird</h2>
          <p className="text-gray-600">Click to play the game!</p>
        </div>
      </div>

      {showWongyBird && (
        <div className="fixed inset-0 bg-[#f4f9f9] bg-opacity-60 flex justify-center items-center z-50">
          <div className="bg-[#f4f9f9] rounded-xl shadow-md px-4 pt-0 pb-9 w-[90vw] h-[90vh] max-w-4xl flex flex-col items-center justify-center relative overflow-hidden">
              {/* exit button */}
              <button
              onClick={() => setShowWongyBird(false)}
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600 text-lg font-bold"
            >
              X
            </button>
            <h2 className="text-2xl font-semibold text-[#6A9091] mb-4">Wongy Bird</h2>
            <WongyBird />
          </div>
        </div>
      )}
    </div>
  );
};

export default ForKids;
