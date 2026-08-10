// ============================================================
// InfoLens - Main JavaScript
// ============================================================


// ============================================================
// EXAMPLE CLAIMS
// ============================================================

const examples = [

    "Scientists have discovered that humans only use 10% of their brain, and unlocking the remaining 90% can dramatically increase intelligence.",

    "A viral social media post claims that drinking coffee every day makes people live 20 years longer.",

    "A new technology company has developed a device that can charge any smartphone to 100% in less than 30 seconds."

];


// ============================================================
// DOM ELEMENTS
// ============================================================

const messageInput =
    document.getElementById("messageInput");

const messages =
    document.getElementById("messages");

const welcome =
    document.getElementById("welcome");

const loading =
    document.getElementById("loading");

const sendButton =
    document.getElementById("sendButton");

const counter =
    document.getElementById("counter");


// ============================================================
// INITIALIZE
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        updateCounter();

        loadHistory();

        loadTheme();

    }
);


// ============================================================
// COUNTER
// ============================================================

function updateCounter() {

    if (!messageInput || !counter) {
        return;
    }

    counter.textContent =
        `${messageInput.value.length} / 15000`;

}


// ============================================================
// KEYBOARD
// ============================================================

function handleKey(event) {

    if (
        event.key === "Enter" &&
        !event.shiftKey
    ) {

        event.preventDefault();

        analyzeNews();

    }

}


// ============================================================
// EXAMPLE
// ============================================================

function useExample(index) {

    if (!messageInput) {
        return;
    }

    messageInput.value =
        examples[index] || "";

    updateCounter();

    messageInput.focus();

}


// ============================================================
// NEW ANALYSIS
// ============================================================

function newAnalysis() {

    closeHistory();

    closeAbout();

    if (welcome) {

        welcome.style.display = "block";

    }

    if (messages) {

        messages.innerHTML = "";

    }

    if (messageInput) {

        messageInput.value = "";

        messageInput.focus();

    }

    updateCounter();

    setActiveMenu("Fake News Detector");

    scrollTop();

}


// ============================================================
// SHOW DETECTOR
// ============================================================

function showDetector() {

    closeHistory();

    closeAbout();

    if (welcome) {

        welcome.style.display = "block";

    }

    setActiveMenu("Fake News Detector");

    scrollTop();

}


// ============================================================
// SET ACTIVE MENU
// ============================================================

function setActiveMenu(name) {

    const menuItems =
        document.querySelectorAll(".menu-item");

    menuItems.forEach(
        item => item.classList.remove("active")
    );

    menuItems.forEach(
        item => {

            if (
                item.innerText
                    .toLowerCase()
                    .includes(name.toLowerCase())
            ) {

                item.classList.add("active");

            }

        }
    );

}


// ============================================================
// ANALYZE NEWS
// ============================================================

async function analyzeNews() {

    if (!messageInput) {
        return;
    }

    const text =
        messageInput.value.trim();


    if (!text) {

        showTemporaryMessage(
            "Please enter a news claim or article first."
        );

        messageInput.focus();

        return;

    }


    if (text.length > 15000) {

        showTemporaryMessage(
            "Your input is too long. Please keep it under 15,000 characters."
        );

        return;

    }


    // Hide welcome screen

    if (welcome) {

        welcome.style.display = "none";

    }


    // Add user message

    addUserMessage(text);


    // Clear input

    messageInput.value = "";

    updateCounter();


    // Loading

    showLoading(true);


    if (sendButton) {

        sendButton.disabled = true;

    }


    try {

        const response =
            await fetch("/analyze", {

                method: "POST",

                headers: {

                    "Content-Type":
                        "application/json"

                },

                body: JSON.stringify({

                    message: text

                })

            });


        const data =
            await response.json();


        if (!response.ok || !data.success) {

            throw new Error(
                data.error ||
                "Analysis could not be completed."
            );

        }


        addAnalysisResult(
            data.result
        );


        saveHistory(
            text,
            data.result
        );


    } catch (error) {

        console.error(
            "Analysis error:",
            error
        );


        addErrorMessage(
            error.message ||
            "Something went wrong while analyzing the news."
        );

    } finally {

        showLoading(false);

        if (sendButton) {

            sendButton.disabled = false;

        }

    }

}


// ============================================================
// USER MESSAGE
// ============================================================

function addUserMessage(text) {

    if (!messages) {
        return;
    }


    const wrapper =
        document.createElement("div");

    wrapper.className =
        "user-message";


    const bubble =
        document.createElement("div");

    bubble.className =
        "user-bubble";


    bubble.textContent =
        text;


    wrapper.appendChild(bubble);

    messages.appendChild(wrapper);


    scrollBottom();

}


