const steps = document.querySelectorAll(".step");
const nextBtns = document.querySelectorAll(".next-btn");
const backBtns = document.querySelectorAll(".back-btn");
const progressBar = document.getElementById("progressBar");

let currentStep = 0;

// Handle step transitions and update progress bar width percentages
function showStep(index) {
    steps.forEach(step => step.classList.remove("active"));
    steps[index].classList.add("active");
    
    const calculatedPercentage = ((index + 1) / steps.length) * 100;
    progressBar.style.width = `${calculatedPercentage}%`;
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Next button step transition handler with validation hooks per step
nextBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        if (currentStep === 1 && !validatePersonalInfo()) return;
        if (currentStep === 2 && !validateAddressInfo()) return;
        if (currentStep === 3 && !validatePaymentInfo()) return;

        if (currentStep < steps.length - 1) {
            currentStep++;
            if (currentStep === 4) updateReviewPanel();
            showStep(currentStep);
        }
    });
});

// Back button navigation handler
backBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        if (currentStep > 0) {
            currentStep--;
            showStep(currentStep);
        }
    });
});

/* ==========================================================================
   INPUT HELPER MASKS
   ========================================================================== */

// Real-time card formatting (adds spaces every 4 digits up to 16 characters)
const cardNumberInput = document.getElementById("cardNumber");
if (cardNumberInput) {
    cardNumberInput.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\D/g, "").substring(0, 16);
        let sections = value.match(/.{1,4}/g);
        e.target.value = sections ? sections.join(" ") : value;
    });
}

// Real-time expiry formatting (auto-appends '/' after MM input)
const expiryInput = document.getElementById("expiry");
if (expiryInput) {
    expiryInput.addEventListener("input", (e) => {
        let value = e.target.value.replace(/\D/g, "").substring(0, 4);
        if (value.length >= 3) {
            value = value.substring(0, 2) + "/" + value.substring(2);
        }
        e.target.value = value;
    });
}

/* ==========================================================================
   VALIDATION LOGIC ENGINES
   ========================================================================== */

function displayValidationError(inputElement, feedbackMessage) {
    const groupElement = inputElement.closest(".form-group");
    const errorLabel = groupElement.querySelector(".error");
    errorLabel.textContent = feedbackMessage;
    inputElement.classList.add("input-error");
    inputElement.classList.remove("input-success");
}

function clearValidationError(inputElement) {
    const groupElement = inputElement.closest(".form-group");
    const errorLabel = groupElement.querySelector(".error");
    errorLabel.textContent = "";
    inputElement.classList.remove("input-error");
    inputElement.classList.add("input-success");
}

// Step 2 Validation: Check basic name length, regex email format, and min phone length
function validatePersonalInfo() {
    let status = true;
    const name = document.getElementById("fullName");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");

    if (name.value.trim() === "") {
        displayValidationError(name, "Full legal signature verification name required.");
        status = false;
    } else {
        clearValidationError(name);
    }

    const standardEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!standardEmailRegex.test(email.value.trim())) {
        displayValidationError(email, "Provide a valid structure address (e.g., name@domain.com).");
        status = false;
    } else {
        clearValidationError(email);
    }

    if (phone.value.trim().length < 7) {
        displayValidationError(phone, "Provide a valid operational mobile sequence contact.");
        status = false;
    } else {
        clearValidationError(phone);
    }

    return status;
}

// Step 3 Validation: Ensure mandatory shipping elements are not empty strings
function validateAddressInfo() {
    let status = true;
    const targets = ["country", "city", "street", "postal"];
    
    targets.forEach(id => {
        const field = document.getElementById(id);
        if (field.value.trim() === "") {
            displayValidationError(field, "This field cannot be omitted from shipment manifests.");
            status = false;
        } else {
            clearValidationError(field);
        }
    });
    return status;
}

