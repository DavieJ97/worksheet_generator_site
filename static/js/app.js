let activeTextField = null;

document.getElementById("export")
.addEventListener("click", exportWorksheet);

document.getElementById("add-section")
    .addEventListener("click", showSectionMenu);


document.addEventListener("focusin", (event) => {

    if (!event.target.matches("input[type='text']")) {
        return;
    }

    // Ignore content inputs
    if (
        event.target.classList.contains("unscramble-word") ||
        event.target.classList.contains("translation-word") ||
        event.target.classList.contains("wordsearch-word") ||
        event.target.classList.contains("question-input")
    ) {
        activeTextField = null;
        setToolbarEnabled(false);
        return;
    }

    setToolbarEnabled(true);

    activeTextField = event.target;

    const currentSize = parseInt(
        window.getComputedStyle(activeTextField).fontSize
    );

    document.getElementById("font-size").value =
        currentSize;

});

document.getElementById("bold-btn")
    .addEventListener("click", () => {

        if (!activeTextField) return;

        activeTextField.classList.toggle("bold");

        activeTextField.dataset.bold =
            activeTextField.classList.contains("bold");
    });

document.getElementById("italic-btn")
    .addEventListener("click", () => {

        if (!activeTextField) return;

        activeTextField.classList.toggle("italic");

        activeTextField.dataset.italic =
            activeTextField.classList.contains("italic");
    });

document.getElementById("underline-btn")
    .addEventListener("click", () => {

        if (!activeTextField) return;

        activeTextField.classList.toggle("underline");

        activeTextField.dataset.underline =
            activeTextField.classList.contains("underline");
    });

document.getElementById("font-size")
    .addEventListener("change", () => {

        if (!activeTextField) return;

        const size =
            document.getElementById("font-size").value;

        activeTextField.style.fontSize =
            size + "px";

        activeTextField.dataset.fontSize = size;

    });

async function exportWorksheet() {

    const data = {

        title: document.querySelector(".title-input").value,

        headers: [],

        sections: []
    };


    // Collect headers

    document.querySelectorAll(
        ".header-options input:checked"
    ).forEach(box => {

        const label =
            box.parentElement.innerText.trim();

        data.headers.push(label);

    });


    // Collect sections

    document.querySelectorAll(".section")
        .forEach(section => {

            const type = section.dataset.type;


            // ==========================
            // UNSCRAMBLE SECTION
            // ==========================

            if (type === "unscramble") {

                const words = [];

                section.querySelectorAll(".unscramble-word")
                    .forEach(input => {

                        const word =
                            input.value.trim();

                        if (word !== "") {

                            words.push(word);

                        }

                    });

                const titleField =
                    section.querySelector(".section-title");

                const titleFormatting = {

                    bold: titleField.classList.contains("bold"),

                    italic: titleField.classList.contains("italic"),

                    underline: titleField.classList.contains("underline"),

                    font_size: parseInt(
                        titleField.style.fontSize
                    ) || 12
                };

                data.sections.push({

                    type: "unscramble",

                    title: titleField.value,

                    formatting: titleFormatting,

                    show_word_bank:
                        section.querySelector(
                            ".word-bank"
                        ).checked,

                    words: words

                });
            }


            // ==========================
            // FILL BLANK SECTION
            // ==========================

             else if (type === "fill_blank") {

                const questions = [];

                section.querySelectorAll(
                    ".question-list li"
                ).forEach(item => {

                    questions.push(
                        item.dataset.original
                    );

                });

                const titleField =
                    section.querySelector(".section-title");

                const titleFormatting = {

                    bold: titleField.classList.contains("bold"),

                    italic: titleField.classList.contains("italic"),

                    underline: titleField.classList.contains("underline"),

                    font_size: parseInt(
                        titleField.style.fontSize
                    ) || 12
                };

                data.sections.push({

                    type: "fill_blank",

                    title: titleField.value,

                    formatting: titleFormatting,

                    questions: questions

                });
            }

            else if (type === "translation") {

                const words = [];

                section.querySelectorAll(".translation-word")
                    .forEach(input => {

                        const word = input.value.trim();

                        if (word !== "") {
                            words.push(word);
                        }

                    });

                const titleField =
                    section.querySelector(".section-title");

                const titleFormatting = {

                    bold: titleField.classList.contains("bold"),

                    italic: titleField.classList.contains("italic"),

                    underline: titleField.classList.contains("underline"),

                    font_size: parseInt(
                        titleField.style.fontSize
                    ) || 12
                };


                data.sections.push({

                    type: "translation",

                    title: titleField.value,

                    formatting: titleFormatting,

                    direction: section.querySelector(
                        ".translation-direction"
                    ).value,

                    words: words

                });
            }

            // ==========================
            // WORD SEARCH SECTION
            // ========================== 
            else if (type === "word_search") {

                const words = [];

                section.querySelectorAll(".wordsearch-word")
                    .forEach(input => {

                        const word = input.value.trim();

                        if (word !== "") {
                            words.push(word);
                        }

                    });

                const titleField =
                    section.querySelector(".section-title");

                const titleFormatting = {

                    bold: titleField.classList.contains("bold"),

                    italic: titleField.classList.contains("italic"),

                    underline: titleField.classList.contains("underline"),

                    font_size: parseInt(
                        titleField.style.fontSize
                    ) || 12
                };

                data.sections.push({

                    type: "word_search",

                    title: titleField.value,

                    formatting: titleFormatting,

                    grid_size: section.querySelector(
                        ".wordsearch-size"
                    ).value,

                    difficulty: section.querySelector(
                        ".wordsearch-difficulty"
                    ).value,

                    instructions: section.querySelector(
                        ".wordsearch-instructions"
                    ).value,

                    words: words

                });
            }
        });


    // Send data to Flask

    const response = await fetch("/export", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)

    });


    const blob = await response.blob();

    const url =
        window.URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;
    a.download = "worksheet.zip";

    document.body.appendChild(a);

    a.click();

    a.remove();

}