// ============================================================
// ANALYSIS RESULT
// ============================================================

function addAnalysisResult(result) {

    if (!messages) {
        return;
    }


    const wrapper =
        document.createElement("div");

    wrapper.className =
        "analysis-wrapper";


    const verdictClass =
        getVerdictClass(result.verdict);


    const confidence =
        Number(result.confidence) || 0;


    const warningSigns =
        formatList(result.warning_signs);


    const verification =
        formatList(result.verification);


    const evidenceFor =
        formatList(result.evidence_for);


    const evidenceAgainst =
        formatList(result.evidence_against);


    wrapper.innerHTML = `

        <div class="analysis-card">


            <!-- HEADER -->

            <div class="analysis-header">


                <div class="analysis-title">

                    <div class="robot-icon">

                        <i class="fa-solid fa-robot"></i>

                    </div>


                    <div>

                        <small>
                            INFOLENS AI ANALYSIS
                        </small>

                        <strong>
                            Credibility Assessment
                        </strong>

                    </div>

                </div>


                <div class="verdict ${verdictClass}">

                    ${escapeHtml(
        result.verdict || "Uncertain"
    )}

                </div>

            </div>



            <!-- BODY -->

            <div class="analysis-body">


                <!-- CONFIDENCE -->

                <div class="confidence">

                    <div class="confidence-label">

                        CONFIDENCE SCORE

                    </div>


                    <div class="confidence-score">

                        ${confidence}%

                    </div>


                    <div class="progress">

                        <div
                            class="progress-bar"
                            style="width:${confidence}%"
                        ></div>

                    </div>

                </div>



                <!-- DETAILS -->

                <div class="analysis-details">


                    <!-- CLAIM -->

                    <div class="detail-section">

                        <div class="detail-label">

                            MAIN CLAIM

                        </div>


                        <p>

                            ${escapeHtml(
        result.claim
    )}

                        </p>

                    </div>



                    <!-- SUMMARY -->

                    <div class="detail-section">

                        <div class="detail-label">

                            AI ASSESSMENT

                        </div>


                        <p>

                            ${escapeHtml(
        result.summary
    )}

                        </p>

                    </div>



                    <!-- REASONING -->

                    <div class="detail-section">

                        <div class="detail-label">

                            WHY?

                        </div>


                        <p>

                            ${escapeHtml(
        result.reasoning
    )}

                        </p>

                    </div>



                    <!-- WHY QUESTIONABLE -->

                    <div class="detail-section">

                        <div class="detail-label">

                            WHY THIS CLAIM MAY BE QUESTIONABLE

                        </div>


                        <p>

                            ${escapeHtml(
        result.why_questionable
    )}

                        </p>

                    </div>



                    <!-- EVIDENCE -->

                    <div class="detail-section">

                        <div class="detail-label">

                            EVIDENCE ASSESSMENT

                        </div>


                        <div class="evidence-grid">


                            <div class="evidence-box support">

                                <h4>

                                    <i class="fa-solid fa-circle-check"></i>

                                    Supporting Information

                                </h4>


                                <ul>

                                    ${evidenceFor}

                                </ul>

                            </div>


                            <div class="evidence-box against">

                                <h4>

                                    <i class="fa-solid fa-circle-xmark"></i>

                                    Questioning Information

                                </h4>


                                <ul>

                                    ${evidenceAgainst}

                                </ul>

                            </div>


                        </div>

                    </div>



                    <!-- WARNING SIGNS -->

                    <div class="detail-section">

                        <div class="detail-label">

                            WARNING SIGNS

                        </div>


                        <ul>

                            ${warningSigns}

                        </ul>

                    </div>



                    <!-- VERIFICATION -->

                    <div class="detail-section">

                        <div class="detail-label">

                            HOW TO VERIFY

                        </div>


                        <ul>

                            ${verification}

                        </ul>

                    </div>



                    <!-- CATEGORY -->

                    <div class="detail-section">

                        <div class="detail-label">

                            CATEGORY

                        </div>


                        <div class="analysis-tags">

                            <span class="tag">

                                ${escapeHtml(
        result.category
    )}

                            </span>


                            <span class="tag">

                                Source Quality:
                                ${escapeHtml(
        result.source_quality
    )}

                            </span>

                        </div>

                    </div>


                </div>

            </div>

        </div>

    `;


    messages.appendChild(wrapper);

    scrollBottom();

}


