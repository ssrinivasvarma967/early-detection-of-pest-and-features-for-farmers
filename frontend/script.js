/* ==========================================
   AGRINETHRA - FRONTEND SCRIPT
========================================== */


/* ==========================================
   ELEMENTS
========================================== */

const imageInput =
    document.getElementById("imageInput");

const imagePreview =
    document.getElementById("imagePreview");

const fileName =
    document.getElementById("fileName");

const detectButton =
    document.getElementById("detectButton");

const loading =
    document.getElementById("loading");

const result =
    document.getElementById("result");

const diseaseText =
    document.getElementById("disease");

const confidenceText =
    document.getElementById("confidence");

const severityText =
    document.getElementById("severity");

const severityBox =
    document.getElementById("severityBox");

const summaryText =
    document.getElementById("summary");

const whatToDoList =
    document.getElementById("whatToDo");

const preventionList =
    document.getElementById("prevention");

const selectedCropText =
    document.querySelector("#selectedCrop strong");


/* ==========================================
   VARIABLES
========================================== */

let selectedFile = null;

let selectedCrop = "Tomato";

let currentWeather = null;


/* ==========================================
   CROP SELECTION
========================================== */

const cropCards =
    document.querySelectorAll(
        ".crop-card:not(:disabled)"
    );


cropCards.forEach(function (card) {

    card.addEventListener(
        "click",
        function () {

            /* Remove previous selection */

            cropCards.forEach(
                function (item) {

                    item.classList.remove(
                        "active"
                    );

                }
            );


            /* Select clicked crop */

            card.classList.add(
                "active"
            );


            selectedCrop =
                card.dataset.crop;


            if (selectedCropText) {

                selectedCropText.textContent =
                    selectedCrop;

            }


            /* Update instruction */

            const instruction =
                document.querySelector(
                    ".instruction"
                );


            if (
                instruction &&
                selectedCrop === "Tomato"
            ) {

                instruction.textContent =
                    "Upload a clear image of a tomato leaf";

            }


            /* Hide previous result */

            if (result) {

                result.style.display =
                    "none";

            }

        }
    );

});


/* ==========================================
   IMAGE SELECTION
========================================== */

if (imageInput) {

    imageInput.addEventListener(
        "change",
        function () {

            selectedFile =
                imageInput.files[0];


            if (!selectedFile) {
                return;
            }


            if (fileName) {

                fileName.textContent =
                    selectedFile.name;

            }


            const imageURL =
                URL.createObjectURL(
                    selectedFile
                );


            if (imagePreview) {

                imagePreview.src =
                    imageURL;

                imagePreview.style.display =
                    "block";

            }


            if (result) {

                result.style.display =
                    "none";

            }

        }
    );

}


/* ==========================================
   DETECT DISEASE
========================================== */