function showSectionMenu() {

    const choice = prompt(
        "Choose a section:\n\n" +
        "1 - Unscramble Words\n" +
        "2 - Fill in the Blanks\n" +
        "3 - Translate the Words\n" +
        "4 - Word Search"
    );

    if (choice === "1") {
        addUnscrambleSection();
    }

    else if (choice === "2") {
        addFillBlankSection();
    }

    else if (choice === "3") {
        addTranslationSection();
    }

    else if (choice === "4") {
        addWordSearchSection();
    }
}

function addUnscrambleSection() {

    const container =
        document.getElementById("sections-container");


    const section = document.createElement("div");

    section.classList.add("section");
    section.dataset.type = "unscramble";


    section.innerHTML = `

        <div class="section-buttons">

            <button class="move-up">
                ↑
            </button>

            <button class="move-down">
                ↓
            </button>

            <button class="delete-section">
                Delete
            </button>

        </div>


        <input
            type="text"
            class="section-title"
            value="Unscramble the Words"
        >


        <label>

            <input
                type="checkbox"
                class="word-bank"
                checked
            >

            Show Word Bank

        </label>


        <div class="word-grid">

            ${generateWordInputs()}

        </div>

    `;


    section.querySelector(".delete-section")
        .addEventListener("click", () => {

            section.remove();

        });

    section.querySelector(".move-up")
        .addEventListener("click", () => {

            moveSectionUp(section);

        });


    section.querySelector(".move-down")
        .addEventListener("click", () => {

            moveSectionDown(section);

        });


    container.appendChild(section);
}

function generateWordInputs() {

    let html = "";

    for (let i = 0; i < 12; i++) {

        html += `
            <input
                type="text"
                class="unscramble-word"
                maxlength="12"
                placeholder="word"
            >
        `;
    }

    return html;
}

function addFillBlankSection() {

    const container =
        document.getElementById("sections-container");


    const section = document.createElement("div");

    section.classList.add("section");
    section.dataset.type = "fill_blank";


    section.innerHTML = `

        <div class="section-buttons">

            <button class="move-up">
                ↑
            </button>

            <button class="move-down">
                ↓
            </button>

            <button class="delete-section">
                Delete
            </button>

        </div>


        <input
            type="text"
            class="section-title"
            value="Fill in the Blanks"
        >


        <input
            type="text"
            class="question-input"
            placeholder="Enter sentence..."
        >


        <button class="add-question">
            Add Question
        </button>


        <h3>Questions Added:</h3>


        <ul class="question-list">

        </ul>

    `;


    // Delete section
    section.querySelector(".delete-section")
        .addEventListener("click", () => {

            section.remove();

        });

    section.querySelector(".move-up")
        .addEventListener("click", () => {

            moveSectionUp(section);

        });


    section.querySelector(".move-down")
        .addEventListener("click", () => {

            moveSectionDown(section);

        });


    // Add question button
    section.querySelector(".add-question")
        .addEventListener("click", () => {

            addQuestion(section);

        });


    container.appendChild(section);
}

function addQuestion(section) {

    const input =
        section.querySelector(".question-input");

    const list =
        section.querySelector(".question-list");


    const text = input.value.trim();

    if (text === "") {
        return;
    }


    // Replace answers with blanks
    const preview =
        text.replace(/\((.*?)\)/g, "_____");


    const item = document.createElement("li");

    item.textContent = preview;

    // Store original sentence for export later
    item.dataset.original = text;


    list.appendChild(item);

    input.value = "";
}

