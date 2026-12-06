
// ============================================
// SKILLBRIDGE LEARNING ACADEMY
// WEBSITE JAVASCRIPT
// ============================================


// ============================================
// 1. CURRENT YEAR
// ============================================

const currentYear = document.querySelector("#current-year");

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}


// ============================================
// 2. COURSE INFORMATION
// ============================================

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


// ============================================
// 3. STORAGE SETTINGS AND CURRENCY
// ============================================

const draftKey = "skillbridgeEnrolmentDraft";
const receiptKey = "skillbridgeCurrentReceipt";

// Illustrative conversion rate. Update when required.
const NGN_PER_USD = 1386.57;


// ============================================
// 4. DISPLAY COURSES
// ============================================

function renderCourses(courseList) {
    const courseContainer = document.querySelector("#course-list");

    if (!courseContainer) {
        return;
    }

    courseContainer.innerHTML = courseList.map(course => `
        <article class="course-card">
            <h3>${course.name}</h3>
            <p>${course.description}</p>
            <p><strong>Category:</strong> ${course.category}</p>
            <p><strong>Duration:</strong> ${course.duration}</p>
            <p><strong>Fee:</strong> ₦${course.fee.toLocaleString("en-NG")}</p>
        </article>
    `).join("");
}

function displayCourses() {
    renderCourses(courses);
}

displayCourses();


// ============================================
// 5. COURSE FILTERING
// ============================================

const courseFilter = document.querySelector("#course-filter");

if (courseFilter) {
    courseFilter.addEventListener("change", () => {
        const selectedCategory = courseFilter.value;

        const filteredCourses = selectedCategory === "all"
            ? courses
            : courses.filter(course =>
                course.category.toLowerCase() === selectedCategory.toLowerCase()
            );

        renderCourses(filteredCourses);
    });
}


// ============================================
// 6. CURRENCY FORMATTING
// ============================================

function formatCurrency(amount, currency = "NGN") {
    return new Intl.NumberFormat(
        currency === "USD" ? "en-US" : "en-NG",
        {
            style: "currency",
            currency
        }
    ).format(amount);
}

function convertCurrency(amount, currency) {
    return currency === "USD" ? amount / NGN_PER_USD : amount;
}


// ============================================
// 7. ENROLMENT FORM ELEMENTS
// ============================================

const enrolmentForm =
    document.querySelector("#enrolment-form") ||
    document.querySelector("form");

const studentNameInput = document.querySelector("#student-name");
const studentEmailInput = document.querySelector("#student-email");
const studentPhoneInput = document.querySelector("#student-phone");
const learningGoalsInput = document.querySelector("#learning-goals");

const currencyChoice = document.querySelector("#currency-choice");
const paymentChoice = document.querySelector("#payment-choice");

const formMessage = document.querySelector("#form-message");
const draftStatus = document.querySelector("#draft-status");
const clearDraftButton = document.querySelector("#clear-draft");


// ============================================
// 8. GET SELECTED COURSES
// ============================================

function getSelectedCourses() {
    const selectedCheckboxes = document.querySelectorAll(
        'input[name="courseChoice"]:checked'
    );

    return Array.from(selectedCheckboxes)
        .map(checkbox => courses.find(course => course.id === checkbox.value))
        .filter(course => course !== undefined);
}


// ============================================
// 9. UPDATE ENROLMENT FEE SUMMARY
// ============================================