if (detectButton) {

    detectButton.addEventListener(
        "click",
        async function () {

            /* Check crop */

            if (selectedCrop !== "Tomato") {

                alert(
                    "AI disease detection for "
                    + selectedCrop
                    + " is coming soon. "
                    + "Tomato detection is currently available."
                );

                return;
            }


            /* Check image */

            if (!selectedFile) {

                alert(
                    "Please select a crop image first."
                );

                return;
            }


            if (loading) {

                loading.style.display =
                    "block";

            }


            if (result) {

                result.style.display =
                    "none";

            }


            detectButton.disabled =
                true;


            const formData =
                new FormData();


            formData.append(
                "file",
                selectedFile
            );


            try {

                /* ================================
                   SEND IMAGE TO BACKEND
                ================================= */

                const response = await fetch(
    "https://agrinethra-backend.onrender.com/predict",
    {
        method: "POST",
        body: formData
    }
);


                if (!response.ok) {

                    throw new Error(
                        "Prediction request failed. Status: "
                        + response.status
                    );

                }


                const data =
                    await response.json();


                console.log(
                    "AgriNethra API Response:",
                    data
                );


                /* ================================
                   DISEASE
                ================================= */

                const formattedDisease =
                    formatDiseaseName(
                        data.disease
                    );


                if (diseaseText) {

                    diseaseText.dataset.originalDisease =
                        formattedDisease;

                    diseaseText.textContent =
                        formattedDisease;

                }


                /* ================================
                   CONFIDENCE
                ================================= */

                const confidence =
                    Number(data.confidence);


                if (confidenceText) {

                    confidenceText.textContent =
                        confidence + "%";

                }


                /* ================================
                   SAVE DETECTION HISTORY
                ================================= */

                saveDetectionHistory(
                    formattedDisease,
                    confidence
                );


                /* ================================
                   SEVERITY
                ================================= */

                if (severityText) {

                    const originalSeverity =
                        data.severity ||
                        "Unknown";


                    severityText.dataset.originalSeverity =
                        originalSeverity;


                    severityText.textContent =
                        originalSeverity;

                }


                updateSeverityStyle(
                    data.severity
                );


                /* ================================
                   SUMMARY
                ================================= */

                if (summaryText) {

                    summaryText.textContent =
                        data.summary ||
                        "No additional information available.";

                }


                /* ================================
                   WHAT TO DO
                ================================= */

                if (whatToDoList) {

                    whatToDoList.innerHTML =
                        "";


                    if (
                        Array.isArray(
                            data.what_to_do
                        )
                        &&
                        data.what_to_do.length > 0
                    ) {

                        data.what_to_do.forEach(
                            function (item) {

                                const li =
                                    document.createElement(
                                        "li"
                                    );


                                li.textContent =
                                    item;


                                whatToDoList.appendChild(
                                    li
                                );

                            }
                        );

                    }

                    else {

                        const li =
                            document.createElement(
                                "li"
                            );


                        li.textContent =
                            "No specific recommendations available.";


                        whatToDoList.appendChild(
                            li
                        );

                    }

                }


                /* ================================
                   PREVENTION
                ================================= */

                if (preventionList) {

                    preventionList.innerHTML =
                        "";


                    if (
                        Array.isArray(
                            data.prevention
                        )
                        &&
                        data.prevention.length > 0
                    ) {

                        data.prevention.forEach(
                            function (item) {

                                const li =
                                    document.createElement(
                                        "li"
                                    );


                                li.textContent =
                                    item;


                                preventionList.appendChild(
                                    li
                                );

                            }
                        );

                    }

                    else {

                        const li =
                            document.createElement(
                                "li"
                            );


                        li.textContent =
                            "No specific prevention recommendations available.";


                        preventionList.appendChild(
                            li
                        );

                    }

                }


                /* ================================
                   SHOW RESULT
                ================================= */

                if (result) {

                    result.style.display =
                        "block";

                }


                /* ================================
                   TRANSLATE CURRENT RESULT
                ================================= */

                const currentLanguage =
                    localStorage.getItem(
                        "agriNethraLanguage"
                    ) || "en";


                if (
                    typeof translateCurrentResult ===
                    "function"
                ) {

                    translateCurrentResult(
                        currentLanguage
                    );

                }


                /* ================================
                   UPDATE WEATHER-BASED RISK
                ================================= */

                updateDiseaseRisk();


                /* ================================
                   SCROLL TO RESULT
                ================================= */

                if (result) {

                    result.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                }

            }


            catch (error) {

                console.error(
                    "AgriNethra Error:",
                    error
                );


                alert(
                    "Unable to get the AgriNethra analysis. "
                    + "Please make sure the backend is running."
                );

            }


            finally {

                if (loading) {

                    loading.style.display =
                        "none";

                }


                detectButton.disabled =
                    false;

            }

        }
    );

}


/* ==========================================
   FORMAT DISEASE NAME
========================================== */

function formatDiseaseName(name) {

    if (!name) {

        return "Unknown";

    }


    return name

        .replace(
            "Tomato___",
            ""
        )

        .replaceAll(
            "_",
            " "
        )

        .replace(
            /\b\w/g,
            function (letter) {

                return letter.toUpperCase();

            }
        );

}


/* ==========================================
   SEVERITY STYLE
========================================== */

function updateSeverityStyle(
    severity
) {

    if (!severityBox) {
        return;
    }


    severityBox.style.background =
        "#fff3cd";


    if (severity === "High") {

        severityBox.style.background =
            "#ffe1e1";

    }


    else if (severity === "Moderate") {

        severityBox.style.background =
            "#fff3cd";

    }


    else if (severity === "Low") {

        severityBox.style.background =
            "#e3f5e5";

    }

}


/* ==========================================
   LOCATION + WEATHER
========================================== */

const locationButton =
    document.getElementById(
        "locationButton"
    );

const locationStatus =
    document.getElementById(
        "locationStatus"
    );

const temperatureText =
    document.getElementById(
        "temperature"
    );

const humidityText =
    document.getElementById(
        "humidity"
    );

const rainText =
    document.getElementById(
        "rain"
    );

const windText =
    document.getElementById(
        "wind"
    );

const riskLevel =
    document.getElementById(
        "riskLevel"
    );

const riskMessage =
    document.getElementById(
        "riskMessage"
    );


/* ==========================================
   GET LOCATION
========================================== */

