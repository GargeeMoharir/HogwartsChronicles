// chronicle.js


// ==================================================
// ELEMENTS
// ==================================================

const beginStoryButton = document.getElementById("begin-story-button");


// ==================================================
// HELPERS
// ==================================================

function getValue(object, ...paths) {
    for (const path of paths) {
        const parts = path.split(".");
        let value = object;

        for (const part of parts) {
            if (value === undefined || value === null) {
                break;
            }

            value = value[part];
        }

        if (
            value !== undefined &&
            value !== null &&
            value !== ""
        ) {
            return value;
        }
    }

    return null;
}


function formatValue(value) {

    if (value === undefined || value === null || value === "") {
        return "To be discovered";
    }

    if (Array.isArray(value)) {
        return value.join(", ");
    }

    if (typeof value === "object") {
        return Object.values(value)
            .filter(item => item !== undefined && item !== null && item !== "")
            .join(", ");
    }

    return String(value);
}


function setText(id, value) {

    const element = document.getElementById(id);

    if (!element) {
        console.warn(`Chronicle: element not found -> #${id}`);
        return false;
    }

    element.textContent = formatValue(value);

    return true;
}


function setList(id, items) {

    const element = document.getElementById(id);

    if (!element) {
        console.warn(`Chronicle: element not found -> #${id}`);
        return false;
    }

    element.innerHTML = "";

    if (!Array.isArray(items)) {

        if (typeof items === "string" && items.trim()) {
            items = [items];
        } else {
            element.textContent = "To be discovered";
            return false;
        }
    }

    const validItems = items
        .filter(item =>
            item !== undefined &&
            item !== null &&
            String(item).trim() !== ""
        );

    if (validItems.length === 0) {
        element.textContent = "To be discovered";
        return false;
    }

    validItems.forEach(item => {

        const li = document.createElement("li");

        if (typeof item === "object") {
            li.textContent = formatValue(item);
        } else {
            li.textContent = String(item);
        }

        element.appendChild(li);
    });

    return true;
}


// ==================================================
// LOAD CHARACTER
// ==================================================

async function loadCharacter() {

    let character = null;


    // --------------------------------------------------
    // 1. GENERATED CHARACTER
    // --------------------------------------------------

    const storedCharacter =
        sessionStorage.getItem("generatedCharacter");

    if (storedCharacter) {

        try {

            character = JSON.parse(storedCharacter);

            console.log(
                "Chronicle: using generated character from sessionStorage."
            );

            console.log(
                "Chronicle character:",
                character
            );

        } catch (error) {

            console.error(
                "Chronicle: failed to parse generatedCharacter.",
                error
            );
        }
    }


    // --------------------------------------------------
    // 2. TEST CHARACTER FALLBACK
    // --------------------------------------------------

    if (!character) {

        try {

            console.log(
                "Chronicle: no generated character found."
            );

            console.log(
                "Chronicle: loading test-character.json..."
            );

            const response =
                await fetch("data/test-character.json");

            if (!response.ok) {
                throw new Error(
                    `HTTP ${response.status}`
                );
            }

            character = await response.json();

            console.log(
                "Chronicle: using test character."
            );

        } catch (error) {

            console.error(
                "Chronicle: failed to load test character.",
                error
            );

            return;
        }
    }


    // --------------------------------------------------
    // 3. POPULATE PAGE
    // --------------------------------------------------

    populateChronicle(character);
}


// ==================================================
// POPULATE CHRONICLE
// ==================================================

