
// ==========================================
// INVESTWISE AI - FORM SUBMISSION
// ==========================================

// n8n Webhook URL - TESTING
const WEBHOOK_URL =
    "https://koti.app.n8n.cloud/webhook-test/investwise-submission";

// For production, use:
// https://koti.app.n8n.cloud/webhook/investwise-submission

let isSubmitting = false;


// ==========================================
// 1. INITIALIZE APPLICATION
// ==========================================

function initializeInvestWise() {

    const investmentForm =
        document.getElementById("investmentForm");

    if (!investmentForm) {
        console.error("Investment form not found!");
        return;
    }

    console.log("InvestWise AI initialized successfully.");

    investmentForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (isSubmitting) return;

        clearError();

        // Native HTML validation
        if (!investmentForm.reportValidity()) return;

        // Custom validation
        if (!validateFinancialInformation()) return;
        if (!validateInvestmentGoals()) return;
        if (!validateConsent()) return;

        // Collect form data
        let userData = collectFormData();

        // Normalize financial values
        userData = normalizeFinancialData(userData);

        // Add timestamp
        userData.submittedAt = new Date().toISOString();

        // Prevent duplicate submissions
        isSubmitting = true;

        setButtonState(true);

        // Display processing screen
        showProcessingMessage();

        try {

            // ==================================
            // 2. SEND DATA TO N8N
            // ==================================

            const response = await fetch(WEBHOOK_URL, {

                method: "POST",

                headers: {
                    "Content-Type": "text/plain"
                },

                body: JSON.stringify(userData)

            });

            // Check HTTP response
            if (!response.ok) {

                throw new Error(
                    `Submission failed. HTTP ${response.status}`
                );

            }

            // ==================================
            // 3. N8N ACKNOWLEDGEMENT
            // ==================================

            // Webhook must be configured to
            // Respond Immediately.
            //
            // We do not wait for AI analysis
            // or Gmail to finish.

            console.log(
                "InvestWise AI request accepted by n8n."
            );

            // ==================================
            // 4. SHOW SUCCESS SCREEN
            // ==================================

            hideProcessingMessage();

            showSuccessMessage(userData.email);

        }

        catch (error) {

            // Hide processing screen on error
            hideProcessingMessage();

            console.error(
                "InvestWise AI submission error:",
                error
            );

            showError(
                "We couldn't submit your information. " +
                "Please check your internet connection and try again."
            );

        }

        finally {

            isSubmitting = false;

            setButtonState(false);

        }

    });

}


// ==========================================
// 2. FINANCIAL VALIDATION
// ==========================================

function validateFinancialInformation() {

    const age = Number(
        document.getElementById("age").value
    );

    const income = Number(
        document.getElementById("monthlyIncome").value
    );

    const expenses = Number(
        document.getElementById("monthlyExpenses").value
    );

    const savings = Number(
        document.getElementById("existingSavings").value
    );

    const investments = Number(
        document.getElementById("existingInvestments").value
    );

    const liabilities = Number(
        document.getElementById("liabilities").value
    );

    const monthlyInvestment = Number(
        document.getElementById("monthlyInvestment").value
    );


    // Age validation
    if (
        !Number.isInteger(age) ||
        age < 18 ||
        age > 100
    ) {

        showError(
            "Please enter a valid age between 18 and 100."
        );

        return false;

    }


    // Financial amount validation
    const amounts = [
        income,
        expenses,
        savings,
        investments,
        liabilities,
        monthlyInvestment
    ];

    if (
        amounts.some(
            value =>
                !Number.isFinite(value) ||
                value < 0
        )
    ) {

        showError(
            "Please enter valid non-negative financial amounts."
        );

        return false;

    }


    // Monthly surplus validation
    const surplus = income - expenses;

    if (surplus < 0) {

        showError(
            "Your expenses exceed your monthly income. Please review your details."
        );

        return false;

    }


    if (monthlyInvestment > surplus) {

        showError(
            "Your monthly investment exceeds your available monthly surplus."
        );

        return false;

    }


    return true;

}


// ==========================================
// 3. INVESTMENT GOALS VALIDATION
// ==========================================

function validateInvestmentGoals() {

    const selectedGoals =
        document.querySelectorAll(
            'input[name="goals"]:checked'
        );

    if (selectedGoals.length === 0) {

        showError(
            "Please select at least one investment goal."
        );

        return false;

    }

    return true;

}


// ==========================================
// 4. CONSENT VALIDATION
// ==========================================

function validateConsent() {

    const dataConsent =
        document.querySelector('[name="dataConsent"]');

    const emailConsent =
        document.querySelector('[name="emailConsent"]');

    const disclaimerConsent =
        document.querySelector('[name="disclaimerConsent"]');


    if (
        !dataConsent ||
        !emailConsent ||
        !disclaimerConsent ||
        !dataConsent.checked ||
        !emailConsent.checked ||
        !disclaimerConsent.checked
    ) {

        showError(
            "Please complete all required consent confirmations."
        );

        return false;

    }

    return true;

}


// ==========================================
// 5. COLLECT FORM DATA
// ==========================================

function collectFormData() {

    const investmentForm =
        document.getElementById("investmentForm");

    const formData =
        new FormData(investmentForm);

    const userData =
        Object.fromEntries(formData.entries());


    // Collect all selected goals
    userData.goals =
        formData.getAll("goals");


    return userData;

}


// ==========================================
// 6. NORMALIZE FINANCIAL DATA
// ==========================================