if (locationButton) {

    locationButton.addEventListener(
        "click",
        function () {

            if (!navigator.geolocation) {

                if (locationStatus) {

                    locationStatus.textContent =
                        "Geolocation is not supported by this browser.";

                }

                return;
            }


            if (locationStatus) {

                locationStatus.textContent =
                    "📍 Detecting your location...";

            }


            navigator.geolocation.getCurrentPosition(

                function (position) {

                    const latitude =
                        position.coords.latitude;

                    const longitude =
                        position.coords.longitude;


                    if (locationStatus) {

                        locationStatus.textContent =
                            "📍 Location detected";

                    }


                    getWeather(
                        latitude,
                        longitude
                    );

                },


                function (error) {

                    console.error(
                        "Location Error:",
                        error
                    );


                    if (locationStatus) {

                        locationStatus.textContent =
                            "Unable to access your location. Please allow location permission.";

                    }

                }

            );

        }
    );

}


/* ==========================================
   GET WEATHER
========================================== */

async function getWeather(
    latitude,
    longitude
) {

    try {

       const response = await fetch(
    "https://agrinethra-backend.onrender.com/weather"
    + "?latitude="
    + latitude
    + "&longitude="
    + longitude
);


        if (!response.ok) {

            throw new Error(
                "Weather request failed"
            );

        }


        const data =
            await response.json();


        console.log(
            "AgriNethra Weather:",
            data
        );


        if (data.error) {

            throw new Error(
                data.message ||
                "Weather service error"
            );

        }


        currentWeather =
            data;


        /* Temperature */

        if (temperatureText) {

            temperatureText.textContent =
                data.temperature + " °C";

        }


        /* Humidity */

        if (humidityText) {

            humidityText.textContent =
                data.humidity + "%";

        }


        /* Rain */

        if (rainText) {

            rainText.textContent =
                data.precipitation + " mm";

        }


        /* Wind */

        if (windText) {

            windText.textContent =
                data.wind_speed + " km/h";

        }


        /* Update risk */

        updateDiseaseRisk();

    }


    catch (error) {

        console.error(
            "Weather Error:",
            error
        );


        if (locationStatus) {

            locationStatus.textContent =
                "Unable to load weather information.";

        }

    }

}


/* ==========================================
   WEATHER-BASED DISEASE RISK
========================================== */

function updateDiseaseRisk() {

    if (!currentWeather) {

        return;

    }


    const humidity =
        Number(
            currentWeather.humidity
        );


    const precipitation =
        Number(
            currentWeather.precipitation
        );


    /* Check required elements */

    if (
        !riskLevel ||
        !riskMessage ||
        !diseaseText
    ) {

        return;

    }


    /* No disease detected yet */

    if (
        !diseaseText.textContent ||
        diseaseText.textContent === "Unknown"
    ) {

        riskLevel.textContent =
            "Waiting for disease detection";

        riskMessage.textContent =
            "Detect a crop disease to combine the diagnosis with local weather conditions.";

        return;

    }


    /*
       IMPORTANT:

       Always use the original English
       disease name for the risk engine.

       This prevents the risk logic from
       breaking when Telugu/Hindi is selected.
    */

    const disease =
        diseaseText.dataset.originalDisease ||
        diseaseText.textContent;


    /*
       Transparent prototype risk engine.

       This is NOT ML.

       It combines disease detection
       with weather conditions.
    */


    /* Healthy */

    if (
        disease === "Healthy"
    ) {

        riskLevel.textContent =
            "LOW";

        riskMessage.textContent =
            "No disease was detected. Continue monitoring the crop and maintain good field hygiene.";

        riskLevel.style.background =
            "#e3f5e5";

        return;

    }


    /* High risk */

    if (
        humidity >= 80 ||
        precipitation > 2
    ) {

        riskLevel.textContent =
            "HIGH";

        riskMessage.textContent =
            disease
            + " may have favorable conditions for spread because of humid or wet weather. Increase crop monitoring.";

        riskLevel.style.background =
            "#ffe1e1";

        return;

    }


    /* Moderate risk */

    if (
        humidity >= 65
    ) {

        riskLevel.textContent =
            "MODERATE";

        riskMessage.textContent =
            disease
            + " is present and the current humidity may support disease development. Monitor affected plants closely.";

        riskLevel.style.background =
            "#fff3cd";

        return;

    }


    /* Low risk */

    riskLevel.textContent =
        "LOW";

    riskMessage.textContent =
        disease
        + " was detected, but current weather conditions are less favorable for rapid spread. Continue monitoring.";

    riskLevel.style.background =
        "#e3f5e5";

}


/* ==========================================
   DISEASE DETECTION HISTORY
========================================== */

const historyList =
    document.getElementById(
        "historyList"
    );

const clearHistoryButton =
    document.getElementById(
        "clearHistoryButton"
    );


/* ==========================================
   GET HISTORY
========================================== */

function getDetectionHistory() {

    const history =
        localStorage.getItem(
            "agriNethraHistory"
        );


    if (!history) {

        return [];

    }


    try {

        const parsedHistory =
            JSON.parse(history);


        if (!Array.isArray(parsedHistory)) {

            return [];

        }


        return parsedHistory;

    }


    catch (error) {

        console.error(
            "History Error:",
            error
        );


        return [];

    }

}


