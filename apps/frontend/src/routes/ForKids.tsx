import React, { useState } from "react";
import HomePageHeader from "../components/contact_us_heading.tsx";
import WongyBird from '../components/Wongy_Bird.tsx';
import QuizModal from "../components/QuizModal.tsx";
import birdIcon from '../../public/dove_3464418.png';
import quizIcon from '../../public/quiz_17255203.png';
import kidIcon from '../../public/dance_2726292.png';
import elephantIcon from '../../public/elephant-face-icon.png';
import {useSpeech} from "../components/SpeechContext";
import {useEffect} from "react";
import HomePageFooter from '../components/home-page-footer';

const ForKids: React.FC = () => {
  const [showWongyBird, setShowWongyBird] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const { transcript } = useSpeech();

    useEffect(() => {
        const normalized = transcript.toLowerCase();

        if (normalized.includes("open") && normalized.includes("bird")) {
            setShowWongyBird(true);
        }
        if (normalized.includes("open") && normalized.includes("quiz")) {
            setShowQuiz(true);
        }
        if (normalized.includes("close") && normalized.includes("bird")) {
            setShowWongyBird(false);
        }
        if (normalized.includes("close") && normalized.includes("quiz")) {
            setShowQuiz(false);
        }
        if (normalized.includes("quit game")) {
            setShowQuiz(false);
            setShowWongyBird(false);
        }
    }, [transcript]);


  return (
    <div className="flex flex-col min-h-screen bg-[#f4f9f9] px-0 py-0 text-center justify-between">
        {/* make this container relative so children can be positioned absolutely */}
        <div className="relative inline-block w-full">
            <HomePageHeader />

            {/* absolute icon, bottom‑aligned under the header, flipped left */}
            <img
                src={elephantIcon}
                alt="Decorative icon"
                className="absolute top-full right-4 mt-2  w-40 h-40  transform -scale-x-100"
            />
        </div>

        {/* intro */}
      <h1 className="text-4xl font-bold text-[#1c3d5a] mb-6 mt-8">Fun and Games for Kids</h1>
      <p className="text-lg text-gray-700 mb-10 max-w-2xl mx-auto">
        Visiting the hospital can be scary—but it doesn’t have to be! Here are some fun games to help make your visit more enjoyable.
      </p>

        {/* game 1: Quiz */}
      <div className="flex flex-wrap justify-center items-center gap-8 mt-10 bg-[#1D2D24] rounded-xl p-6 w-max mx-auto">
          <div
              className="bg-white rounded-xl shadow-md p-8 hover:shadow-lg transition cursor-pointer w-72 h-72 flex flex-col
              items-center justify-center"
              onClick={() => setShowQuiz(true)}
          >
                <img src={quizIcon} alt="Quiz" className="w-16 h-16 mb-4"/>
                <h2 className="text-2xl font-semibold text-[#6A9091] mb-2">Quiz</h2>
                <p className="text-gray-600">Don't Get it WONG!</p>
          </div>

          {/* game 2: WongyBird */}
        <div
          className="bg-white rounded-xl shadow-md p-8 hover:shadow-lg transition cursor-pointer w-72 h-72 flex flex-col
          items-center justify-center"
          onClick={() => setShowWongyBird(true)}
        ><img src={birdIcon} alt="Wongy Bird" className="w-16 h-16 mb-4"/>
          <h2 className="text-2xl font-semibold text-[#6A9091] mb-2">WongyBird</h2>
          <p className="text-gray-600">Click to play the game!</p>
        </div>
      </div>

      {showWongyBird && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/30">
          <div className="bg-[#f4f9f9] rounded-xl shadow-lg w-[60vw] h-[97vh] p-4 flex flex-col items-center justify-start relative overflow-hidden">
              {/* exit button */}
              <button
              onClick={() => setShowWongyBird(false)}
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600 text-lg font-bold"
            >
              X
            </button>
            <h2 className="text-2xl font-semibold text-[#6A9091] mb-4">WongyBird</h2>
            <div className="w-full h-full flex items-center justify-center overflow-hidden">
              <WongyBird />
            </div>
          </div>
        </div>
      )}

        {/*Quiz Model*/}
        {showQuiz && <QuizModal onClose={() => setShowQuiz(false)} />}

        {/*Bottom Right Icon*/}
        <div className="absolute bottom-13 left-4 w-40 z-0 pointer-events-none">
`           <img src={kidIcon} alt="Kids"  className="w-50 h-50"/>
        </div>

        <div className="w-full mt-auto">
          <HomePageFooter />
        </div>
    </div>
  );
};

export default ForKids;