function normalizeFinancialData(userData) {

    const numericFields = [

        "age",
        "monthlyIncome",
        "monthlyExpenses",
        "existingSavings",
        "existingInvestments",
        "liabilities",
        "monthlyInvestment"

    ];


    numericFields.forEach(field => {

        userData[field] = Number(userData[field]);

    });


    return userData;

}


// ==========================================
// 7. SUBMIT BUTTON STATE
// ==========================================

function setButtonState(state) {

    const investmentForm =
        document.getElementById("investmentForm");

    if (!investmentForm) return;

    const submitButton =
        investmentForm.querySelector(
            'button[type="submit"]'
        );

    if (!submitButton) return;

    submitButton.disabled = state;

    submitButton.textContent = state
        ? "Submitting..."
        : "Generate My Investment Report";

}


// ==========================================
// 8. SHOW PROCESSING SCREEN
// ==========================================

function showProcessingMessage() {

    let overlay =
        document.getElementById("processingOverlay");


    if (!overlay) {

        overlay =
            document.createElement("div");

        overlay.id = "processingOverlay";

        overlay.className = "processing-overlay";

        overlay.setAttribute("role", "status");

        overlay.setAttribute("aria-live", "polite");


        overlay.innerHTML = `

            <div class="processing-card">

                <div class="processing-spinner"></div>

                <h2>Processing Your Request</h2>

                <p>
                    We're securely submitting your information.
                    Please wait while we complete this step.
                </p>

                <div class="processing-status">

                    <span class="processing-status-dot"></span>

                    Submitting your assessment...

                </div>

            </div>

        `;


        document.body.appendChild(overlay);

    }


    overlay.hidden = false;

}


// ==========================================
// 9. HIDE PROCESSING SCREEN
// ==========================================

function hideProcessingMessage() {

    const overlay =
        document.getElementById("processingOverlay");

    if (overlay) {

        overlay.hidden = true;

    }

}


// ==========================================
// 10. SHOW ERROR MESSAGE
// ==========================================

function showError(message) {

    let errorBox =
        document.getElementById("formError");


    if (!errorBox) {

        errorBox =
            document.createElement("div");

        errorBox.id = "formError";

        errorBox.setAttribute("role", "alert");


        const form =
            document.getElementById("investmentForm");


        if (form && form.parentNode) {

            form.parentNode.insertBefore(
                errorBox,
                form
            );

        }

    }


    if (!errorBox) return;

    errorBox.textContent = message;

    errorBox.scrollIntoView({

        behavior: "smooth",
        block: "center"

    });

}


// ==========================================
// 11. CLEAR ERROR MESSAGE
// ==========================================

function clearError() {

    const errorBox =
        document.getElementById("formError");

    if (errorBox) {

        errorBox.remove();

    }

}


// ==========================================
// 12. PROFESSIONAL SUCCESS SCREEN
// ==========================================

function showSuccessMessage(email) {

    const form =
        document.getElementById("investmentForm");


    // Create confirmation section if missing
    let confirmation =
        document.getElementById("confirmation");


    if (!confirmation) {

        confirmation =
            document.createElement("section");

        confirmation.id = "confirmation";

        confirmation.setAttribute("aria-live", "polite");


        if (form && form.parentNode) {

            form.parentNode.insertBefore(
                confirmation,
                form.nextSibling
            );

        } else {

            document.body.appendChild(confirmation);

        }

    }


    // Hide original form
    if (form) {

        form.hidden = true;

    }


    // Build success screen
    confirmation.innerHTML = `

        <div class="success-card">

            <div class="success-icon">

                <svg
                    viewBox="0 0 180 180"
                    role="img"
                    aria-label="Submission successful"
                >

                    <circle
                        cx="90"
                        cy="90"
                        r="72"
                        fill="none"
                        stroke="#83cc8b"
                        stroke-width="15"
                        stroke-dasharray="390 70"
                        transform="rotate(-45 90 90)"
                        stroke-linecap="round"
                    />

                    <path
                        d="M53 91 L78 116 L137 54"
                        fill="none"
                        stroke="#83cc8b"
                        stroke-width="15"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />

                </svg>

            </div>


            <h2>Thank you!</h2>


            <p class="success-main">
                Your submission has been received successfully.
            </p>


            <div class="success-email-box">

                <div class="success-mail-icon">
                    ✉
                </div>

                <div>

                    <strong>What's next?</strong>

                    <p>
                        Our AI system is preparing your
                        financial assessment report.
                        Please check your inbox shortly.
                    </p>

                    <p class="success-email-address"></p>

                </div>

            </div>


            <p class="success-note">
                If you don't see the email, please check
                your spam or promotions folder.
            </p>


            <button
                type="button"
                class="success-home-button"
            >
                Done
            </button>

        </div>

    `;


    // Display email safely
    const emailElement =
        confirmation.querySelector(
            ".success-email-address"
        );


    if (emailElement && email) {

        emailElement.textContent =
            "Report will be sent to: " + email;

    }


    // Done button
    const doneButton =
        confirmation.querySelector(
            ".success-home-button"
        );


    if (doneButton) {

        doneButton.addEventListener("click", function() {

            window.location.reload();

        });

    }


    // Show success section
    confirmation.hidden = false;


    // Scroll to success section
    confirmation.scrollIntoView({

        behavior: "smooth",
        block: "center"

    });

}


// ==========================================
// 13. START APPLICATION
// ==========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeInvestWise
    );

} else {

    initializeInvestWise();

}