function updateFeeSummary() {
    const selectedCourses = getSelectedCourses();

    const currency = currencyChoice?.value || "";
    const payment = paymentChoice?.value || "full";

    const courseSummary = document.querySelector("#fee-course");
    const totalSummary = document.querySelector("#fee-total");
    const firstPaymentSummary = document.querySelector("#fee-first-payment");
    const balanceSummary = document.querySelector("#fee-balance");

    // Wait until at least one course and a currency are selected.
    if (selectedCourses.length === 0 || !currency) {

        if (courseSummary) {
            courseSummary.textContent = selectedCourses.length === 0
                ? "Select at least one course to view your fee."
                : "Please select your preferred currency to view the fees.";
        }

        if (totalSummary) {
            totalSummary.textContent =
                "Combined course fee: Not yet available";
        }

        if (firstPaymentSummary) {
            firstPaymentSummary.textContent =
                "Initial payment: Not yet available";
        }

        if (balanceSummary) {
            balanceSummary.textContent =
                "Remaining balance: Not yet available";
        }

        return {
            selectedCourses,
            currency,
            payment,
            totalNGN: 0,
            totalFee: 0,
            initialPayment: 0,
            remainingBalance: 0
        };
    }

    const totalNGN = selectedCourses.reduce(
        (total, course) => total + course.fee,
        0
    );

    const totalFee = convertCurrency(totalNGN, currency);

    const initialPayment = payment === "instalments"
        ? totalFee * 0.60
        : totalFee;

    const remainingBalance = totalFee - initialPayment;

    if (courseSummary) {
        courseSummary.innerHTML = selectedCourses.map(course => `
            <p>
                <strong>${course.name}</strong> -
                ${course.duration} -
                ${formatCurrency(
            convertCurrency(course.fee, currency),
            currency
        )}
            </p>
        `).join("");
    }

    if (totalSummary) {
        totalSummary.textContent =
            `Combined course fee: ${formatCurrency(totalFee, currency)}`;
    }

    if (firstPaymentSummary) {
        firstPaymentSummary.textContent =
            payment === "instalments"
                ? `Initial payment (60%): ${formatCurrency(initialPayment, currency)}`
                : `Full payment: ${formatCurrency(initialPayment, currency)}`;
    }

    if (balanceSummary) {
        balanceSummary.textContent =
            `Remaining balance (40%): ${formatCurrency(remainingBalance, currency)}`;
    }

    return {
        selectedCourses,
        currency,
        payment,
        totalNGN,
        totalFee,
        initialPayment,
        remainingBalance
    };
}


// ============================================
// 10. LISTEN FOR COURSE AND PAYMENT CHANGES
// ============================================

const courseCheckboxes = document.querySelectorAll(
    'input[name="courseChoice"]'
);

courseCheckboxes.forEach(checkbox => {
    checkbox.addEventListener("change", () => {
        updateFeeSummary();
        saveEnrolmentDraft();
    });
});

if (currencyChoice) {
    currencyChoice.addEventListener("change", () => {
        updateFeeSummary();
        saveEnrolmentDraft();
    });
}

if (paymentChoice) {
    paymentChoice.addEventListener("change", () => {
        updateFeeSummary();
        saveEnrolmentDraft();
    });
}


// ============================================
// 11. SAVE UNFINISHED ENROLMENT FORM
// ============================================

function saveEnrolmentDraft() {
    if (!studentNameInput) {
        return;
    }

    const draft = {
        name: studentNameInput.value,
        email: studentEmailInput?.value || "",
        phone: studentPhoneInput?.value || "",
        learningGoals: learningGoalsInput?.value || "",
        selectedCourses: getSelectedCourses().map(course => course.id),
        currency: currencyChoice?.value || "",
        payment: paymentChoice?.value || "full"
    };

    try {
        localStorage.setItem(draftKey, JSON.stringify(draft));

        if (draftStatus) {
            draftStatus.textContent =
                "Your information is being saved automatically.";
        }
    } catch (error) {
        console.error("Unable to save enrolment information:", error);

        if (draftStatus) {
            draftStatus.textContent =
                "Your information could not be saved on this device.";
        }
    }
}


// ============================================
// 12. RESTORE UNFINISHED ENROLMENT FORM
// ============================================