// ============================================================
// ERROR
// ============================================================

function addErrorMessage(error) {

    if (!messages) {
        return;
    }


    const wrapper =
        document.createElement("div");

    wrapper.className =
        "analysis-wrapper";


    wrapper.innerHTML = `

        <div class="analysis-card">


            <div class="analysis-header">

                <div class="analysis-title">

                    <div class="robot-icon">

                        <i class="fa-solid fa-triangle-exclamation"></i>

                    </div>


                    <div>

                        <small>
                            ANALYSIS ERROR
                        </small>

                        <strong>
                            Analysis could not be completed.
                        </strong>

                    </div>

                </div>

            </div>


            <div
                class="analysis-details"
                style="padding:25px;"
            >

                <p style="
                    color:#d64b4b;
                    font-size:12px;
                    line-height:1.7;
                ">

                    ${escapeHtml(error)}

                </p>

            </div>

        </div>

    `;


    messages.appendChild(wrapper);

    scrollBottom();

}


// ============================================================
// TEMP MESSAGE
// ============================================================

function showTemporaryMessage(text) {

    if (!messages) {
        return;
    }


    const div =
        document.createElement("div");

    div.className =
        "analysis-wrapper";


    div.innerHTML = `

        <div class="analysis-card">

            <div
                class="analysis-details"
                style="padding:20px;"
            >

                <p style="
                    color:#6258f5;
                    font-size:12px;
                ">

                    ${escapeHtml(text)}

                </p>

            </div>

        </div>

    `;


    messages.appendChild(div);


    setTimeout(
        () => div.remove(),
        3000
    );

}


// ============================================================
// LIST FORMATTER
// ============================================================

function formatList(items) {

    if (!Array.isArray(items) ||
        items.length === 0) {

        return `
            <li>
                No specific information was identified.
            </li>
        `;

    }


    return items
        .map(
            item =>
                `<li>${escapeHtml(String(item))}</li>`
        )
        .join("");

}


// ============================================================
// VERDICT CLASS
// ============================================================

function getVerdictClass(verdict) {

    if (
        verdict === "Likely Credible"
    ) {

        return "credible";

    }


    if (
        verdict === "Likely False"
    ) {

        return "false";

    }


    return "uncertain";

}


// ============================================================
// ESCAPE HTML
// ============================================================

function escapeHtml(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value == null ? "" : String(value);

    return div.innerHTML;

}


// ============================================================
// LOADING
// ============================================================

function showLoading(show) {

    if (!loading) {
        return;
    }


    if (show) {

        loading.classList.add("show");

    } else {

        loading.classList.remove("show");

    }

}


// ============================================================
// CLEAR CHAT
// ============================================================

function clearChat() {

    if (!confirm(
        "Clear the current conversation?"
    )) {

        return;

    }


    if (messages) {

        messages.innerHTML = "";

    }


    if (welcome) {

        welcome.style.display = "block";

    }


    if (messageInput) {

        messageInput.value = "";

    }


    updateCounter();

}


// ============================================================
// HISTORY
// ============================================================

function getHistory() {

    try {

        return JSON.parse(
            localStorage.getItem(
                "infolens_history"
            )
        ) || [];

    } catch {

        return [];

    }

}


function saveHistory(text, result) {

    const history =
        getHistory();


    history.unshift({

        id: Date.now(),

        text: text,

        result: result,

        date:
            new Date().toLocaleString()

    });


    const limited =
        history.slice(0, 20);


    localStorage.setItem(
        "infolens_history",
        JSON.stringify(limited)
    );

}


function loadHistory() {

    renderHistory();

}


function renderHistory() {

    const list =
        document.getElementById(
            "historyList"
        );


    if (!list) {
        return;
    }


    const history =
        getHistory();


    if (history.length === 0) {

        list.innerHTML = `

            <div style="
                text-align:center;
                padding:40px 20px;
                color:#9299aa;
                font-size:12px;
            ">

                <i
                    class="fa-solid fa-clock-rotate-left"
                    style="
                        font-size:30px;
                        margin-bottom:12px;
                    "
                ></i>

                <p>
                    No analyses yet.
                </p>

            </div>

        `;

        return;

    }


    list.innerHTML =
        history.map(
            (item, index) => `

                <div
                    class="history-item"
                    onclick="openHistoryItem(${index})"
                >

                    <strong>

                        ${escapeHtml(
                item.result?.verdict ||
                "Uncertain"
            )}

                    </strong>


                    <p>

                        ${escapeHtml(
                item.text
            )}

                    </p>


                    <div class="history-meta">

                        <span class="history-verdict">

                            Confidence:
                            ${Number(
                item.result?.confidence || 0
            )
                }%

                        </span>


                        <span style="
                            color:#9ba1b1;
                            font-size:8px;
                        ">

                            ${escapeHtml(
                    item.date
                )}

                        </span>

                    </div>

                </div>

            `
        )
            .join("");

}