/* ==========================================
   SAVE HISTORY
========================================== */

function saveDetectionHistory(
    disease,
    confidence
) {

    let history =
        getDetectionHistory();


    const numericConfidence =
        Number(confidence);


    const detection = {

        disease:
            disease || "Unknown",

        confidence:
            Number.isFinite(
                numericConfidence
            )
                ? numericConfidence
                : null,

        date:
            new Date().toLocaleString()

    };


    history.unshift(
        detection
    );


    /*
     * Keep only the latest
     * 10 detections.
     */

    history =
        history.slice(
            0,
            10
        );


    localStorage.setItem(
        "agriNethraHistory",
        JSON.stringify(history)
    );


    displayDetectionHistory();

}


/* ==========================================
   DISPLAY HISTORY
========================================== */

function displayDetectionHistory() {

    /*
     * Safety check.

     * If the History section is not
     * available, do nothing instead
     * of crashing the prediction.
     */

    if (!historyList) {

        console.warn(
            "History list element not found."
        );

        return;

    }


    const history =
        getDetectionHistory();


    /* No history */

    if (history.length === 0) {

        historyList.innerHTML = `

            <div class="empty-history">

                <div class="empty-history-icon">
                    🌱
                </div>

                <h3>
                    No detection history yet
                </h3>

                <p>
                    Your disease detection results will appear here.
                </p>

            </div>

        `;

        return;

    }


    /* Clear existing history */

    historyList.innerHTML =
        "";


    /* Create each history item */

    history.forEach(
        function (item) {

            const historyItem =
                document.createElement(
                    "div"
                );


            historyItem.className =
                "history-item";


            const disease =
                item.disease ||
                "Unknown";


            const date =
                item.date ||
                "Date unavailable";


            const numericConfidence =
                Number(
                    item.confidence
                );


            let confidenceDisplay =
                "—";


            if (
                Number.isFinite(
                    numericConfidence
                )
            ) {

                confidenceDisplay =
                    numericConfidence.toFixed(1)
                    + "%";

            }


            historyItem.innerHTML = `

                <div class="history-main">

                    <div class="history-icon">
                        🌿
                    </div>

                    <div>

                        <div class="history-disease">
                            ${disease}
                        </div>

                        <div class="history-date">
                            ${date}
                        </div>

                    </div>

                </div>


                <div class="history-confidence">
                    ${confidenceDisplay}
                </div>

            `;


            historyList.appendChild(
                historyItem
            );

        }
    );

}


/* ==========================================
   CLEAR HISTORY
========================================== */

if (clearHistoryButton) {

    clearHistoryButton.addEventListener(
        "click",
        function () {

            const history =
                getDetectionHistory();


            if (history.length === 0) {

                return;

            }


            const confirmClear =
                confirm(
                    "Are you sure you want to clear detection history?"
                );


            if (confirmClear) {

                localStorage.removeItem(
                    "agriNethraHistory"
                );


                displayDetectionHistory();

            }

        }
    );

}


/* ==========================================
   LOAD HISTORY WHEN PAGE OPENS
========================================== */

displayDetectionHistory();

/* ==========================================
   VOICE ASSISTANT
========================================== */

const voiceButton =
    document.getElementById(
        "voiceButton"
    );

const voiceStatus =
    document.getElementById(
        "voiceStatus"
    );

const voiceText =
    document.getElementById(
        "voiceText"
    );

const voiceAnswer =
    document.getElementById(
        "voiceAnswer"
    );

const speakAnswerButton =
    document.getElementById(
        "speakAnswerButton"
    );


let recognition = null;


/* ==========================================
   VOICE LANGUAGE MAP
========================================== */

const voiceLanguages = {

    en: "en-IN",

    as: "as-IN",

    bn: "bn-IN",

    brx: "hi-IN",

    doi: "hi-IN",

    gu: "gu-IN",

    hi: "hi-IN",

    kn: "kn-IN",

    ks: "hi-IN",

    kok: "kok-IN",

    mai: "hi-IN",

    ml: "ml-IN",

    mni: "mni-IN",

    mr: "mr-IN",

    ne: "ne-NP",

    or: "or-IN",

    pa: "pa-IN",

    sa: "sa-IN",

    sat: "sat-IN",

    sd: "sd-IN",

    ta: "ta-IN",

    te: "te-IN",

    ur: "ur-IN"

};


/* ==========================================
   GET CURRENT LANGUAGE
========================================== */

function getCurrentVoiceLanguage() {

    const language =
        localStorage.getItem(
            "agriNethraLanguage"
        ) || "en";


    return (
        voiceLanguages[language] ||
        "en-IN"
    );

}


