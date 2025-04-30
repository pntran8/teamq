import React, {useState} from 'react';
import '../../public/wwong2.png';

interface Question {
    prompt: string;
    choices: { letter: string; text: string }[];
    answer: string; // letter of the correct choice
}

const questions: Question[] = [
    {
        prompt: "1. What’s the first thing you should do before eating to help stop germs?",
        choices: [
            { letter: "A", text: "Run around the room" },
            { letter: "B", text: "Wash your hands with soap and water" },
            { letter: "C", text: "Brush your teeth" },
            { letter: "D", text: "Tie your shoes" },
        ],
        answer: "B",
    },
    {
        prompt: "2. Which of these foods is best for giving your body energy and nutrients?",
        choices: [
            { letter: "A", text: "Candy bars" },
            { letter: "B", text: "Fruit and vegetables" },
            { letter: "C", text: "Soda" },
            { letter: "D", text: "Potato chips" },
        ],
        answer: "B",
    },
    {
        prompt: "3. How many hours of sleep do most kids need each night to stay healthy?",
        choices: [
            { letter: "A", text: "4–5 hours" },
            { letter: "B", text: "6–7 hours" },
            { letter: "C", text: "9–11 hours" },
            { letter: "D", text: "12–14 hours" },
        ],
        answer: "C",
    },
    {
        prompt: "4. Why is it important to visit the dentist regularly?",
        choices: [
            { letter: "A", text: "To get haircuts" },
            { letter: "B", text: "To check that your teeth and gums are healthy" },
            { letter: "C", text: "To learn new songs" },
            { letter: "D", text: "To practice reading" },
        ],
        answer: "B",
    },
    {
        prompt: "5. What should you do if you start to cough or sneeze around other people?",
        choices: [
            { letter: "A", text: "Cover your mouth with your hand or elbow" },
            { letter: "B", text: "Yell loudly so everyone can hear" },
            { letter: "C", text: "Run away" },
            { letter: "D", text: "Laugh" },
        ],
        answer: "A",
    },
    {
        prompt: "6. Which drink helps keep you hydrated and healthy?",
        choices: [
            { letter: "A", text: "Water" },
            { letter: "B", text: "Fruit juice with lots of sugar" },
            { letter: "C", text: "Soda" },
            { letter: "D", text: "Sports drink (all the time)" },
        ],
        answer: "A",
    },
    {
        prompt: "7. What is a good way to keep your body strong and healthy?",
        choices: [
            { letter: "A", text: "Playing video games all day" },
            { letter: "B", text: "Eating lots of candy" },
            { letter: "C", text: "Getting regular exercise, like running or biking" },
            { letter: "D", text: "Staying indoors without moving" },
        ],
        answer: "C",
    },
    {
        prompt: "8. Why do doctors recommend vaccinations (shots)?",
        choices: [
            { letter: "A", text: "To make your arm look colorful" },
            { letter: "B", text: "To protect you from getting certain diseases" },
            { letter: "C", text: "To make you eat more vegetables" },
            { letter: "D", text: "To help you sleep" },
        ],
        answer: "B",
    },
    {
        prompt: "9. What should you do if you cut your finger and it’s bleeding?",
        choices: [
            { letter: "A", text: "Ignore it and keep playing" },
            { letter: "B", text: "Put a clean bandage on it after cleaning with water" },
            { letter: "C", text: "Rub dirt on it" },
            { letter: "D", text: "Throw it in the trash" },
        ],
        answer: "B",
    },
    {
        prompt: "10. If you feel very sick (like high fever or constant pain), who should you tell right away?",
        choices: [
            { letter: "A", text: "A friend who’s asleep" },
            { letter: "B", text: "A parent, teacher, or another trusted adult" },
            { letter: "C", text: "The family pet" },
            { letter: "D", text: "Nobody—just hope you feel better" },
        ],
        answer: "B",
    },
];

interface QuizModalProps {
    onClose: () => void;
}

// TODO: (voiceover) close when incorrect, and close and move on when it's correct
const QuizModal: React.FC<QuizModalProps> = ({onClose}) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [showWrong, setShowWrong] = useState(false);
    const [showCorrect, setShowCorrect] = useState(false);

    const current = questions[currentIndex];

    const handleAnswer = (letter: string) => {
        if (letter === current.answer) {
            setShowCorrect(true);
        } else {
            setShowWrong(true);
        }
    };

    return (
        <>
            {/* Quiz overlay */}
            <div className="fixed inset-0 bg-[url('/wongybird/forkidsbg.png')] bg-cover bg-center flex justify-center items-start pt-24 z-50">
                <div
                    className="bg-white rounded-xl shadow-md w-[45vw] max-w-3xl h-[70vh] p-8 relative overflow-auto flex flex-col justify-center items-center mt-6"
                >
                    <button
                        onClick={onClose}
                        className="absolute top-2 right-2 text-gray-600 hover:text-red-600 font-bold"
                    >
                        X
                    </button>
                    <h2 className="text-3xl font-bold text-[#457073] mb-6 tracking-wide">
                        Quiz ({currentIndex + 1}/{questions.length})
                    </h2>
                    <p className="mb-6 text-lg text-gray-800 font-medium text-center">{current.prompt}</p>
                    <div className="grid gap-2">
                        {current.choices.map((c) => (
                            <button
                                key={c.letter}
                                onClick={() => handleAnswer(c.letter)}
                                className="px-6 py-3 bg-[#457073] rounded-lg hover:bg-[#5c8d89] transition text-white font-semibold shadow-md hover:scale-105 duration-200 text-left w-full"
                            >
                                <strong>{c.letter}.</strong> {c.text}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Wrong‑answer popup */}
            {showWrong && (
                <div className="fixed inset-0 bg-black/30 flex justify-center items-start pt-24 z-[60]">
                    <div
                        className="
                        bg-white rounded-lg shadow-lg
                        p-8 w-[80vw] max-w-md
                        flex flex-col justify-center items-center
                        text-center"
                    >
                        {/* new: wrong‑answer image */}
                        <img
                            src="../../public/wwong2.png"
                            alt="Incorrect answer"
                            className="w-32 h-32 mb-4"
                        />

                        <p className="mb-4 text-red-600 font-bold">Oops, try again!</p>
                        <button
                            onClick={() => setShowWrong(false)}
                            className="px-4 py-2 bg-green-100 rounded hover:bg-green-200 transition"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* right answer popup */}
            {showCorrect && (
                <div className="fixed inset-0 bg-black/30 flex justify-center items-start pt-24 z-[60]">
                    <div className="bg-white rounded-lg shadow-lg p-8 w-[80vw] max-w-md flex flex-col justify-center items-center text-center">
                        <video src="/happy_wong.mp4" autoPlay muted loop className="w-32 h-32 mb-4" />
                        <p className="mb-4 text-green-700 font-bold">Nice job!</p>
                        <button
                            onClick={() => {
                                setShowCorrect(false);
                                if (currentIndex + 1 < questions.length) {
                                    setCurrentIndex(currentIndex + 1);
                                    setShowWrong(false);
                                } else {
                                    alert("YOU FINISHED!!!!");
                                    onClose();
                                }
                            }}
                            className="px-4 py-2 bg-green-100 rounded hover:bg-green-200 transition"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default QuizModal;