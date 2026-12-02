const houseName = document.getElementById("house-name");
const houseEmblemImage = document.getElementById("house-emblem-image");

const savedHouseResult = sessionStorage.getItem("houseResult");

if (savedHouseResult) {
    const houseResult = JSON.parse(savedHouseResult);

    houseName.textContent = houseResult.house;

    const houseEmblems = {
        Gryffindor: "assets/images/gryffindor.png",
        Hufflepuff: "assets/images/hufflepuff.png",
        Ravenclaw: "assets/images/ravenclaw.png",
        Slytherin: "assets/images/slytherin.png"
    };

    if (houseEmblemImage && houseEmblems[houseResult.house]) {
        houseEmblemImage.src = houseEmblems[houseResult.house];
        houseEmblemImage.alt = `${houseResult.house} house emblem`;
    }

    console.log("Loaded House Result:", houseResult);
} else {
    console.log("No House Result found.");
}

const continueCharacterButton = document.getElementById(
    "continue-character-button"
);

if (continueCharacterButton) {
    continueCharacterButton.addEventListener("click", () => {
        window.location.href = "identity.html";
    });
}