// Step 4 Validation: Check credit card structure limits and evaluate expiry chronology
function validatePaymentInfo() {
    let status = true;
    const holder = document.getElementById("cardName");
    const num = document.getElementById("cardNumber");
    const exp = document.getElementById("expiry");
    const cvv = document.getElementById("cvv");

    if (holder.value.trim() === "") {
        displayValidationError(holder, "Specify registered signature holder identity.");
        status = false;
    } else {
        clearValidationError(holder);
    }

    if (num.value.replace(/\s/g, "").length !== 16) {
        displayValidationError(num, "Card sequence must measure exactly 16 standard integers.");
        status = false;
    } else {
        clearValidationError(num);
    }

    const basicExpRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    if (!basicExpRegex.test(exp.value)) {
        displayValidationError(exp, "Format mismatch configuration parameters (MM/YY).");
        status = false;
    } else {
        const chunks = exp.value.split("/");
        const targetMonth = parseInt(chunks[0], 10);
        const targetYear = parseInt("20" + chunks[1], 10);
        
        const systemDate = new Date();
        const currentSystemMonth = systemDate.getMonth() + 1;
        const currentSystemYear = systemDate.getFullYear();

        // Check if the input expiry coordinates fall before current system year/month context
        if (targetYear < currentSystemYear || (targetYear === currentSystemYear && targetMonth < currentSystemMonth)) {
            displayValidationError(exp, "The chronological validity boundary has expired.");
            status = false;
        } else {
            clearValidationError(exp);
        }
    }

    if (cvv.value.trim().length !== 3) {
        displayValidationError(cvv, "Security values must measure exactly 3 digits.");
        status = false;
    } else {
        clearValidationError(cvv);
    }

    return status;
}

/* ==========================================================================
   REVIEW SUMMARY GENERATION & API EMULATION
   ========================================================================== */

// Pull data values from processed inputs to map out the confirmation screen layout
function updateReviewPanel() {
    const targetBox = document.getElementById("reviewBox");
    const cardMaskDigits = document.getElementById("cardNumber").value.slice(-4);
    
    targetBox.innerHTML = `
        <div class="review-item-node">
            <span class="r-lbl">Legal Identity</span>
            <span class="r-val">${document.getElementById("fullName").value}</span>
        </div>
        <div class="review-item-node">
            <span class="r-lbl">Notification Line</span>
            <span class="r-val">${document.getElementById("email").value}</span>
        </div>
        <div class="review-item-node">
            <span class="r-lbl">Destination Route</span>
            <span class="r-val">${document.getElementById("street").value}, ${document.getElementById("city").value}</span>
        </div>
        <div class="review-item-node">
            <span class="r-lbl">Settlement Method</span>
            <span class="r-val">Visa / Mastercard ending in •••• ${cardMaskDigits}</span>
        </div>
    `;
}

// Emulate gateway validation with random outcome generation (65% pass threshold)
// FIXED: Typos corrected below ('getElementById' and 'click')
const finalPaymentTriggerBtn = document.getElementById("payBtn");
if (finalPaymentTriggerBtn) {
    finalPaymentTriggerBtn.addEventListener("click", () => {
        finalPaymentTriggerBtn.disabled = true;
        
        steps.forEach(step => step.classList.remove("active"));
        progressBar.style.width = "100%"; 
        
        document.getElementById("loadingStep").classList.add("active");

        setTimeout(() => {
            document.getElementById("loadingStep").classList.remove("active");
            const randomGatewayOutcome = Math.random() > 0.35;

            if (randomGatewayOutcome) {
                document.getElementById("successStep").classList.add("active");
            } else {
                document.getElementById("failureStep").classList.add("active");
                progressBar.style.width = "83.33%"; // Rollback timeline tracker one step
            }
        }, 2500);
    });
}

/* ==========================================================================
   THEME TOGGLE CONTROLLER (FIXED & TIMING TIMEOUT OPTIMIZED)
   ========================================================================== */
// FIXED: Removed DOMContentLoaded to prevent race condition loop vs inline lucide script execution
const themeToggles = document.querySelectorAll(".theme-toggle");

const updateToggleIcons = (currentTheme) => {
    themeToggles.forEach(btn => {
        if (currentTheme === "dark") {
            btn.innerHTML = `<i data-lucide="sun" class="theme-toggle-icon"></i>`;
        } else {
            btn.innerHTML = `<i data-lucide="moon" class="theme-toggle-icon"></i>`;
        }
    });
    
    // Explicit runtime re-hydration fallback trigger block
    if (window.lucide) {
        window.lucide.createIcons();
    }
};

// Evaluate actual startup properties
const activeRuntimeTheme = document.documentElement.getAttribute("data-theme") || "light";
updateToggleIcons(activeRuntimeTheme);

// Handle direct UI events
themeToggles.forEach(btn => {
    btn.addEventListener("click", () => {
        const currentSelectedState = document.documentElement.getAttribute("data-theme");
        const structuralTargetTheme = currentSelectedState === "dark" ? "light" : "dark";
        
        document.documentElement.setAttribute("data-theme", structuralTargetTheme);
        localStorage.setItem("theme", structuralTargetTheme);
        
        updateToggleIcons(structuralTargetTheme);
    });
});