// =========================================================
// THE HOGWARTS CHRONICLE
// NAME + ERA REVEAL
// =========================================================

const characterName = document.getElementById("character-name");
const characterEra = document.getElementById("character-era");

const nameReveal = document.getElementById("name-reveal");
const eraReveal = document.getElementById("era-reveal");

const identityContinue = document.getElementById("identity-continue");
const continueCharacterButton = document.getElementById(
    "continue-character-button"
);


// =========================================================
// LOAD GENERATED CHARACTER
// =========================================================

// =========================================================
// LOAD CHARACTER
// =========================================================

async function loadCharacter() {

    let character = null;

    // First: use the real Gemini-generated character
    const storedCharacter =
        sessionStorage.getItem("generatedCharacter");

    if (storedCharacter) {

        try {

            character = JSON.parse(storedCharacter);

            console.log(
                "Using Gemini-generated character:",
                character
            );

        } catch (error) {

            console.error(
                "Could not parse stored character:",
                error
            );

        }

    }


    // Second: fall back to test character
    if (!character) {

        try {

            console.log(
                "No generated character found. Loading test character..."
            );

            const response =
                await fetch("data/test-character.json");

            if (!response.ok) {
                throw new Error(
                    `Could not load test-character.json (${response.status})`
                );
            }

            character = await response.json();

            console.log(
                "Using test character:",
                character
            );

        } catch (error) {

            console.error(
                "Could not load test character:",
                error
            );

            characterName.textContent = "Unknown";

            return;

        }

    }


    // =====================================================
    // EXTRACT IDENTITY
    // =====================================================

    const name = character?.identity?.name;
    const era = character?.identity?.era;


    // =====================================================
    // NAME
    // =====================================================

    characterName.textContent =
        name || "Unknown";


    // =====================================================
    // ERA
    // =====================================================

    const eraNames = {

        Marauders:
            "THE MARAUDERS ERA",

        Canon:
            "THE ORIGINAL ERA",

        "Next Generation":
            "THE NEXT GENERATION"

    };

    characterEra.textContent =
        eraNames[era] || era || "AN UNKNOWN ERA";


    console.log("Identity name:", name);
    console.log("Identity era:", era);


    // =====================================================
    // REVEAL SEQUENCE
    // =====================================================

    // =====================================================
// REVEAL SEQUENCE
// =====================================================

// Let the name appear
setTimeout(() => {

    nameReveal.classList.add("name-visible");

}, 1200);


// Start fading the name out
setTimeout(() => {

    nameReveal.classList.add("name-exit");

}, 4800);


// Bring in the era shortly after the name disappears
setTimeout(() => {

    nameReveal.classList.add("hidden");

    eraReveal.classList.remove("hidden");

}, 5500);


// Show continue button shortly after era appears
setTimeout(() => {

    identityContinue.classList.remove("hidden");

}, 7200);

}

// =========================================================
// CONTINUE TO CHARACTER PAGE
// =========================================================

if (continueCharacterButton) {

    continueCharacterButton.addEventListener("click", () => {

        window.location.href = "character.html";

    });

}


// =========================================================
// START
// =========================================================

loadCharacter();