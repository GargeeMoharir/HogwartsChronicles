    let questions = [];
    let currentQuestion = 0;
    let answers = [];
    let selectedOption = null;

    // Get the elements from the quiz page
    const questionNumber = document.getElementById("question-number");
    const questionTotal = document.getElementById("question-total");
    const progressFill = document.getElementById("progress-fill");
    const questionText = document.getElementById("question-text");
    const questionImage = document.getElementById("question-image");
    const optionsContainer = document.getElementById("options-container");
    const previousButton = document.getElementById("previous-button");
    const nextButton = document.getElementById("next-button");
    const customAnswerContainer = document.getElementById("custom-answer-container");
    const customAnswerInput = document.getElementById("custom-answer-input");


    // Load the questions from the JSON file
    fetch("data/data.json")
        .then(response => response.json())
        .then(data => {

            questions = data.questions;

            console.log("Questions loaded:", questions);

            // Display the first question
            displayQuestion(0);

        })
        .catch(error => {
            console.error("Could not load questions:", error);
        });


    // Display a question
    function displayQuestion(index) {

        const question = questions[index];

        // Check if this question already has an answer
        const savedAnswer = answers[index];

        if (savedAnswer) {
            selectedOption = question.options.find(option => option.id === savedAnswer.optionId);
        } else {
            selectedOption = null;
        }

        // Reset custom answer input
        customAnswerInput.value = "";

        // Show/hide custom input
        if (
            selectedOption &&
            selectedOption.text === "Something else..." &&
            !savedAnswer?.customAnswer
        ) {
            customAnswerContainer.classList.remove("hidden");
        } else {
            customAnswerContainer.classList.add("hidden");
        }

        // Restore previously typed custom answer
        if (savedAnswer?.customAnswer) {
            customAnswerInput.value = savedAnswer.customAnswer;
        }


        // Question number
        questionNumber.textContent =
            `Question ${String(question.id).padStart(2, "0")}`;

        // Total questions
        questionTotal.textContent = questions.length;

        // Progress bar
        const progress = ((index + 1) / questions.length) * 100;

        progressFill.style.width = `${progress}%`;

        // Question text
        questionText.textContent = question.question;

        // Question image
        questionImage.src = question.image;
        questionImage.alt = question.question;

        // Clear existing options
        optionsContainer.innerHTML = "";


        // Create options
        question.options.forEach(option => {

            const button = document.createElement("button");

            button.className =
                "glass-panel border border-outline-variant/50 hover:border-primary/80 rounded-DEFAULT p-6 text-left group transition-all duration-300 glow-hover relative overflow-hidden flex items-center justify-between";


            const displayText =
                selectedOption &&
                selectedOption.id === option.id &&
                option.text === "Something else..." &&
                answers[index]?.customAnswer
                    ? answers[index].customAnswer
                    : option.text;

            button.innerHTML = `
                <span class="font-body-lg text-body-lg text-on-surface-variant group-hover:text-primary transition-colors z-10 tracking-wide">
                    ${displayText}
                </span>

                <div class="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            `;


            // Restore selected state if this option was previously selected
            if (selectedOption && selectedOption.id === option.id) {

                button.classList.add(
                    "border-primary",
                    "bg-primary/10",
                    "shadow-[0_0_20px_rgba(233,193,118,0.25)]"
                );

            }


            // When this option is clicked
            button.addEventListener("click", () => {

                // Remove selected state from all options
                const allButtons =
                    optionsContainer.querySelectorAll("button");

                allButtons.forEach(btn => {

                    btn.classList.remove(
                        "border-primary",
                        "bg-primary/10",
                        "shadow-[0_0_20px_rgba(233,193,118,0.25)]"
                    );

                });


                // Add selected state to this option
                button.classList.add(
                    "border-primary",
                    "bg-primary/10",
                    "shadow-[0_0_20px_rgba(233,193,118,0.25)]"
                );


                // Remember selected option
                selectedOption = option;


                // Save / update the answer for the current question
                answers[currentQuestion] = {

                    questionId: questions[currentQuestion].id,

                    optionId: selectedOption.id,

                    text: selectedOption.text === "Something else..."
                        ? customAnswerInput.value.trim()
                        : selectedOption.text,

                    customAnswer: selectedOption.text === "Something else..."
                        ? customAnswerInput.value.trim()
                        : "",

                    signals: selectedOption.signals || {},

                    story: selectedOption.story || null

                };

                if (option.text === "Something else...") {
                    customAnswerContainer.classList.remove("hidden");
                    customAnswerInput.focus();
                } else {
                    customAnswerContainer.classList.add("hidden");
                    customAnswerInput.value = "";
                }   

                // Update Next button
                updateNextButton();

                console.log("Selected:", selectedOption);

            });


            optionsContainer.appendChild(button);

        });

        // Custom answer input
        customAnswerInput.addEventListener("input", () => {

            // Only do something if "Something else..." is selected
            if (!selectedOption || selectedOption.text !== "Something else...") {
                return;
            }

            const customText = customAnswerInput.value.trim();

            // Save the custom answer immediately
            answers[currentQuestion] = {

                questionId: questions[currentQuestion].id,

                optionId: selectedOption.id,

                text: customText,

                customAnswer: customText,

                signals: selectedOption.signals || {},

                story: selectedOption.story || null

            };

            // Change the visible selected option text
            const selectedButton =
                optionsContainer.querySelector(".border-primary");

            if (selectedButton) {

                const textSpan = selectedButton.querySelector("span");

                textSpan.textContent =
                    customText || "Something else...";

            }

            console.log("Custom answer saved:", answers);

        });


        // Update navigation buttons
        updateNextButton();

    }


    // NEXT BUTTON
    nextButton.addEventListener("click", async () => {

        // Don't move forward without an answer
        if (!selectedOption) {
            return;
        }

        console.log("Answers:", answers);


        // Move exactly ONE question forward
        if (currentQuestion < questions.length - 1) {

            currentQuestion++;

            displayQuestion(currentQuestion);

        } else {
    console.log("Quiz complete!");
    console.log("Final answers:", answers);

    const signalScores = calculateSignalScores();
    console.log("Signal Scores:", signalScores);

    const houseScores = calculateHouseScores(signalScores);
    console.log("House Scores:", houseScores);

    const houseResult = determineHouse(houseScores);

    sessionStorage.setItem(
        "houseResult",
        JSON.stringify(houseResult)
    );

    console.log("Sorting Hat Result:", houseResult);

    const houseClassification = classifyHouseResult(
        houseResult.margin,
        houseResult.score
    );

    console.log("House Classification:", houseClassification);

    console.log(
        `Predicted House: ${houseResult.house} (${houseClassification.type})`
    );

    // ========================================
    // GENERATE CHARACTER WITH GEMINI
    // ========================================

    try {
        console.log("Sending character profile to Gemini...");

        const response = await fetch(
            "http://localhost:3000/api/generate-character",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    house: houseResult.house,
                    signals: signalScores,
                    answers: answers
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(
                data.error || "Gemini character generation failed."
            );
        }

        console.log("Gemini character:", data.character);

        // Log the new identity information separately
        console.log(
            "Generated Name:",
            data.character.identity.name
        );

        console.log(
            "Generated Era:",
            data.character.identity.era
        );

        // Save the complete generated character
        sessionStorage.setItem(
            "generatedCharacter",
            JSON.stringify(data.character)
        );

        // Continue to the reveal
        window.location.href = "calculating.html";

    } catch (error) {
        console.error("Character generation error:", error);

        alert(
            "Something went wrong while creating your character. " +
            "Please make sure the Hogwarts Chronicle server is running."
        );
    }
   //window.location.href = "calculating.html"
}

    });


    // UPDATE NAVIGATION BUTTONS
    function updateNextButton() {

        // Next button
        if (selectedOption) {

            nextButton.disabled = false;

            nextButton.classList.remove(
                "opacity-30",
                "cursor-not-allowed"
            );

            nextButton.classList.add(
                "hover:shadow-[0_0_15px_rgba(233,193,118,0.3)]",
                "active:scale-98"
            );

        } else {

            nextButton.disabled = true;

            nextButton.classList.add(
                "opacity-30",
                "cursor-not-allowed"
            );

            nextButton.classList.remove(
                "hover:shadow-[0_0_15px_rgba(233,193,118,0.3)]",
                "active:scale-98"
            );

        }


        // Previous button
        previousButton.disabled = currentQuestion === 0;

    }


    // PREVIOUS BUTTON
    previousButton.addEventListener("click", () => {

        // Don't go before Question 1
        if (currentQuestion > 0) {

            currentQuestion--;

            displayQuestion(currentQuestion);

        }

    });

    function calculateSignalScores() {
        const signalScores = {};

        answers.forEach(answer => {
            if (!answer || !answer.signals) return;

            Object.entries(answer.signals).forEach(([signal, value]) => {
                if (!signalScores[signal]) {
                    signalScores[signal] = 0;
                }

                signalScores[signal] += value;
            });
        });

        return signalScores;
    }

    const HOUSE_WEIGHTS = {
    Gryffindor: {
        courage: 3,
        determination: 3,
        riskTaking: 3,
        justice: 3,
        confidence: 2,
        loyalty: 2,
        independence: 2,
        adventure: 2,
        ruleFlexibility: 2,
        resilience: 2,
        socialConfidence: 1,
        teamwork: 1,
        empathy: 1
    },

    Ravenclaw: {
        curiosity: 3,
        knowledge: 3,
        criticalThinking: 3,
        observation: 3,
        independence: 2,
        creativity: 2,
        openness: 2,
        individuality: 2,
        complexity: 2,
        intuition: 1,
        preparedness: 1,
        practicality: 1
    },

    Hufflepuff: {
        loyalty: 3,
        empathy: 3,
        compassion: 3,
        patience: 3,
        belonging: 2,
        teamwork: 2,
        emotionalDepth: 2,
        responsibility: 2,
        hope: 2,
        resilience: 1,
        thoughtfulness: 1,
        security: 1
    },

    Slytherin: {
        ambition: 3,
        determination: 3,
        resourcefulness: 3,
        confidence: 2,
        independence: 2,
        preparedness: 2,
        socialAwareness: 2,
        competition: 2,
        caution: 2,
        practicality: 2,
        ruleFlexibility: 2,
        privacy: 1,
        boundaries: 1,
        adaptability: 1
    }
};

