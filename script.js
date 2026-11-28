
// Get the investment form
const investmentForm = document.getElementById("investmentForm");

console.log(investmentForm);


const WEBHOOK_URL = "https://koti.app.n8n.cloud/webhook-test/investwise-submission";

investmentForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    if (isSubmitting) return;

    if (!validateFinancialInformation()) return;
    if (!validateInvestmentGoals()) return;
    if (!validateConsent()) return;

    let userData = collectFormData();

    userData = normalizeFinancialData(userData);

    userData.submittedAt = new Date().toISOString();

    isSubmitting = true;
    setSubmittingState(true);

    try {

        const response = await fetch(WEBHOOK_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(userData)

        });

        if (!response.ok) {
            throw new Error("Submission failed");
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error("Unable to process submission");
        }

        console.log("Submission successful:", result);

        investmentForm.hidden = true;

        document.getElementById("confirmation").hidden = false;

        document.getElementById("confirmation")
            .scrollIntoView({ behavior: "smooth" });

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


// investmentForm.addEventListener("submit", function(event) {

//     // Prevent default form submission
//     event.preventDefault();

//     console.log("Form submitted successfully!");

// });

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
    if (!Number.isInteger(age) || age < 18 || age > 100) {
        alert("Please enter a valid age between 18 and 100.");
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

    if (amounts.some(value => !Number.isFinite(value) || value < 0)) {
        alert("Financial amounts must be valid non-negative numbers.");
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

function validateInvestmentGoals() {

    const selectedGoals = document.querySelectorAll(
        'input[name="goals"]:checked'
    );

    if (selectedGoals.length === 0) {

        alert("Please select at least one investment goal.");

        return false;
    }

    return true;
}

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

        alert("Please complete all required consent confirmations.");

        return false;
    }

    return true;
}

function collectFormData() {

    const formData = new FormData(investmentForm);

    const userData = Object.fromEntries(formData.entries());

    return userData;
}

function collectFormData() {

    const formData = new FormData(investmentForm);

    const userData = Object.fromEntries(formData.entries());

    // Collect all selected investment goals
    userData.goals = formData.getAll("goals");

    return userData;
}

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

let isSubmitting = false;

function setSubmittingState(state) {

    const submitButton =
        investmentForm.querySelector('button[type="submit"]');

    submitButton.disabled = state;

    submitButton.textContent = state
        ? "Processing..."
        : "Generate My Investment Report";

}

investmentForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (isSubmitting) {
        return;
    }

    // Validate financial information
    if (!validateFinancialInformation()) {
        return;
    }

    // Validate investment goals
    if (!validateInvestmentGoals()) {
        return;
    }

    // Validate consent
    if (!validateConsent()) {
        return;
    }

    // Collect user information
    let userData = collectFormData();

    // Normalize financial values
    userData = normalizeFinancialData(userData);

    // Add submission timestamp
    userData.submittedAt = new Date().toISOString();

    // Temporary testing
    console.log("Validated User Data:", userData);

    // Prevent repeated submissions
    isSubmitting = true;

    setSubmittingState(true);

    alert("Form validation successful!");

});