function showHistory() {

    renderHistory();

    closeAbout();

    const modal =
        document.getElementById(
            "historyModal"
        );


    if (modal) {

        modal.classList.add("show");

    }


    setActiveMenu("Analysis History");

}


function closeHistory() {

    const modal =
        document.getElementById(
            "historyModal"
        );


    if (modal) {

        modal.classList.remove("show");

    }

}


function clearHistory() {

    if (!confirm(
        "Delete all analysis history?"
    )) {

        return;

    }


    localStorage.removeItem(
        "infolens_history"
    );


    renderHistory();

}


function openHistoryItem(index) {

    const history =
        getHistory();


    const item =
        history[index];


    if (!item) {
        return;
    }


    closeHistory();

    closeAbout();


    if (welcome) {

        welcome.style.display = "none";

    }


    if (messages) {

        messages.innerHTML = "";

    }


    addUserMessage(
        item.text
    );


    addAnalysisResult(
        item.result
    );


    setActiveMenu(
        "Fake News Detector"
    );

}


// ============================================================
// ABOUT
// ============================================================

function showAbout() {

    closeHistory();


    const modal =
        document.getElementById(
            "aboutModal"
        );


    if (modal) {

        modal.classList.add("show");

    }


    setActiveMenu(
        "About InfoLens"
    );

}


function closeAbout() {

    const modal =
        document.getElementById(
            "aboutModal"
        );


    if (modal) {

        modal.classList.remove("show");

    }

}


// ============================================================
// INDICATORS
// ============================================================

function showIndicators() {

    closeHistory();

    closeAbout();


    if (welcome) {

        welcome.style.display = "none";

    }


    if (messages) {

        messages.innerHTML = `

            <div class="feature-information">

                <div class="feature-info-icon orange">

                    <i class="fa-solid fa-chart-simple"></i>

                </div>


                <div>

                    <h2>
                        Multiple Credibility Indicators
                    </h2>

                    <p>

                        InfoLens examines several signals
                        when evaluating a claim.

                    </p>

                </div>

            </div>


            <div class="indicator-grid">


                <div class="indicator-card">

                    <i class="fa-solid fa-bullhorn"></i>

                    <h3>
                        Sensational Language
                    </h3>

                    <p>

                        Looks for exaggerated or emotionally
                        charged wording designed to attract
                        attention.

                    </p>

                </div>


                <div class="indicator-card">

                    <i class="fa-solid fa-circle-question"></i>

                    <h3>
                        Unsupported Claims
                    </h3>

                    <p>

                        Identifies claims that provide little
                        evidence or supporting information.

                    </p>

                </div>


                <div class="indicator-card">

                    <i class="fa-solid fa-link"></i>

                    <h3>
                        Missing Sources
                    </h3>

                    <p>

                        Checks whether important claims have
                        supporting source information.

                    </p>

                </div>


                <div class="indicator-card">

                    <i class="fa-solid fa-clock"></i>

                    <h3>
                        Missing Context
                    </h3>

                    <p>

                        Considers whether important context
                        may be missing.

                    </p>

                </div>


                <div class="indicator-card">

                    <i class="fa-solid fa-quote-left"></i>

                    <h3>
                        Misleading Presentation
                    </h3>

                    <p>

                        Looks for information that may be
                        presented in a misleading manner.

                    </p>

                </div>


                <div class="indicator-card">

                    <i class="fa-solid fa-scale-balanced"></i>

                    <h3>
                        Evidence Balance
                    </h3>

                    <p>

                        Considers whether the available
                        information supports the conclusion.

                    </p>

                </div>


            </div>

        `;

    }


    setActiveMenu(
        "Fake News Detector"
    );


    scrollTop();

}


// ============================================================
// PRIVACY
// ============================================================