function restoreEnrolmentDraft() {
    if (!studentNameInput) {
        return;
    }

    let savedDraft;

    try {
        savedDraft = localStorage.getItem(draftKey);
    } catch (error) {
        console.error("Unable to access saved enrolment information:", error);
        updateFeeSummary();
        return;
    }

    if (!savedDraft) {
        updateFeeSummary();
        return;
    }

    try {
        const draft = JSON.parse(savedDraft);

        studentNameInput.value = draft.name || "";

        if (studentEmailInput) {
            studentEmailInput.value = draft.email || "";
        }

        if (studentPhoneInput) {
            studentPhoneInput.value = draft.phone || "";
        }

        if (learningGoalsInput) {
            learningGoalsInput.value = draft.learningGoals || "";
        }

        if (currencyChoice) {
            currencyChoice.value = draft.currency || "";
        }

        if (paymentChoice) {
            paymentChoice.value = draft.payment || "full";
        }

        courseCheckboxes.forEach(checkbox => {
            checkbox.checked = (draft.selectedCourses || []).includes(
                checkbox.value
            );
        });

        updateFeeSummary();

        if (draftStatus) {
            draftStatus.textContent =
                "Your saved information has been restored.";
        }

    } catch (error) {
        console.error("Unable to restore saved enrolment information:", error);
        updateFeeSummary();
    }
}


// ============================================
// 13. AUTOMATIC DRAFT SAVING
// ============================================

if (enrolmentForm) {
    enrolmentForm.addEventListener("input", saveEnrolmentDraft);
    enrolmentForm.addEventListener("change", saveEnrolmentDraft);
}


// ============================================
// 14. CLEAR SAVED DRAFT
// ============================================

if (clearDraftButton) {
    clearDraftButton.addEventListener("click", () => {
        const confirmed = confirm(
            "Are you sure you want to clear your saved enrolment information?"
        );

        if (!confirmed) {
            return;
        }

        try {
            localStorage.removeItem(draftKey);
        } catch (error) {
            console.error("Unable to clear saved enrolment information:", error);
        }

        if (enrolmentForm) {
            enrolmentForm.reset();
        }

        updateFeeSummary();

        if (draftStatus) {
            draftStatus.textContent = "Saved information has been cleared.";
        }

        if (formMessage) {
            formMessage.textContent = "";
        }
    });
}


// ============================================
// 15. RESTORE DRAFT WHEN PAGE LOADS
// ============================================

restoreEnrolmentDraft();


// ============================================
// 16. PRESELECT COURSE FROM COURSES PAGE
// ============================================

const urlParameters = new URLSearchParams(window.location.search);
const requestedCourse = urlParameters.get("course");

const validCourse = courses.some(
    course => course.id === requestedCourse
);

if (validCourse && courseCheckboxes.length) {
    courseCheckboxes.forEach(checkbox => {
        checkbox.checked = checkbox.value === requestedCourse;
    });

    updateFeeSummary();
    saveEnrolmentDraft();
}


// ============================================
// 17. SUBMIT ENROLMENT APPLICATION
// ============================================

if (enrolmentForm) {
    enrolmentForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = studentNameInput?.value.trim() || "";
        const email = studentEmailInput?.value.trim() || "";
        const phone = studentPhoneInput?.value.trim() || "";
        const learningGoals = learningGoalsInput?.value.trim() || "";

        // Calculate the fee summary once.
        const feeSummary = updateFeeSummary();

        // Validate applicant's name and email.
        if (!name || !email) {
            if (formMessage) {
                formMessage.textContent =
                    "Please provide your name and email address.";
            }
            return;
        }

        // Validate preferred currency.
        if (!feeSummary.currency) {
            if (formMessage) {
                formMessage.textContent =
                    "Please select your preferred currency.";
            }
            return;
        }

        // Validate email address.
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            if (formMessage) {
                formMessage.textContent =
                    "Please enter a valid email address.";
            }
            return;
        }

        // Ensure at least one course is selected.
        if (feeSummary.selectedCourses.length === 0) {
            if (formMessage) {
                formMessage.textContent =
                    "Please select at least one course.";
            }
            return;
        }

        // Prepare the current applicant's application record.
        const enrolmentRecord = {
            name,
            email,
            phone,

            courseIds: feeSummary.selectedCourses.map(course => course.id),

            courseNames: feeSummary.selectedCourses.map(course => course.name),

            courseDetails: feeSummary.selectedCourses.map(course => ({
                name: course.name,
                duration: course.duration,
                feeNGN: course.fee
            })),

            currency: feeSummary.currency,
            paymentOption: feeSummary.payment,
            totalFee: feeSummary.totalFee,
            totalNGN: feeSummary.totalNGN,
            initialPayment: feeSummary.initialPayment,
            remainingBalance: feeSummary.remainingBalance,
            learningGoals,
            date: new Date().toISOString()
        };

        try {
            // Store the receipt temporarily for the Thank You page.
            sessionStorage.setItem(
                receiptKey,
                JSON.stringify(enrolmentRecord)
            );

            // Remove the unfinished application draft.
            localStorage.removeItem(draftKey);

            // Clear the form after successful submission.
            enrolmentForm.reset();

            updateFeeSummary();

            if (formMessage) {
                formMessage.textContent = "";
            }

            if (draftStatus) {
                draftStatus.textContent = "";
            }

            // Redirect to the Thank You page.
            window.location.href = "thankyou.html";

        } catch (error) {
            console.error("Unable to process application:", error);

            if (formMessage) {
                formMessage.textContent =
                    "Your application could not be processed. Please try again.";
            }
        }
    });
}


