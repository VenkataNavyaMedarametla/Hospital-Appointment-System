document.addEventListener('DOMContentLoaded', () => {

    // ================= 1. MEDICAL DATA =================

    const medicalData = {

        "General Medicine": {
            docs: [
                "Dr. Sharma | MBBS, MD (Internal) | 12 Yrs Exp",
                "Dr. Rao | MBBS | 8 Yrs Exp"
            ],
            limit: 5
        },

        "Cardiology": {
            docs: [
                "Dr. Gupta | MBBS, MS, M.Ch (Cardio) | 15 Yrs Exp",
                "Dr. Iyer | MBBS, MD | 10 Yrs Exp"
            ],
            limit: 3
        },

        "Neurology": {
            docs: [
                "Dr. Khan | MBBS, MD, DM (Neuro) | 20 Yrs Exp",
                "Dr. Singh | MBBS, MD | 9 Yrs Exp"
            ],
            limit: 3
        },

        "Dermatology": {
            docs: [
                "Dr. Kapoor | MBBS, DDVL (Skin) | 11 Yrs Exp",
                "Dr. Malhotra | MBBS, MD | 7 Yrs Exp"
            ],
            limit: 4
        },

        "Orthopedics": {
            docs: [
                "Dr. Verma | MS (Orthopedics) | 14 Yrs Exp",
                "Dr. Reddy | MBBS, MS | 10 Yrs Exp"
            ],
            limit: 4
        }

    };

    // ================= 2. DOM ELEMENTS =================

    const bookingForm =
        document.getElementById('bookingForm');

    const deptSelect =
        document.getElementById('deptSelect');

    const docSelect =
        document.getElementById('docSelect');

    const appDateInput =
        document.getElementById('appDate');

    const bodyParts =
        document.querySelectorAll('.body-part');

    const symptomsArea =
        document.getElementById('symptoms');

    const severitySelect =
        document.getElementById('severity');

    const submitBtn =
        bookingForm.querySelector('.btn-submit');

    const urgencyNotice =
        document.getElementById('urgencyNotice');

    // ================= 3. AI SYMPTOMS =================

    const criticalKeywords = [

        "chest pain",
        "breathless",
        "bleeding",
        "unconscious",
        "stroke",
        "seizure",
        "fracture",
        "severe"

    ];

    if (symptomsArea) {

        symptomsArea.addEventListener(

            'input',

            (e) => {

                const text =
                    e.target.value.toLowerCase();

                const isCritical =
                    criticalKeywords.some(

                        keyword =>
                        text.includes(keyword)

                    );

                if (isCritical) {

                    severitySelect.value = "High";

                    submitBtn.classList.add(
                        'pulse-urgent'
                    );

                    if (urgencyNotice) {

                        urgencyNotice.style.display =
                            "block";

                    }

                } else {

                    submitBtn.classList.remove(
                        'pulse-urgent'
                    );

                    if (urgencyNotice) {

                        urgencyNotice.style.display =
                            "none";

                    }

                }

            }

        );

    }

    // ================= 4. DOCTOR AVAILABILITY =================

    const updateDoctorList = async () => {

        const dept =
            deptSelect.value;

        const selectedDate =
            appDateInput.value;

        const appointments =
            await getAppointments();

        docSelect.innerHTML =
            '<option value="">Select Doctor</option>';

        if (
            dept &&
            medicalData[dept]
        ) {

            docSelect.disabled = false;

            const deptLimit =
                medicalData[dept].limit;

            medicalData[dept].docs.forEach(

                docDetail => {

                    let statusMsg =
                        "Available";

                    let isFull =
                        false;

                    if (selectedDate) {

                        const bookedCount =
                            appointments.filter(

                                app =>

                                app.doctor.includes(
                                    docDetail.split('|')[0].trim()
                                )

                                &&

                                (
                                    app.appointment_date &&
                                    app.appointment_date.startsWith(selectedDate)
                                )

                                &&

                                app.status !== 'cancelled'

                            ).length;

                        const remaining =
                            deptLimit - bookedCount;

                        if (remaining <= 0) {

                            statusMsg = "FULL";

                            isFull = true;

                        }

                        else if (remaining <= 2) {

                            statusMsg =
                                `High Demand: ${remaining} left`;

                        }

                        else {

                            statusMsg =
                                `${remaining} slots left`;

                        }

                    }

                    const opt =
                        document.createElement('option');

                    opt.value =
                        `${docDetail} (${statusMsg})`;

                    opt.textContent =
                        `${docDetail} — [${statusMsg}]`;

                    if (isFull) {

                        opt.disabled = true;

                    }

                    docSelect.appendChild(opt);

                }

            );

        }

        else {

            docSelect.disabled = true;

        }

    };

    // ================= 5. BODY MAP =================

    bodyParts.forEach(part => {

        part.addEventListener('click', function () {

            const targetDept =
                this.getAttribute('data-dept');

            bodyParts.forEach(

                p => p.classList.remove(
                    'selected-part'
                )

            );

            this.classList.add(
                'selected-part'
            );

            deptSelect.value =
                targetDept;

            updateDoctorList();

            docSelect.scrollIntoView({

                behavior: 'smooth',

                block: 'center'

            });

        });

    });

    deptSelect.addEventListener(
        'change',
        updateDoctorList
    );

    appDateInput.addEventListener(
        'change',
        updateDoctorList
    );

    // ================= 6. GEOLOCATION =================

    const geoBtn =
        document.getElementById('geoBtn');

    const addressInput =
        document.getElementById('address');

    const geoStatus =
        document.getElementById('geoStatus');

    if (geoBtn) {

        geoBtn.addEventListener('click', () => {

            if (!navigator.geolocation) {

                alert(
                    "Geolocation is not supported by your browser."
                );

                return;

            }

            if (geoStatus) {

                geoStatus.style.display = 'block';

                geoStatus.textContent =
                    "📍 Locating you...";

            }

            navigator.geolocation.getCurrentPosition(

                async (position) => {

                    const lat =
                        position.coords.latitude;

                    const lon =
                        position.coords.longitude;

                    try {

                        const response = await fetch(

                            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`

                        );

                        const data =
                            await response.json();

                        if (
                            data &&
                            data.display_name
                        ) {

                            addressInput.value =
                                data.display_name;

                            geoStatus.textContent =
                                "✅ Location found!";

                        }

                    } catch (error) {

                        console.error(error);

                        geoStatus.textContent =
                            "❌ Could not fetch address";

                    }

                },

                (error) => {

                    console.warn(error);

                    geoStatus.textContent =
                        "⚠️ Location access denied";

                }

            );

        });

    }

    // ================= 7. FORM SUBMIT =================

    bookingForm.addEventListener(

        'submit',

        async (e) => {

            e.preventDefault();

            const formData =
                new FormData(bookingForm);

            const data =
                Object.fromEntries(
                    formData.entries()
                );

            // VALIDATE DOCTOR

            if (

                !data.doctor ||

                data.doctor.includes("(FULL)")

            ) {

                alert(
                    "Please select available doctor"
                );

                return;

            }

            try {

                // DIRECT SAVE TO DATABASE

                const response = await fetch(

                    'http://localhost:3000/api/appointments',

                    {

                        method: 'POST',

                        headers: {

                            'Content-Type':
                                'application/json'

                        },

                        body: JSON.stringify(data)

                    }

                );

                const result =
                    await response.json();

                if (response.ok) {

                    alert(
                        "Appointment booked successfully"
                    );

                    bookingForm.reset();

                    window.location.href =
                        "home.html";

                }

                else {

                    alert(

                        result.error ||

                        "Booking failed"

                    );

                }

            }

            catch (error) {

                console.error(error);

                alert(
                    "Server error"
                );

            }

        }

    );

});