
/* =========================================
   SKILLBRIDGE LEARNING ACADEMY
   MAIN JAVASCRIPT FILE
========================================= */

// 1. DISPLAY CURRENT YEAR IN FOOTER

const currentYear = document.querySelector("#current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

// 2. COURSE INFORMATION ARRAY

const courses = [
    {
        id: "excel",
        name: "Microsoft Excel",
        category: "Technology",
        description: "Learn spreadsheets, formulas, tables and charts.",
        duration: "4 weeks",
        fee: 25000
    },
    {
        id: "accounting",
        name: "Accounting and Bookkeeping",
        category: "Accounting",
        description: "Learn transaction recording, bookkeeping and financial statements.",
        duration: "6 weeks",
        fee: 40000
    },
    {
        id: "finance",
        name: "Finance and Business Skills",
        category: "Finance",
        description: "Develop budgeting, financial planning and business skills.",
        duration: "6 weeks",
        fee: 45000
    }
];

// 3. DISPLAY COURSE INFORMATION

function displayCourses() {

    const courseList = document.querySelector("#course-list");

    if (!courseList) {
        return;
    }

    courseList.innerHTML = courses.map(course => `
        <div class="course-item">
            <h3>${course.name}</h3>
            <p><strong>Category:</strong> ${course.category}</p>
            <p>${course.description}</p>
            <p><strong>Duration:</strong> ${course.duration}</p>
        </div>
    `).join("");
}

// 4. ENROLMENT FORM ELEMENTS

const enrolmentForm = document.querySelector("#enrolment-form");

const studentNameInput = document.querySelector("#student-name");
const studentEmailInput = document.querySelector("#student-email");
const studentPhoneInput = document.querySelector("#student-phone");
const learningGoalsInput = document.querySelector("#learning-goals");

const currencyChoice = document.querySelector("#currency-choice");
const paymentChoice = document.querySelector("#payment-choice");

const courseCheckboxes = document.querySelectorAll(
    'input[name="courseChoice"]'
);

const feeCourse = document.querySelector("#fee-course");
const feeTotal = document.querySelector("#fee-total");
const feeFirstPayment = document.querySelector("#fee-first-payment");
const feeBalance = document.querySelector("#fee-balance");

const formMessage = document.querySelector("#form-message");

const draftStatus = document.querySelector("#draft-status");
const clearDraftButton = document.querySelector("#clear-draft");

const applicantSuggestions = document.querySelector("#previous-applicants");

// 5. STORAGE KEYS

const draftKey = "skillbridgeEnrolmentDraft";

const applicationsKey = "skillbridgeEnrolments";

const latestApplicationKey = "skillbridgeLatestEnrolment";

// 6. CURRENCY REFERENCE RATE

// Illustrative reference rate only.
// Update this rate before accepting real payments.
// It is not a live exchange rate.

const NGN_PER_USD = 1386.57;

// 7. FORMAT CURRENCY

function formatCurrency(amount, currency) {

    return new Intl.NumberFormat(
        currency === "USD" ? "en-US" : "en-NG",
        {
            style: "currency",
            currency: currency,
            minimumFractionDigits: currency === "USD" ? 2 : 0,
            maximumFractionDigits: currency === "USD" ? 2 : 0
        }
    ).format(amount);
}

// 8. GET SELECTED COURSES

function getSelectedCourses() {

    const selectedIds = Array.from(courseCheckboxes)
        .filter(checkbox => checkbox.checked)
        .map(checkbox => checkbox.value);

    return courses.filter(course =>
        selectedIds.includes(course.id)
    );
}

// 9. UPDATE COURSE FEE SUMMARY

function updateFeeSummary() {

    if (!feeCourse || !currencyChoice || !paymentChoice) {
        return;
    }

    const selectedCourses = getSelectedCourses();

    const selectedCurrency = currencyChoice.value;
    const selectedPayment = paymentChoice.value;

    if (selectedCourses.length === 0) {

        feeCourse.textContent =
            "Select at least one course to view your fee.";

        feeTotal.textContent =
            "Combined course fee: Not yet available";

        feeFirstPayment.textContent =
            "Initial payment: Not yet available";

        feeBalance.textContent =
            "Remaining balance: Not yet available";

        return;
    }

    const totalNGN = selectedCourses.reduce(
        (total, course) => total + course.fee,
        0
    );

    const totalFee = selectedCurrency === "USD"
        ? totalNGN / NGN_PER_USD
        : totalNGN;

    const firstPayment = selectedPayment === "full"
        ? totalFee
        : totalFee * 0.60;

    const remainingBalance = selectedPayment === "full"
        ? 0
        : totalFee * 0.40;

    // Display individual selected courses

    const courseBreakdown = selectedCourses.map(course => {

        const courseFee = selectedCurrency === "USD"
            ? course.fee / NGN_PER_USD
            : course.fee;

        return `
            <p>
                <strong>${course.name}</strong><br>
                ${formatCurrency(courseFee, selectedCurrency)}
                (${course.duration})
            </p>
        `;

    }).join("");

    feeCourse.innerHTML = `
        <h4>Selected Courses (${selectedCourses.length})</h4>
        ${courseBreakdown}
    `;

    // Display combined fee

    feeTotal.textContent =
        `Combined course fee: ${formatCurrency(totalFee, selectedCurrency)}`;

    if (!selectedPayment) {

        feeFirstPayment.textContent =
            "Select a payment option to see your initial payment.";

        feeBalance.textContent =
            "Select a payment option to see your remaining balance.";

        return;
    }

    feeFirstPayment.textContent =
        `Initial payment: ${formatCurrency(firstPayment, selectedCurrency)}`;

    feeBalance.textContent =
        `Remaining balance: ${formatCurrency(remainingBalance, selectedCurrency)}`;
}

// 10. AUTOMATICALLY UPDATE FEE SUMMARY

courseCheckboxes.forEach(checkbox => {
    checkbox.addEventListener("change", updateFeeSummary);
});

if (currencyChoice) {
    currencyChoice.addEventListener("change", updateFeeSummary);
}

if (paymentChoice) {
    paymentChoice.addEventListener("change", updateFeeSummary);
}

// 11. GET PREVIOUS APPLICATIONS

function getPreviousApplications() {

    try {

        return JSON.parse(
            localStorage.getItem(applicationsKey)
        ) || [];

    } catch (error) {

        return [];

    }
}

// 12. AUTOMATICALLY SAVE UNFINISHED FORM

function saveEnrolmentDraft() {

    if (!enrolmentForm) {
        return;
    }

    const draft = {

        studentName: studentNameInput.value,

        studentEmail: studentEmailInput.value,

        studentPhone: studentPhoneInput.value,

        learningGoals: learningGoalsInput.value,

        selectedCourses: getSelectedCourses().map(course => course.id),

        currency: currencyChoice.value,

        payment: paymentChoice.value

    };

    try {

        localStorage.setItem(
            draftKey,
            JSON.stringify(draft)
        );

        if (draftStatus) {

            draftStatus.textContent =
                "Your progress has been saved automatically on this device.";

        }

    } catch (error) {

        if (draftStatus) {

            draftStatus.textContent =
                "Your progress could not be saved in this browser.";

        }

    }
}

// 13. RESTORE UNFINISHED FORM

function restoreEnrolmentDraft() {

    if (!enrolmentForm) {
        return;
    }

    try {

        const savedDraft = localStorage.getItem(draftKey);

        if (!savedDraft) {
            return;
        }

        const draft = JSON.parse(savedDraft);

        studentNameInput.value = draft.studentName || "";

        studentEmailInput.value = draft.studentEmail || "";

        studentPhoneInput.value = draft.studentPhone || "";

        learningGoalsInput.value = draft.learningGoals || "";

        courseCheckboxes.forEach(checkbox => {

            checkbox.checked =
                (draft.selectedCourses || []).includes(checkbox.value);

        });

        currencyChoice.value = draft.currency || "NGN";

        paymentChoice.value = draft.payment || "";

        updateFeeSummary();

        if (draftStatus) {

            draftStatus.textContent =
                "Your previous unfinished application has been restored. You can continue where you stopped.";

        }

    } catch (error) {

        if (draftStatus) {

            draftStatus.textContent =
                "Your previous application could not be restored.";

        }

    }
}

// 14. SAVE FORM ENTRIES AS THE LEARNER TYPES

if (enrolmentForm) {

    enrolmentForm.addEventListener("input", saveEnrolmentDraft);

    enrolmentForm.addEventListener("change", saveEnrolmentDraft);

}

// 15. LOAD PREVIOUS APPLICANT NAMES

function loadPreviousApplicants() {

    if (!applicantSuggestions) {
        return;
    }

    const savedApplications = getPreviousApplications();

    const uniqueApplicants = new Map();

    savedApplications.forEach(applicant => {

        if (applicant.name) {

            uniqueApplicants.set(
                applicant.name.trim().toLowerCase(),
                applicant.name.trim()
            );

        }

    });

    applicantSuggestions.innerHTML = "";

    uniqueApplicants.forEach(name => {

        const option = document.createElement("option");

        option.value = name;

        applicantSuggestions.appendChild(option);

    });

}

// 16. RESTORE ALL PREVIOUS APPLICANT DETAILS

function retrievePreviousApplicant() {

    const enteredName = studentNameInput.value.trim().toLowerCase();

    if (!enteredName) {
        return;
    }

    const savedApplications = getPreviousApplications();

    // Find the most recent application for the selected name

    const previousApplicant = [...savedApplications]
        .reverse()
        .find(applicant =>
            applicant.name.trim().toLowerCase() === enteredName
        );

    if (!previousApplicant) {
        return;
    }

    // Restore personal information

    studentNameInput.value = previousApplicant.name || "";

    studentEmailInput.value = previousApplicant.email || "";

    studentPhoneInput.value = previousApplicant.phone || "";

    learningGoalsInput.value =
        previousApplicant.learningGoals ||
        previousApplicant.goals ||
        "";

    // Restore previously selected courses

    const previousCourseIds = previousApplicant.courseIds ||
        (previousApplicant.course
            ? [previousApplicant.course]
            : []);

    courseCheckboxes.forEach(checkbox => {

        checkbox.checked =
            previousCourseIds.includes(checkbox.value);

    });

    // Restore currency and payment option

    currencyChoice.value = previousApplicant.currency || "NGN";

    paymentChoice.value =
        previousApplicant.paymentOption || "full";

    // Update the fee summary

    updateFeeSummary();

    // Save restored information as a new draft

    saveEnrolmentDraft();

    if (draftStatus) {

        draftStatus.textContent =
            "Previous application details restored. You can edit any information before submitting.";

    }

}

// 17. ACTIVATE APPLICANT AUTOCOMPLETE

if (studentNameInput) {

    loadPreviousApplicants();

    studentNameInput.addEventListener(
        "change",
        retrievePreviousApplicant
    );

}

// 18. CLEAR SAVED DRAFT

if (clearDraftButton) {

    clearDraftButton.addEventListener("click", function () {

        const confirmClear = confirm(
            "Are you sure you want to clear all current enrolment information and the saved draft?"
        );

        if (confirmClear) {

            localStorage.removeItem(draftKey);

            enrolmentForm.reset();

            updateFeeSummary();

            if (draftStatus) {

                draftStatus.textContent =
                    "Saved draft cleared. You can start a new application.";

            }

            if (formMessage) {
                formMessage.textContent = "";
            }

        }

    });

}

// 19. RESTORE SAVED DRAFT WHEN PAGE OPENS

restoreEnrolmentDraft();

// 20. SUBMIT ENROLMENT APPLICATION

if (enrolmentForm) {

    enrolmentForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const studentName = studentNameInput.value.trim();

        const studentEmail = studentEmailInput.value.trim();

        const studentPhone = studentPhoneInput.value.trim();

        const learningGoals = learningGoalsInput.value.trim();

        const selectedCourses = getSelectedCourses();

        const selectedCurrency = currencyChoice.value;

        const selectedPayment = paymentChoice.value;

        // Validate required information

        if (
            !studentName ||
            !studentEmail ||
            selectedCourses.length === 0 ||
            !selectedPayment
        ) {

            formMessage.textContent =
                "Please provide your name, email, select at least one course and choose a payment option.";

            return;

        }

        // Calculate combined course fees

        const totalNGN = selectedCourses.reduce(
            (total, course) => total + course.fee,
            0
        );

        const totalFee = selectedCurrency === "USD"
            ? totalNGN / NGN_PER_USD
            : totalNGN;

        const firstPayment = selectedPayment === "full"
            ? totalFee
            : totalFee * 0.60;

        const remainingBalance = selectedPayment === "full"
            ? 0
            : totalFee * 0.40;

        // Create application record

        const enrolment = {

            name: studentName,

            email: studentEmail,

            phone: studentPhone,

            courseIds: selectedCourses.map(course => course.id),

            courseNames: selectedCourses.map(course => course.name),

            courseDetails: selectedCourses.map(course => ({

                name: course.name,

                duration: course.duration,

                feeNGN: course.fee

            })),

            currency: selectedCurrency,

            paymentOption: selectedPayment,

            totalFee: Number(totalFee.toFixed(2)),

            initialPayment: Number(firstPayment.toFixed(2)),

            remainingBalance: Number(remainingBalance.toFixed(2)),

            learningGoals: learningGoals,

            date: new Date().toLocaleDateString()

        };

        // Save application

        try {

            const enrolments = getPreviousApplications();

            enrolments.push(enrolment);

            localStorage.setItem(
                applicationsKey,
                JSON.stringify(enrolments)
            );

            localStorage.setItem(
                latestApplicationKey,
                JSON.stringify(enrolment)
            );

            // Remove unfinished draft after successful local saving

            localStorage.removeItem(draftKey);

            // Update previous applicant suggestions

            loadPreviousApplicants();

            formMessage.textContent =
                `Thank you, ${studentName}! Your application for ${selectedCourses.length} course(s) has been recorded.`;

            // Open the Thank You page

            setTimeout(() => {

                window.location.href = "thankyou.html";

            }, 1500);

        } catch (error) {

            formMessage.textContent =
                "Your application could not be saved in this browser. Please try again.";

        }

    });

}