// ============================================
// 18. THANK YOU PAGE - APPLICATION SUMMARY
// ============================================

const receiptCourses = document.querySelector("#receipt-courses");

if (receiptCourses) {
    const receiptMessage = document.querySelector("#receipt-message");

    const receiptFields = {
        name: document.querySelector("#receipt-name"),
        email: document.querySelector("#receipt-email"),
        phone: document.querySelector("#receipt-phone"),
        payment: document.querySelector("#receipt-payment"),
        total: document.querySelector("#receipt-total"),
        initial: document.querySelector("#receipt-initial"),
        balance: document.querySelector("#receipt-balance")
    };

    let latestApplication = null;

    try {
        latestApplication = JSON.parse(
            sessionStorage.getItem(receiptKey)
        );
    } catch (error) {
        console.error("Unable to read application receipt:", error);
    }

    // Remove the stored receipt after reading it.
    // It remains visible on this page until the page is refreshed.
    sessionStorage.removeItem(receiptKey);

    if (latestApplication) {
        const currency = latestApplication.currency || "NGN";

        if (receiptFields.name) {
            receiptFields.name.textContent = latestApplication.name || "";
        }

        if (receiptFields.email) {
            receiptFields.email.textContent = latestApplication.email || "";
        }

        if (receiptFields.phone) {
            receiptFields.phone.textContent =
                latestApplication.phone || "Not provided";
        }

        if (receiptFields.payment) {
            receiptFields.payment.textContent =
                latestApplication.paymentOption === "instalments"
                    ? "Instalments (60% initial payment and 40% balance)"
                    : "Full payment";
        }

        if (receiptFields.total) {
            receiptFields.total.textContent =
                formatCurrency(latestApplication.totalFee, currency);
        }

        if (receiptFields.initial) {
            receiptFields.initial.textContent =
                formatCurrency(latestApplication.initialPayment, currency);
        }

        if (receiptFields.balance) {
            receiptFields.balance.textContent =
                formatCurrency(latestApplication.remainingBalance, currency);
        }

        const courseDetails = latestApplication.courseDetails || [];

        receiptCourses.innerHTML = courseDetails.length
            ? courseDetails.map(course => {
                const courseFee = convertCurrency(course.feeNGN, currency);

                return `
                    <div class="receipt-course">
                        <h3>${course.name}</h3>
                        <p>Duration: ${course.duration}</p>
                        <p>Course fee: ${formatCurrency(courseFee, currency)}</p>
                    </div>
                `;
            }).join("")
            : "<p>No course details were found.</p>";

        if (receiptMessage) {
            receiptMessage.textContent =
                "Your application summary is ready for review.";
        }

    } else {
        // Do not display applicant details when no receipt exists.
        Object.values(receiptFields).forEach(field => {
            if (field) {
                field.textContent = "";
            }
        });

        receiptCourses.innerHTML = "";

        if (receiptMessage) {
            receiptMessage.textContent =
                "No active application receipt was found. Please complete the enrolment form to submit a new application.";
        }
    }
}