function showPrivacy() {

    closeHistory();

    closeAbout();


    if (welcome) {

        welcome.style.display = "none";

    }


    if (messages) {

        messages.innerHTML = `

            <div class="privacy-information">


                <div class="privacy-icon">

                    <i class="fa-solid fa-lock"></i>

                </div>


                <h2>
                    Privacy Focused
                </h2>


                <p>

                    InfoLens is designed to keep the
                    interface simple and privacy-conscious.

                </p>


                <div class="privacy-points">


                    <div>

                        <i class="fa-solid fa-shield-halved"></i>

                        <span>

                            Your analysis history is stored
                            locally in your browser.

                        </span>

                    </div>


                    <div>

                        <i class="fa-solid fa-user-shield"></i>

                        <span>

                            You do not need to provide personal
                            information to analyze a claim.

                        </span>

                    </div>


                    <div>

                        <i class="fa-solid fa-triangle-exclamation"></i>

                        <span>

                            Do not enter passwords or sensitive
                            private information.

                        </span>

                    </div>


                </div>


                <button
                    class="back-detector"
                    onclick="newAnalysis()"
                >

                    <i class="fa-solid fa-arrow-left"></i>

                    Start New Analysis

                </button>


            </div>

        `;

    }


    setActiveMenu(
        "Fake News Detector"
    );


    scrollTop();

}


// ============================================================
// THINK BEFORE YOU SHARE
// ============================================================

function showThinkTips() {

    closeHistory();

    closeAbout();


    if (welcome) {

        welcome.style.display = "none";

    }


    if (messages) {

        messages.innerHTML = `

            <div class="tips-information">


                <div class="tips-icon">

                    <i class="fa-solid fa-lightbulb"></i>

                </div>


                <h2>
                    Think Before You Share
                </h2>


                <p>

                    Before sharing a news story or viral
                    claim, take a moment to verify it.

                </p>


                <div class="tips-list">


                    <div class="tip">

                        <span>1</span>

                        <div>

                            <strong>
                                Check the source
                            </strong>

                            <p>

                                Find out who published the
                                information.

                            </p>

                        </div>

                    </div>


                    <div class="tip">

                        <span>2</span>

                        <div>

                            <strong>
                                Check the date
                            </strong>

                            <p>

                                Old information may be
                                presented as recent news.

                            </p>

                        </div>

                    </div>


                    <div class="tip">

                        <span>3</span>

                        <div>

                            <strong>
                                Look for evidence
                            </strong>

                            <p>

                                Check whether reliable sources
                                support the main claim.

                            </p>

                        </div>

                    </div>


                    <div class="tip">

                        <span>4</span>

                        <div>

                            <strong>
                                Compare sources
                            </strong>

                            <p>

                                Don't rely on a single social
                                media post or website.

                            </p>

                        </div>

                    </div>


                </div>


                <button
                    class="back-detector"
                    onclick="newAnalysis()"
                >

                    <i class="fa-solid fa-magnifying-glass"></i>

                    Analyze a Claim

                </button>


            </div>

        `;

    }


    setActiveMenu(
        "Fake News Detector"
    );


    scrollTop();

}


// ============================================================
// THEME
// ============================================================

function toggleTheme() {

    document.body.classList.toggle(
        "dark"
    );


    const dark =
        document.body.classList.contains(
            "dark"
        );


    localStorage.setItem(
        "infolens_theme",
        dark ? "dark" : "light"
    );


    updateThemeIcon();

}


function loadTheme() {

    const theme =
        localStorage.getItem(
            "infolens_theme"
        );


    if (theme === "dark") {

        document.body.classList.add(
            "dark"
        );

    }


    updateThemeIcon();

}


function updateThemeIcon() {

    const icon =
        document.querySelector(
            ".top-icon i"
        );


    if (!icon) {
        return;
    }


    const dark =
        document.body.classList.contains(
            "dark"
        );


    icon.className =
        dark
            ? "fa-solid fa-sun"
            : "fa-solid fa-moon";

}


// ============================================================
// SCROLL
// ============================================================

function scrollBottom() {

    const chat =
        document.getElementById(
            "chatArea"
        );


    if (!chat) {
        return;
    }


    setTimeout(
        () => {

            chat.scrollTo({

                top: chat.scrollHeight,

                behavior: "smooth"

            });

        },
        50
    );

}


function scrollTop() {

    const chat =
        document.getElementById(
            "chatArea"
        );


    if (!chat) {
        return;
    }


    chat.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}


// ============================================================
// CLOSE MODALS WHEN CLICKING OUTSIDE
// ============================================================

document.addEventListener(
    "click",
    function (event) {

        const history =
            document.getElementById(
                "historyModal"
            );

        const about =
            document.getElementById(
                "aboutModal"
            );


        if (
            event.target === history
        ) {

            closeHistory();

        }


        if (
            event.target === about
        ) {

            closeAbout();

        }

    }
);
