// ============================================================
// THE HOGWARTS CHRONICLE — BOOK.JS
// LIVE STORY GENERATION
// ============================================================

let currentYear = 1;
let storyData = null;
let characterData = null;

const yearNames = [
    "The Beginning",
    "Discovery",
    "Change",
    "The Turning Point",
    "Pressure",
    "Consequences",
    "The Conclusion"
];

// ============================================================
// DOM ELEMENTS
// ============================================================

const characterNameElement = document.getElementById("character-name");

const characterIntroductionElement = document.getElementById(
    "character-introduction"
);

const chapterYearElement = document.getElementById("chapter-year");
const chapterTitleElement = document.getElementById("chapter-title");
const chapterSubtitleElement = document.getElementById("chapter-subtitle");
const chapterLocationElement = document.getElementById("chapter-location");
const chapterTimeElement = document.getElementById("chapter-time");
const chapterContentElement = document.getElementById("chapter-content");

const chapterProgressElement = document.getElementById("chapter-progress");

const previousYearButton = document.getElementById("previous-year");
const nextYearButton = document.getElementById("next-year");

const continueReadingButton = document.getElementById("continue-reading");

const yearButtons = document.querySelectorAll(".year-button");

// ============================================================
// LOADING AND ERROR DISPLAY
// ============================================================

function showLoading() {
    if (chapterTitleElement) {
        chapterTitleElement.textContent = "Writing Your Chronicle...";
    }

    if (chapterSubtitleElement) {
        chapterSubtitleElement.textContent =
            "The pages of your Hogwarts story are being written.";
    }

    if (chapterContentElement) {
        chapterContentElement.replaceChildren();

        const paragraph = document.createElement("p");

        paragraph.textContent =
            "Your seven-year journey is being woven together. " +
            "This may take a little while.";

        chapterContentElement.appendChild(paragraph);
    }

    if (chapterProgressElement) {
        chapterProgressElement.textContent = "Preparing your story...";
    }
}

function showError(message) {
    if (chapterTitleElement) {
        chapterTitleElement.textContent = "Your Chronicle Awaits";
    }

    if (chapterSubtitleElement) {
        chapterSubtitleElement.textContent =
            "Something interrupted the writing of your story.";
    }

    if (chapterContentElement) {
        chapterContentElement.replaceChildren();

        const paragraph = document.createElement("p");
        paragraph.textContent = message;

        chapterContentElement.appendChild(paragraph);

        const retryButton = document.createElement("button");

        retryButton.type = "button";
        retryButton.textContent = "Try Again";
        retryButton.addEventListener("click", () => {
            generateStory(true);
        });

        chapterContentElement.appendChild(retryButton);
    }
}

// ============================================================
// LOAD CHARACTER PROFILE
// ============================================================

async function loadCharacter() {
    const savedCharacter = sessionStorage.getItem("generatedCharacter");

    if (savedCharacter) {
        characterData = JSON.parse(savedCharacter);
    } else {
        // Fallback for development and testing.
        // This does not call Gemini.

        const response = await fetch("data/test-character.json");

        if (!response.ok) {
            throw new Error(
                "Could not load your character profile. " +
                "Make sure data/test-character.json exists."
            );
        }

        characterData = await response.json();

        sessionStorage.setItem(
            "generatedCharacter",
            JSON.stringify(characterData)
        );
    }

    const name =
        characterData?.identity?.name || "Your Character";

    const era =
        characterData?.identity?.era || "The Wizarding World";

    const house =
        characterData?.identity?.house || "Hogwarts";

    if (characterNameElement) {
        characterNameElement.textContent = name;
    }

    if (characterIntroductionElement) {
        characterIntroductionElement.textContent =
            `Your journey through ${era}, as a member of ${house}.`;
    }

    return characterData;
}

// ============================================================
// VALIDATE STORY
// ============================================================

function validateStory(story) {
    if (!story || !Array.isArray(story.chapters)) {
        throw new Error(
            "The server returned an invalid story structure."
        );
    }

    if (story.chapters.length !== 7) {
        throw new Error(
            "The generated story does not contain all seven years."
        );
    }

    for (let year = 1; year <= 7; year++) {
        const chapter = story.chapters.find(
            item => Number(item.year) === year
        );

        if (
            !chapter ||
            !Array.isArray(chapter.narrative) ||
            chapter.narrative.length === 0
        ) {
            throw new Error(
                `The story is incomplete: Year ${year} is missing.`
            );
        }
    }
}

// ============================================================
// GENERATE OR LOAD STORY
// ============================================================