/* ==========================================
   CREATE SPEECH RECOGNITION
========================================== */

function setupVoiceRecognition() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;


    if (!SpeechRecognition) {

        if (voiceStatus) {

            voiceStatus.textContent =
                "🎤 Voice recognition is not supported in this browser.";

        }

        if (voiceButton) {

            voiceButton.disabled =
                true;

        }

        return;

    }


    recognition =
        new SpeechRecognition();


    recognition.continuous =
        false;

    recognition.interimResults =
        false;

    recognition.lang =
        getCurrentVoiceLanguage();


    /* ======================================
       WHEN LISTENING STARTS
    ====================================== */

    recognition.onstart =
        function () {

            if (voiceStatus) {

                voiceStatus.textContent =
                    "🎙️ Listening... Speak now.";

            }


            if (voiceButton) {

                voiceButton.textContent =
                    "🛑 Stop Listening";

                voiceButton.classList.add(
                    "listening"
                );

            }

        };


    /* ======================================
       SPEECH RESULT
    ====================================== */

    recognition.onresult =
        function (event) {

            const transcript =
                event.results[0][0].transcript;


            console.log(
                "AgriNethra Voice:",
                transcript
            );


            if (voiceText) {

                voiceText.textContent =
                    transcript;

            }


            generateVoiceAnswer(
                transcript
            );

        };


    /* ======================================
       LISTENING ENDS
    ====================================== */

    recognition.onend =
        function () {

            if (voiceButton) {

                voiceButton.textContent =
                    "🎤 Start Speaking";

                voiceButton.classList.remove(
                    "listening"
                );

            }


            if (voiceStatus) {

                voiceStatus.textContent =
                    "🎙️ Voice assistant ready";

            }

        };


    /* ======================================
       ERROR
    ====================================== */

    recognition.onerror =
        function (event) {

            console.error(
                "Voice Recognition Error:",
                event.error
            );


            if (voiceStatus) {

                voiceStatus.textContent =
                    "Unable to understand voice input. Please try again.";

            }

        };

}


/* ==========================================
   START / STOP VOICE
========================================== */

if (voiceButton) {

    voiceButton.addEventListener(
        "click",
        function () {

            if (!recognition) {

                setupVoiceRecognition();

            }


            if (!recognition) {

                return;

            }


            recognition.lang =
                getCurrentVoiceLanguage();


            try {

                recognition.start();

            }

            catch (error) {

                console.log(
                    "Voice already active."
                );

            }

        }
    );

}


/* ==========================================
   GENERATE VOICE ANSWER
========================================== */