function populateChronicle(character) {

    console.log(
        "Chronicle: beginning page population..."
    );


    // ==================================================
    // WAND
    // ==================================================

    const wand =
        character.wand ||
        character.identity?.wand ||
        {};

    setText(
        "wand-wood",
        getValue(
            wand,
            "wood",
            "woodType",
            "wandWood"
        )
    );

    setText(
        "wand-core",
        getValue(
            wand,
            "core",
            "coreType",
            "wandCore"
        )
    );

    setText(
        "wand-length",
        getValue(
            wand,
            "length",
            "wandLength"
        )
    );

    setText(
        "wand-flexibility",
        getValue(
            wand,
            "flexibility",
            "flexibilityType",
            "wandFlexibility"
        )
    );

    setText(
        "wand-description",
        getValue(
            wand,
            "description",
            "meaning",
            "personality",
            "significance"
        )
    );


    // ==================================================
    // PATRONUS
    // ==================================================

    /*
     * Patronus is intentionally TEXT ONLY.
     * No visual, SVG, animation or animal rendering.
     */

    const patronus =
        character.patronus ||
        character.protector ||
        {};

    setText(
        "patronus-animal",
        getValue(
            patronus,
            "animal",
            "form",
            "type",
            "species",
            "patronusAnimal"
        )
    );

    setText(
        "patronus-description",
        getValue(
            patronus,
            "description",
            "meaning",
            "significance",
            "personality"
        )
    );


    // ==================================================
    // PET
    // ==================================================

    const pet =
        character.pet ||
        character.familiar ||
        {};

    setText(
        "pet-type",
        getValue(
            pet,
            "type",
            "species",
            "animal",
            "kind"
        )
    );

    setText(
        "pet-name",
        getValue(
            pet,
            "name",
            "petName"
        )
    );

    setText(
        "pet-description",
        getValue(
            pet,
            "description",
            "personality",
            "relationship",
            "significance"
        )
    );


    // ==================================================
    // ROOTS / FAMILY
    // ==================================================

    const roots =
        character.roots ||
        character.family ||
        character.background ||
        {};

    setText(
        "blood-status",
        getValue(
            roots,
            "bloodStatus",
            "blood_status",
            "status",
            "blood"
        )
    );

    setText(
        "family-description",
        getValue(
            roots,
            "familyDescription",
            "family_description",
            "description",
            "family",
            "background"
        )
    );

    setText(
        "home-life",
        getValue(
            roots,
            "homeLife",
            "home_life",
            "home",
            "upbringing",
            "childhood"
        )
    );


    // ==================================================
    // RELATIONSHIPS
    // ==================================================

    const relationships =
        character.relationships ||
        character.relations ||
        {};


    // --------------------------------------------------
    // LOVE INTEREST
    // --------------------------------------------------

    const loveInterest =
        relationships.loveInterest ||
        relationships.love_interest ||
        character.loveInterest ||
        {};

    setText(
        "love-interest-name",
        getValue(
            loveInterest,
            "name",
            "character",
            "person"
        )
    );

    setText(
        "love-interest-description",
        getValue(
            loveInterest,
            "description",
            "relationship",
            "dynamic",
            "connection"
        )
    );


    // --------------------------------------------------
    // BEST FRIEND
    // --------------------------------------------------

    const bestFriend =
        relationships.bestFriend ||
        relationships.best_friend ||
        character.bestFriend ||
        {};

    setText(
        "best-friend-name",
        getValue(
            bestFriend,
            "name",
            "character",
            "person"
        )
    );

    setText(
        "best-friend-description",
        getValue(
            bestFriend,
            "description",
            "relationship",
            "dynamic",
            "connection"
        )
    );


    // --------------------------------------------------
    // FRIEND GROUP
    // --------------------------------------------------

    const friendGroup =
        relationships.friendGroup ||
        relationships.friend_group ||
        relationships.friends ||
        character.friendGroup ||
        character.friends ||
        [];

    setList(
        "friend-group-list",
        friendGroup
    );


    // --------------------------------------------------
    // RIVAL
    // --------------------------------------------------

    const rival =
        relationships.rival ||
        character.rival ||
        {};

    setText(
        "rival-name",
        getValue(
            rival,
            "name",
            "character",
            "person"
        )
    );

    setText(
        "rival-description",
        getValue(
            rival,
            "description",
            "relationship",
            "dynamic",
            "conflict"
        )
    );


    // ==================================================
    // HOGWARTS LIFE
    // ==================================================

    const hogwarts =
        character.hogwartsLife ||
        character.schoolLife ||
        character.school_life ||
        {};


    setText(
        "favourite-subject",
        getValue(
            hogwarts,
            "favouriteSubject",
            "favoriteSubject",
            "favourite_subject",
            "favorite_subject",
            "subject"
        )
    );

    setText(
        "favourite-professor",
        getValue(
            hogwarts,
            "favouriteProfessor",
            "favoriteProfessor",
            "favourite_professor",
            "favorite_professor",
            "professor"
        )
    );

    setText(
        "natural-talent",
        getValue(
            hogwarts,
            "naturalTalent",
            "natural_talent",
            "talent",
            "strength"
        )
    );

    setText(
        "hogwarts-reputation",
        getValue(
            hogwarts,
            "reputation",
            "hogwartsReputation",
            "schoolReputation",
            "reputationAtHogwarts"
        )
    );


    // ==================================================
    // STORY HOOKS
    // ==================================================

    const story =
        character.story ||
        character.storyHooks ||
        character.story_hooks ||
        {};


    setText(
        "personal-desire",
        getValue(
            story,
            "personalDesire",
            "personal_desire",
            "desire",
            "goal",
            "want"
        )
    );

    setText(
        "vulnerability",
        getValue(
            story,
            "vulnerability",
            "weakness",
            "innerConflict",
            "inner_conflict"
        )
    );

    setText(
        "defining-hook",
        getValue(
            story,
            "definingHook",
            "defining_hook",
            "hook",
            "storyHook",
            "story_hook"
        )
    );


    // ==================================================
    // EXTRA CHARACTER INFORMATION
    // ==================================================

    /*
     * These checks allow the JS to work with additional
     * fields if we add them to the HTML later.
     */


    // Character identity
    const identity =
        character.identity ||
        {};

    if (document.getElementById("character-name")) {

        setText(
            "character-name",
            getValue(
                identity,
                "name"
            )
        );
    }


    if (document.getElementById("character-era")) {

        const era =
            getValue(
                identity,
                "era"
            );

        const eraNames = {
            Marauders: "THE MARAUDERS ERA",
            Canon: "THE ORIGINAL ERA",
            "Next Generation": "THE NEXT GENERATION"
        };

        setText(
            "character-era",
            eraNames[era] || era
        );
    }


    // ==================================================
    // FINAL LOG
    // ==================================================

    console.log(
        "Chronicle: all available character data processed."
    );

    console.log(
        "Chronicle: page population complete."
    );
}


// ==================================================
// BEGIN STORY
// ==================================================

if (beginStoryButton) {

    beginStoryButton.addEventListener(
        "click",
        () => {

            console.log(
                "Chronicle: Begin your story clicked."
            );

            window.location.href = "book.html";
        }
    );

} else {

    console.warn(
        "Chronicle: #begin-story-button was not found."
    );
}


// ==================================================
// START
// ==================================================

loadCharacter();