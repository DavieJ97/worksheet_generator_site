let activeTextField = null;

document.addEventListener("focusin", (event) => {

    if (event.target.matches("input[type='text']")) {
        activeTextField = event.target;
    }

});

document.getElementById("bold-btn")
    .addEventListener("click", () => {

        if (!activeTextField) return;

        activeTextField.classList.toggle("bold");
});

function addUnscrambleSection() {

}

function addFillBlankSection() {

}