// ========================================
// 20. THANK YOU PAGE - APPLICATION SUMMARY
// ========================================

const receiptCourses = document.querySelector("#receipt-courses");

if (receiptCourses) {
    const latestApplication = JSON.parse(
        localStorage.getItem("skillBridgeLatestEnrolment")
    );

    const receiptMessage = document.querySelector("#receipt-message");

    if (latestApplication) {
        const currency = latestApplication.currency || "NGN";

        function receiptCurrency(amount) {
            return new Intl.NumberFormat(
                currency === "USD" ? "en-US" : "en-NG",
                {
                    style: "currency",
                    currency: currency
                }
            ).format(amount || 0);
        }

        document.querySelector("#receipt-name").textContent =
            latestApplication.name || "";

        document.querySelector("#receipt-email").textContent =
            latestApplication.email || "";

        document.querySelector("#receipt-phone").textContent =
            latestApplication.phone || "Not provided";

        document.querySelector("#receipt-payment").textContent =
            latestApplication.paymentOption === "instalments"
                ? "Instalments (60% initial payment and 40% balance)"
                : "Full payment";

        document.querySelector("#receipt-total").textContent =
            receiptCurrency(latestApplication.totalFee);

        document.querySelector("#receipt-initial").textContent =
            receiptCurrency(latestApplication.initialPayment);

        document.querySelector("#receipt-balance").textContent =
            receiptCurrency(latestApplication.remainingBalance);

        const courseDetails = latestApplication.courseDetails || [];

        receiptCourses.innerHTML = courseDetails.length
            ? courseDetails.map(course => {
                const courseFee = currency === "USD"
                    ? course.feeNGN / NGN_PER_USD
                    : course.feeNGN;

                return `
                    <div class="receipt-course">
                        <h3>${course.name}</h3>
                        <p>Duration: ${course.duration}</p>
                        <p>Course fee: ${receiptCurrency(courseFee)}</p>
                    </div>
                `;
            }).join("")
            : "<p>No course details were found.</p>";

        receiptMessage.textContent =
            "Your application summary is ready for review.";
    } else {
        receiptMessage.textContent =
            "No saved application was found. Please complete the enrolment form first.";
    }
}