function calculateHouseScores(signalScores) {
    const houseScores = {};

    Object.entries(HOUSE_WEIGHTS).forEach(([house, weights]) => {
        let score = 0;

        Object.entries(weights).forEach(([signal, weight]) => {
            const signalValue = signalScores[signal] || 0;
            score += signalValue * weight;
        });

        houseScores[house] = score;
    });

    return houseScores;
}

function determineHouse(houseScores) {
    const sortedHouses = Object.entries(houseScores)
        .sort((a, b) => b[1] - a[1]);

    const first = sortedHouses[0];
    const second = sortedHouses[1];

    const winningHouse = first[0];
    const winningScore = first[1];
    const secondScore = second[1];

    const margin = winningScore - secondScore;

    return {
        house: winningHouse,
        score: winningScore,
        secondPlace: second[0],
        secondScore: secondScore,
        margin: margin
    };
}

function classifyHouseResult(margin, winningScore) {

    const marginPercentage = winningScore === 0

        ? 0

        : (margin / winningScore) * 100;

    let type;

    if (marginPercentage <= 5) {

        type = "hatstall";

    } else if (marginPercentage <= 15) {

        type = "close";

    } else {

        type = "clear";

    }

    return {

        type: type,

        marginPercentage: Number(marginPercentage.toFixed(2))

    };

}