function generateVoiceAnswer(
    question
) {

    const lowerQuestion =
        question.toLowerCase();


    const language =
        localStorage.getItem(
            "agriNethraLanguage"
        ) || "en";


    const disease =
        diseaseText?.dataset.originalDisease ||
        diseaseText?.textContent ||
        "Unknown";


    const severity =
        severityText?.dataset.originalSeverity ||
        severityText?.textContent ||
        "Unknown";


    let answer = "";


    /* ======================================
       ENGLISH
    ====================================== */

    if (language === "en") {

        if (
            disease === "Unknown" ||
            !disease
        ) {

            answer =
                "Please upload a crop image and run disease detection first. Then I can answer questions about the detected condition.";

        }

        else if (
            lowerQuestion.includes("what disease") ||
            lowerQuestion.includes("which disease") ||
            lowerQuestion.includes("disease") ||
            lowerQuestion.includes("problem")
        ) {

            answer =
                "The detected condition is "
                + disease
                + " with a severity level of "
                + severity
                + ". Please follow the recommended management steps shown above.";

        }

        else if (
            lowerQuestion.includes("severity") ||
            lowerQuestion.includes("serious") ||
            lowerQuestion.includes("danger")
        ) {

            answer =
                "The current detected severity is "
                + severity
                + ". Please monitor the affected plants closely and follow the recommended actions.";

        }

        else if (
            lowerQuestion.includes("weather") ||
            lowerQuestion.includes("rain") ||
            lowerQuestion.includes("humidity")
        ) {

            if (currentWeather) {

                answer =
                    "The current temperature is "
                    + currentWeather.temperature
                    + " degrees Celsius and the humidity is "
                    + currentWeather.humidity
                    + " percent. Current precipitation is "
                    + currentWeather.precipitation
                    + " millimeters.";

            }

            else {

                answer =
                    "Please use the location button first so I can check the current local weather conditions.";

            }

        }

        else if (
            lowerQuestion.includes("what should i do") ||
            lowerQuestion.includes("what can i do") ||
            lowerQuestion.includes("treatment") ||
            lowerQuestion.includes("manage") ||
            lowerQuestion.includes("how to control")
        ) {

            answer =
                "Please follow the What to do recommendations shown above. Remove severely affected plant parts, avoid unnecessary leaf wetness, improve airflow, and monitor nearby plants.";

        }

        else if (
            lowerQuestion.includes("prevent") ||
            lowerQuestion.includes("prevention") ||
            lowerQuestion.includes("avoid")
        ) {

            answer =
                "To reduce disease spread, maintain good plant spacing, remove infected crop debris, avoid prolonged leaf wetness, and monitor the crop regularly.";

        }

        else {

            answer =
                "I can help with the detected disease, severity, weather conditions, prevention, and recommended actions. Please ask a question about these topics.";

        }

    }


    /* ======================================
       TELUGU
    ====================================== */

    else if (language === "te") {

        if (
            disease === "Unknown" ||
            !disease
        ) {

            answer =
                "దయచేసి ముందుగా పంట ఆకుకి సంబంధించిన చిత్రాన్ని అప్లోడ్ చేసి వ్యాధి గుర్తింపును నిర్వహించండి. ఆ తర్వాత గుర్తించిన వ్యాధి గురించి నేను సమాధానం ఇవ్వగలను.";

        }

        else if (
            lowerQuestion.includes("వ్యాధి") ||
            lowerQuestion.includes("తెగులు") ||
            lowerQuestion.includes("ఏ వ్యాధి") ||
            lowerQuestion.includes("ఏ తెగులు")
        ) {

            answer =
                "గుర్తించిన పంట వ్యాధి "
                + disease
                + ". దీని తీవ్రత "
                + severity
                + ". పైభాగంలో చూపించిన నిర్వహణ సూచనలను పాటించండి.";

        }

        else if (
            lowerQuestion.includes("తీవ్రత") ||
            lowerQuestion.includes("ప్రమాదం") ||
            lowerQuestion.includes("తీవ్రమైన")
        ) {

            answer =
                "ప్రస్తుతం గుర్తించిన వ్యాధి తీవ్రత "
                + severity
                + ". ప్రభావిత మొక్కలను జాగ్రత్తగా గమనించండి మరియు సూచించిన చర్యలను పాటించండి.";

        }

        else if (
            lowerQuestion.includes("వాతావరణం") ||
            lowerQuestion.includes("వర్షం") ||
            lowerQuestion.includes("తేమ")
        ) {

            if (currentWeather) {

                answer =
                    "ప్రస్తుత ఉష్ణోగ్రత "
                    + currentWeather.temperature
                    + " డిగ్రీల సెల్సియస్. తేమ "
                    + currentWeather.humidity
                    + " శాతం. ప్రస్తుతం వర్షపాతం "
                    + currentWeather.precipitation
                    + " మిల్లీమీటర్లు.";

            }

            else {

                answer =
                    "స్థానిక వాతావరణ పరిస్థితులను తెలుసుకోవడానికి ముందుగా నా స్థానాన్ని ఉపయోగించండి.";

            }

        }

        else if (
            lowerQuestion.includes("ఏం చేయాలి") ||
            lowerQuestion.includes("ఏమి చేయాలి") ||
            lowerQuestion.includes("చికిత్స") ||
            lowerQuestion.includes("ఎలా నియంత్రించాలి")
        ) {

            answer =
                "పైభాగంలో చూపించిన చేయాల్సిన చర్యలను పాటించండి. తీవ్రంగా ప్రభావితమైన ఆకులు మరియు మొక్క భాగాలను తొలగించండి. ఆకులు ఎక్కువసేపు తడిగా ఉండకుండా చూడండి. మొక్కల మధ్య మంచి గాలి ప్రసరణ ఉండేలా చూడండి.";

        }

        else if (
            lowerQuestion.includes("నివారణ") ||
            lowerQuestion.includes("ఎలా నివారించాలి") ||
            lowerQuestion.includes("నివారించ")
        ) {

            answer =
                "మొక్కల మధ్య తగినంత దూరం ఉంచండి. వ్యాధి సోకిన మొక్కల అవశేషాలను తొలగించండి. ఆకులు ఎక్కువసేపు తడిగా ఉండకుండా చూడండి మరియు పంటను క్రమం తప్పకుండా పరిశీలించండి.";

        }

        else {

            answer =
                "గుర్తించిన వ్యాధి, తీవ్రత, వాతావరణం, నివారణ మరియు చేయాల్సిన చర్యల గురించి నేను సహాయం చేయగలను.";

        }

    }


    /* ======================================
       HINDI
    ====================================== */

    else if (language === "hi") {

        if (
            disease === "Unknown" ||
            !disease
        ) {

            answer =
                "कृपया पहले फसल की पत्ती की तस्वीर अपलोड करके रोग की पहचान करें। उसके बाद मैं पहचाने गए रोग के बारे में जानकारी दे सकता हूँ।";

        }

        else if (
            lowerQuestion.includes("रोग") ||
            lowerQuestion.includes("बीमारी") ||
            lowerQuestion.includes("कौन सा रोग")
        ) {

            answer =
                "पहचाना गया रोग "
                + disease
                + " है। इसकी गंभीरता "
                + severity
                + " है। ऊपर दी गई प्रबंधन सलाह का पालन करें।";

        }

        else if (
            lowerQuestion.includes("गंभीरता") ||
            lowerQuestion.includes("खतरनाक") ||
            lowerQuestion.includes("गंभीर")
        ) {

            answer =
                "पहचाने गए रोग की वर्तमान गंभीरता "
                + severity
                + " है। प्रभावित पौधों की नियमित निगरानी करें और सुझाए गए उपायों का पालन करें।";

        }

        else if (
            lowerQuestion.includes("मौसम") ||
            lowerQuestion.includes("बारिश") ||
            lowerQuestion.includes("नमी")
        ) {

            if (currentWeather) {

                answer =
                    "वर्तमान तापमान "
                    + currentWeather.temperature
                    + " डिग्री सेल्सियस है। नमी "
                    + currentWeather.humidity
                    + " प्रतिशत है। वर्तमान वर्षा "
                    + currentWeather.precipitation
                    + " मिलीमीटर है.";

            }

            else {

                answer =
                    "स्थानीय मौसम की जानकारी प्राप्त करने के लिए पहले अपना स्थान उपलब्ध कराएं।";

            }

        }

        else if (
            lowerQuestion.includes("क्या करना चाहिए") ||
            lowerQuestion.includes("इलाज") ||
            lowerQuestion.includes("कैसे नियंत्रित")
        ) {

            answer =
                "ऊपर दी गई सलाह का पालन करें। गंभीर रूप से प्रभावित पत्तियों और पौधों के हिस्सों को हटाएं। पत्तियों को लंबे समय तक गीला रहने से बचाएं और पौधों के बीच अच्छी हवा का प्रवाह बनाए रखें।";

        }

        else if (
            lowerQuestion.includes("रोकथाम") ||
            lowerQuestion.includes("कैसे बचाएं") ||
            lowerQuestion.includes("बचाव")
        ) {

            answer =
                "पौधों के बीच उचित दूरी रखें। संक्रमित पौधों के अवशेष हटाएं। पत्तियों को लंबे समय तक गीला रहने से बचाएं और फसल की नियमित निगरानी करें।";

        }

        else {

            answer =
                "मैं पहचाने गए रोग, उसकी गंभीरता, मौसम, रोकथाम और आवश्यक कार्रवाई के बारे में आपकी मदद कर सकता हूँ।";

        }

    }


    /* ======================================
       FALLBACK
    ====================================== */

    else {

        answer =
            "I can help with the detected disease, severity, weather conditions, prevention, and recommended actions.";

    }


    /* ======================================
       DISPLAY ANSWER
    ====================================== */

    if (voiceAnswer) {

        voiceAnswer.textContent =
            answer;

    }


    /* ======================================
       SPEAK ANSWER
    ====================================== */

    speakText(
        answer
    );
}




