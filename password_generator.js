const CONFIG = {
    CHAR_SETS: {
        lowercase: "abcdefghijklmnopqrstuvwxyz",
        uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        numbers: "0123456789",
        special: "!@#$%^&*()_+-=[]{}|;:,.<>?"
    },
    SHUFFLE_DURATION: 500,
    SHUFFLE_INTERVAL: 40
};

// DOM Elements
const elements = {
    result: document.getElementById("result"),
    copyBtn: document.getElementById("copy-button"),
    generateBtn: document.getElementById("generate-button"),
    lengthSlider: document.getElementById("password-length"),
    lengthValue: document.getElementById("length-value"),
    strengthBar: document.getElementById("strength-bar"),
    strengthLabel: document.getElementById("strength-label"),
    crackTime: document.getElementById("crack-time"),
    toast: document.getElementById("toast"),
    options: {
        uppercase: document.getElementById("uppercase-option"),
        lowercase: document.getElementById("lowercase-option"),
        numbers: document.getElementById("number-option"),
        special: document.getElementById("special-option")
    }
};

// Event Listeners
elements.generateBtn.addEventListener("click", handleGenerate);
elements.copyBtn.addEventListener("click", copyToClipboard);
elements.lengthSlider.addEventListener("input", () => {
    elements.lengthValue.textContent = elements.lengthSlider.value;
    // Real-time strength check if password exists
    if (elements.result.textContent !== "CLICK GENERATE") {
        updateSecurityIntelligence(elements.result.textContent);
    }
});

/**
 * Main generation flow with Matrix Shuffle effect
 */
function handleGenerate() {
    const chars = getSelectedCharacters();
    if (!chars) return;

    const length = parseInt(elements.lengthSlider.value);
    const finalPassword = generatePassword(chars, length);

    startMatrixShuffle(finalPassword);
}

function getSelectedCharacters() {
    let chars = "";
    if (elements.options.lowercase.checked) chars += CONFIG.CHAR_SETS.lowercase;
    if (elements.options.uppercase.checked) chars += CONFIG.CHAR_SETS.uppercase;
    if (elements.options.numbers.checked) chars += CONFIG.CHAR_SETS.numbers;
    if (elements.options.special.checked) chars += CONFIG.CHAR_SETS.special;

    if (!chars) {
        showToast("Please select at least one option!");
        return null;
    }
    return chars;
}

function generatePassword(chars, length) {
    let password = "";
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);

    for (let i = 0; i < length; i++) {
        password += chars[array[i] % chars.length];
    }
    return password;
}

/**
 * Matrix Shuffle Animation
 */
function startMatrixShuffle(targetPassword) {
    const allChars = CONFIG.CHAR_SETS.lowercase + CONFIG.CHAR_SETS.uppercase + CONFIG.CHAR_SETS.numbers + CONFIG.CHAR_SETS.special;
    let startTime = Date.now();

    elements.generateBtn.disabled = true;

    const interval = setInterval(() => {
        const elapsed = Date.now() - startTime;

        if (elapsed >= CONFIG.SHUFFLE_DURATION) {
            clearInterval(interval);
            elements.result.textContent = targetPassword;
            elements.generateBtn.disabled = false;
            updateSecurityIntelligence(targetPassword);
        } else {
            let temp = "";
            for (let i = 0; i < targetPassword.length; i++) {
                temp += allChars[Math.floor(Math.random() * allChars.length)];
            }
            elements.result.textContent = temp;
        }
    }, CONFIG.SHUFFLE_INTERVAL);
}

/**
 * Security Intelligence (Strength & Crack Time)
 */
function updateSecurityIntelligence(password) {
    const strength = calculateStrength(password);
    const time = estimateCrackTime(password);

    // Update Bar
    elements.strengthBar.style.width = `${strength.percent}%`;
    elements.strengthBar.style.background = strength.color;

    // Update Labels
    elements.strengthLabel.textContent = `Strength: ${strength.label}`;
    elements.crackTime.textContent = `Crack Time: ${time}`;
}

function calculateStrength(password) {
    let score = 0;
    if (password.length > 8) score++;
    if (password.length > 12) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { percent: 33, label: "WEAK", color: "#ff4757" };
    if (score <= 4) return { percent: 66, label: "MEDIUM", color: "#ffa502" };
    return { percent: 100, label: "STRONG", color: "#00ff9d" };
}

function estimateCrackTime(password) {
    const length = password.length;
    let poolSize = 0;
    if (/[a-z]/.test(password)) poolSize += 26;
    if (/[A-Z]/.test(password)) poolSize += 26;
    if (/[0-9]/.test(password)) poolSize += 10;
    if (/[^A-Za-z0-9]/.test(password)) poolSize += 32;

    const combinations = Math.pow(poolSize, length);
    const seconds = combinations / 1e9; // Assuming 1 billion guesses per second

    if (seconds < 60) return "Few Seconds";
    if (seconds < 3600) return "Few Minutes";
    if (seconds < 86400) return "Few Hours";
    if (seconds < 31536000) return "Few Days";
    if (seconds < 3153600000) return "Few Years";
    return "Centuries 🚀";
}

/**
 * Clipboard & Toast
 */
async function copyToClipboard() {
    const text = elements.result.textContent;
    if (text === "CLICK GENERATE") return;

    try {
        await navigator.clipboard.writeText(text);
        showToast("Access Key Copied to Clipboard!");
    } catch (err) {
        console.error("Failed to copy!", err);
    }
}

function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    setTimeout(() => {
        elements.toast.classList.remove("show");
    }, 2500);
}
