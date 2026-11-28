
// ==========================================
// 1. INITIALIZE INVESTMENT FORM
// ==========================================

const investmentForm = document.getElementById("investmentForm");

console.log("Investment Form:", investmentForm);

const WEBHOOK_URL =
    "https://koti.app.n8n.cloud/webhook-test/investwise-submission";

let isSubmitting = false;


// ==========================================
// 2. FORM SUBMISSION
// ==========================================

investmentForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (isSubmitting) return;

    // Validate financial information
    if (!validateFinancialInformation()) return;

    // Validate investment goals
    if (!validateInvestmentGoals()) return;

    // Validate consent
    if (!validateConsent()) return;


    // Collect user information
    let userData = collectFormData();

    // Convert financial values into numbers
    userData = normalizeFinancialData(userData);

    // Add submission timestamp
    userData.submittedAt = new Date().toISOString();


    // Prevent multiple submissions
    isSubmitting = true;

    setSubmittingState(true);


    try {

        // Send data to n8n Webhook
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
                `Submission failed: HTTP ${response.status}`
            );
        }


        // Read n8n response
        const result = await response.json();


        if (!result.success) {
            throw new Error(
                "Unable to process submission"
            );
        }


        console.log("Submission successful:", result);


        // Hide investment form
        investmentForm.hidden = true;


        // Display confirmation
        const confirmation =
            document.getElementById("confirmation");

        confirmation.hidden = false;

        confirmation.scrollIntoView({
            behavior: "smooth"
        });

    }

    catch (error) {

        console.error("Submission error:", error);

        alert(
            "Unable to submit your information. Please try again."
        );

    }

    finally {

        isSubmitting = false;

        if (!investmentForm.hidden) {
            setSubmittingState(false);
        }

    }

});


// ==========================================
// 3. FINANCIAL INFORMATION VALIDATION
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

        alert(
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
            value => !Number.isFinite(value) || value < 0
        )
    ) {

        alert(
            "Financial amounts must be valid non-negative numbers."
        );

        return false;
    }


    // Available monthly surplus
    const surplus = income - expenses;

    if (monthlyInvestment > surplus) {

        alert(
            "Your monthly investment amount exceeds your income after expenses. Please review your information."
        );

        return false;
    }


    return true;

}


// ==========================================
// 4. INVESTMENT GOALS VALIDATION
// ==========================================

function validateInvestmentGoals() {

    const selectedGoals = document.querySelectorAll(
        'input[name="goals"]:checked'
    );

    if (selectedGoals.length === 0) {

        alert(
            "Please select at least one investment goal."
        );

        return false;
    }

    return true;

}


// ==========================================
// 5. CONSENT VALIDATION
// ==========================================

function validateConsent() {

    const dataConsent =
        document.querySelector('[name="dataConsent"]');

    const emailConsent =
        document.querySelector('[name="emailConsent"]');

    const disclaimerConsent =
        document.querySelector('[name="disclaimerConsent"]');


    if (
        !dataConsent.checked ||
        !emailConsent.checked ||
        !disclaimerConsent.checked
    ) {

        alert(
            "Please complete all required consent confirmations."
        );

        return false;
    }

    return true;

}


// ==========================================
// 6. COLLECT FORM DATA
// ==========================================

function collectFormData() {

    const formData = new FormData(investmentForm);

    const userData = Object.fromEntries(
        formData.entries()
    );


    // Collect all selected investment goals
    userData.goals = formData.getAll("goals");


    return userData;

}


// ==========================================
// 7. NORMALIZE FINANCIAL DATA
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
// 8. SUBMIT BUTTON STATE
// ==========================================

function setSubmittingState(state) {

    const submitButton =
        investmentForm.querySelector(
            'button[type="submit"]'
        );


    submitButton.disabled = state;

    submitButton.textContent = state

        ? "Processing..."

        : "Generate My Investment Report";

}