/* ==========================================
   TEXT TO SPEECH
========================================== */

function speakText(
    text
) {

    if (
        !("speechSynthesis" in window)
    ) {

        return;

    }


    window.speechSynthesis.cancel();


    const utterance =
        new SpeechSynthesisUtterance(
            text
        );


    utterance.lang =
        getCurrentVoiceLanguage();


    utterance.rate =
        0.9;


    utterance.pitch =
        1;


    window.speechSynthesis.speak(
        utterance
    );

}


/* ==========================================
   READ ANSWER BUTTON
========================================== */

if (speakAnswerButton) {

    speakAnswerButton.addEventListener(
        "click",
        function () {

            if (!voiceAnswer) {
                return;
            }


            const text =
                voiceAnswer.textContent;


            if (
                !text ||
                text ===
                "Your answer will appear here."
            ) {

                return;

            }


            speakText(
                text
            );

        }
    );

}


/* ==========================================
   INITIALIZE VOICE
========================================== */

setupVoiceRecognition();

// ==========================================
// SIH DEMO MODE
// ==========================================
// ==========================================
// SIH REAL DEMO MODE
// ==========================================

const demoModeButton =
    document.getElementById("demoModeButton");

const demoStatus =
    document.getElementById("demoStatus");


if (demoModeButton) {

    demoModeButton.addEventListener(
        "click",
        runDemoMode
    );

}