function addTranslationSection() {

    const container =
        document.getElementById("sections-container");

    const section = document.createElement("div");

    section.classList.add("section");
    section.dataset.type = "translation";

    section.innerHTML = `

        <div class="section-buttons">

            <button class="move-up">
                ↑
            </button>

            <button class="move-down">
                ↓
            </button>

            <button class="delete-section">
                Delete
            </button>

        </div>


        <input
            type="text"
            class="section-title"
            value="Translate the Words"
        >


        <div class="translation-options">

            <label>

                Direction:

                <select class="translation-direction">

                    <option>
                        English → Korean
                    </option>

                    <option>
                        Korean → English
                    </option>

                </select>

            </label>

        </div>


        <div class="word-grid">

            ${generateTranslationInputs()}

        </div>

    `;


    section.querySelector(".delete-section")
        .addEventListener("click", () => {

            section.remove();

        });

    section.querySelector(".move-up")
        .addEventListener("click", () => {

            moveSectionUp(section);

        });


    section.querySelector(".move-down")
        .addEventListener("click", () => {

            moveSectionDown(section);

        });


    const directionSelect =
        section.querySelector(".translation-direction");

    const titleInput =
        section.querySelector(".section-title");


    directionSelect.addEventListener("change", () => {

        titleInput.value =
            `Translate the Words (${directionSelect.value})`;

    });


    container.appendChild(section);
}

function generateTranslationInputs() {

    let html = "";

    for (let i = 0; i < 12; i++) {

        html += `

            <input
                type="text"
                class="translation-word"
                placeholder="word"
            >

        `;
    }

    return html;
}

function addWordSearchSection() {

    const container =
        document.getElementById(
            "sections-container"
        );

    const section =
        document.createElement("div");

    section.classList.add("section");

    section.dataset.type =
        "word_search";

    section.innerHTML = `

        <div class="section-buttons">

            <button class="move-up">
                ↑
            </button>

            <button class="move-down">
                ↓
            </button>

            <button class="delete-section">
                Delete
            </button>

        </div>


        <input
            type="text"
            class="section-title"
            value="Find the Words"
        >


        <div class="word-search-options">

            <label>

                Difficulty:

                <select
                    class="wordsearch-difficulty">

                    <option>
                        Beginner
                    </option>

                    <option>
                        Medium
                    </option>

                    <option>
                        Hard
                    </option>

                </select>

            </label>


            <label>

                Grid Size:

                <select
                    class="wordsearch-size">

                    <option>
                        Small (8 x 8)
                    </option>

                    <option>
                        Medium (12 x 12)
                    </option>

                    <option>
                        Large (15 x 15)
                    </option>

                    <option>
                        Extra Large (20 x 20)
                    </option>

                </select>

            </label>

        </div>


        <label>

            Instructions:

            <input
                type="text"
                class="wordsearch-instructions"
                value="The words can be ➡⬇"
            >

        </label>


        <div class="word-grid">

            ${generateWordSearchInputs()}

        </div>

    `;


    section.querySelector(".delete-section")
        .addEventListener("click", () => {

            section.remove();

        });

    section.querySelector(".move-up")
        .addEventListener("click", () => {

            moveSectionUp(section);

        });


    section.querySelector(".move-down")
        .addEventListener("click", () => {

            moveSectionDown(section);

        });


    const difficultySelect =
        section.querySelector(
            ".wordsearch-difficulty"
        );

    const instructionInput =
        section.querySelector(
            ".wordsearch-instructions"
        );


    difficultySelect.addEventListener(
        "change",
        () => {

            if (
                difficultySelect.value ===
                "Beginner"
            ) {

                instructionInput.value =
                    "The words can be ➡⬇";

            }

            else if (
                difficultySelect.value ===
                "Medium"
            ) {

                instructionInput.value =
                    "The words can be ➡⬇↗↘";

            }

            else {

                instructionInput.value =
                    "The words can be ➡⬅⬆⬇↗↘↙↖";

            }

        }
    );


    container.appendChild(section);
}

function generateWordSearchInputs() {

    let html = "";

    for (let i = 0; i < 9; i++) {

        html += `

            <input
                type="text"
                class="wordsearch-word"
                maxlength="20"
                placeholder="word"
            >

        `;
    }

    return html;
}

function moveSectionUp(section) {

    const previous =
        section.previousElementSibling;

    if (previous) {

        section.parentNode.insertBefore(
            section,
            previous
        );

    }
}

function moveSectionDown(section) {

    const next =
        section.nextElementSibling;

    if (next) {

        section.parentNode.insertBefore(
            next,
            section
        );

    }
}

function setToolbarEnabled(enabled) {

    document.getElementById("font-size").disabled =
        !enabled;

    document.getElementById("bold-btn").disabled =
        !enabled;

    document.getElementById("italic-btn").disabled =
        !enabled;

    document.getElementById("underline-btn").disabled =
        !enabled;
}