async function generateStory(forceRegenerate = false) {
    try {
        showLoading();

        const character = await loadCharacter();

        // Reuse a previously generated story unless the user retries.
        const cachedStory = sessionStorage.getItem("generatedStory");

        if (cachedStory && !forceRegenerate) {
            try {
                const parsedStory = JSON.parse(cachedStory);

                validateStory(parsedStory);

                if (
                    parsedStory.characterName === character.identity.name &&
                    parsedStory.era === character.identity.era
                ) {
                    storyData = parsedStory;
                    renderYear(1);
                    return;
                }
            } catch (cacheError) {
                console.warn(
                    "Cached story is invalid. Generating a new story.",
                    cacheError
                );

                sessionStorage.removeItem("generatedStory");
            }
        }

        // ----------------------------------------------------
        // CALL THE BACKEND STORY ENDPOINT
        // ----------------------------------------------------

        const response = await fetch(
            "http://localhost:3000/api/generate-story",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    character: character
                })
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.story) {
            throw new Error(
                result.error || "The story-generation request failed."
            );
        }

        // ----------------------------------------------------
        // VALIDATE AND CACHE THE STORY
        // ----------------------------------------------------

        validateStory(result.story);

        if (
            result.story.characterName !== character.identity.name ||
            result.story.era !== character.identity.era
        ) {
            throw new Error(
                "The returned story does not match your character profile."
            );
        }

        storyData = result.story;

        sessionStorage.setItem(
            "generatedStory",
            JSON.stringify(storyData)
        );

        if (storyData.title) {
            document.title =
                `${storyData.title} | The Hogwarts Chronicle`;
        }

        renderYear(1);

    } catch (error) {
        console.error("Story generation error:", error);

        showError(
            error.message ||
            "Your story could not be generated. Please try again."
        );
    }
}

// ============================================================
// RENDER SELECTED YEAR
// ============================================================

function renderYear(year) {
    if (!storyData || year < 1 || year > 7) {
        return;
    }

    const chapter = storyData.chapters.find(
        item => Number(item.year) === year
    );

    if (!chapter) {
        console.error(`Chapter for Year ${year} was not found.`);
        return;
    }

    currentYear = year;

    // --------------------------------------------------------
    // CHAPTER DETAILS
    // --------------------------------------------------------

    if (chapterYearElement) {
        chapterYearElement.textContent = `YEAR ${year}`;
    }

    if (chapterTitleElement) {
        chapterTitleElement.textContent =
            chapter.title || yearNames[year - 1];
    }

    if (chapterSubtitleElement) {
        chapterSubtitleElement.textContent =
            chapter.subtitle || "";
    }

    if (chapterLocationElement) {
        chapterLocationElement.textContent =
            chapter.location || "Hogwarts";
    }

    if (chapterTimeElement) {
        chapterTimeElement.textContent =
            chapter.timePeriod || "";
    }

    // --------------------------------------------------------
    // NARRATIVE PARAGRAPHS
    // --------------------------------------------------------

    if (chapterContentElement) {
        chapterContentElement.replaceChildren();

        chapter.narrative.forEach(text => {
            const paragraph = document.createElement("p");

            paragraph.textContent = text;

            chapterContentElement.appendChild(paragraph);
        });
    }

    // --------------------------------------------------------
    // YEAR BUTTONS
    // --------------------------------------------------------

    yearButtons.forEach(button => {
        const buttonYear = Number(button.dataset.year);
        const isActive = buttonYear === currentYear;

        button.classList.toggle("active", isActive);

        if (isActive) {
            button.setAttribute("aria-current", "true");
        } else {
            button.removeAttribute("aria-current");
        }
    });

    // --------------------------------------------------------
    // PROGRESS
    // --------------------------------------------------------

    if (chapterProgressElement) {
        chapterProgressElement.textContent =
            `Year ${currentYear} of 7`;
    }

    // --------------------------------------------------------
    // NAVIGATION BUTTON STATES
    // --------------------------------------------------------

    if (previousYearButton) {
        previousYearButton.disabled = currentYear === 1;
    }

    if (nextYearButton) {
        nextYearButton.disabled = currentYear === 7;
    }

    if (continueReadingButton) {
        continueReadingButton.textContent =
            currentYear === 7
                ? "Return to Year One"
                : "Continue Reading";
    }
}

// ============================================================
// PREVIOUS YEAR
// ============================================================

if (previousYearButton) {
    previousYearButton.addEventListener("click", () => {
        if (currentYear > 1) {
            renderYear(currentYear - 1);
        }
    });
}

// ============================================================
// NEXT YEAR
// ============================================================

if (nextYearButton) {
    nextYearButton.addEventListener("click", () => {
        if (currentYear < 7) {
            renderYear(currentYear + 1);
        }
    });
}

// ============================================================
// DIRECT YEAR NAVIGATION
// ============================================================

yearButtons.forEach(button => {
    button.addEventListener("click", () => {
        renderYear(Number(button.dataset.year));
    });
});

// ============================================================
// CONTINUE READING
// ============================================================

if (continueReadingButton) {
    continueReadingButton.addEventListener("click", () => {
        renderYear(currentYear < 7 ? currentYear + 1 : 1);

        if (chapterTitleElement) {
            chapterTitleElement.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    });
}

// ============================================================
// INITIALISE BOOK PAGE
// ============================================================

generateStory();