async function runDemoMode() {

    if (!demoStatus) {
        return;
    }

    try {

        demoModeButton.disabled = true;

        demoStatus.textContent =
            "🚀 Starting AgriNethra demo...";


        // ------------------------------------------
        // STEP 1 — Select Tomato
        // ------------------------------------------

        setTimeout(() => {

            demoStatus.textContent =
                "🌱 Crop selected: Tomato";

        }, 500);


        // ------------------------------------------
        // STEP 2 — Use demo image
        // ------------------------------------------

        await new Promise(resolve =>
            setTimeout(resolve, 1000)
        );

        demoStatus.textContent =
            "📷 Loading sample tomato leaf...";


        // ------------------------------------------
        // STEP 3 — Load demo image
        // ------------------------------------------

        const response =
            await fetch(
                "https://agrinethra-backend.onrender.com/predict-demo"
            );


        if (!response.ok) {

            throw new Error(
                "Demo prediction request failed"
            );

        }


        const data =
            await response.json();


        // ------------------------------------------
        // STEP 4 — Show prediction
        // ------------------------------------------

        demoStatus.textContent =
            "🤖 AI prediction completed";


        await new Promise(resolve =>
            setTimeout(resolve, 700)
        );


        // ------------------------------------------
        // STEP 5 — Update result
        // ------------------------------------------

        const diseaseText =
            document.getElementById("disease");

        const confidenceText =
            document.getElementById("confidence");

        const severityText =
            document.getElementById("severity");


        if (diseaseText) {

            diseaseText.textContent =
                data.disease || "Unknown";

            diseaseText.dataset.originalDisease =
                data.disease || "Unknown";

        }


        if (confidenceText) {

            confidenceText.textContent =
                `${data.confidence ?? 0}%`;

        }


        if (severityText) {

            severityText.textContent =
                data.severity || "Unknown";

            severityText.dataset.originalSeverity =
                data.severity || "Unknown";

        }


        // ------------------------------------------
        // STEP 6 — Advisory
        // ------------------------------------------

        const summaryText =
            document.getElementById("summary");

        const whatToDoList =
            document.getElementById("whatToDo");

        const preventionList =
            document.getElementById("prevention");


        if (summaryText) {

            summaryText.textContent =
                data.summary || "";

        }


        if (whatToDoList) {

            whatToDoList.innerHTML = "";

            (data.what_to_do || []).forEach(item => {

                const li =
                    document.createElement("li");

                li.textContent = item;

                whatToDoList.appendChild(li);

            });

        }


        if (preventionList) {

            preventionList.innerHTML = "";

            (data.prevention || []).forEach(item => {

                const li =
                    document.createElement("li");

                li.textContent = item;

                preventionList.appendChild(li);

            });

        }


        // ------------------------------------------
        // STEP 7 — Show result section
        // ------------------------------------------

        const resultSection =
            document.querySelector(".result-section");


        if (resultSection) {

            resultSection.style.display =
                "block";

            resultSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }


        // ------------------------------------------
        // STEP 8 — Save history
        // ------------------------------------------

        saveDetectionHistory(
            data.disease,
            data.confidence,
            data.severity
        );


        // ------------------------------------------
        // STEP 9 — Update risk
        // ------------------------------------------

        if (typeof updateDiseaseRisk === "function") {

            updateDiseaseRisk();

        }


        // ------------------------------------------
        // STEP 10 — Translate result
        // ------------------------------------------

        if (
            typeof translateCurrentResult ===
            "function"
        ) {

            translateCurrentResult(
                currentLanguage
            );

        }


        demoStatus.textContent =
            "✅ Real AI demo completed successfully";


    } catch (error) {

        console.error(
            "AgriNethra Demo Error:",
            error
        );

        demoStatus.textContent =
            "❌ Demo failed. Make sure the backend is running.";

    }


    finally {

        demoModeButton.disabled = false;

    }

}
const chatToggleBtn = document.getElementById("chat-toggle-btn");
const chatCloseBtn = document.getElementById("chat-close-btn");
const chatWindow = document.getElementById("chat-window");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

chatToggleBtn.addEventListener("click", () => {
  chatWindow.classList.toggle("chat-hidden");
});

chatCloseBtn.addEventListener("click", () => {
  chatWindow.classList.add("chat-hidden");
});

function appendChatMessage(text, sender) {
  const div = document.createElement("div");
  div.className = `chat-msg ${sender}`;
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return div;
}

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;

  appendChatMessage(message, "user");
  chatInput.value = "";
  const loadingMsg = appendChatMessage("Thinking...", "bot");

  try {
    const response = await fetch("https://agrinethra-backend.onrender.com/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    });
    const data = await response.json();
    loadingMsg.textContent = data.reply || "No response received.";
  } catch (err) {
    loadingMsg.textContent = "Could not reach the assistant. Please try again.";
  }
});

/* ==========================================
   END OF AGRINETHRA SCRIPT
========================================== */


