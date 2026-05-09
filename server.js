const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const app = express();
const PORT = 3000;

app.use(cors());

app.use(bodyParser.json());

const db = mysql.createConnection({

    host: 'localhost',

    user: 'root',

    password: 'root1234',

    database: 'hospital_appointment_system'

});

db.connect((err) => {

    if (err) {

        console.log(
            '❌ Database connection failed:'
        );

        console.log(err);

        return;

    }

    console.log(
        '✅ Connected to MySQL Database'
    );

});

const transporter = nodemailer.createTransport({

    service: 'gmail',

    auth: {

        user:
            'navyamedarametla27@gmail.com',

        pass:
            'abllwsvgcabsgmiq'

    }

});

function sendEmail(
    to,
    subject,
    text
) {

    const mailOptions = {

        from:
            'CarePoint Hospital <navyamedarametla27@gmail.com>',

        to,

        subject,

        text

    };

    transporter.sendMail(

        mailOptions,

        (error, info) => {

            if (error) {

                console.log(
                    '❌ Email Error:'
                );

                console.log(error);

            }

            else {

                console.log(
                    '📧 Email Sent:'
                );

                console.log(info.response);

            }

        }

    );

}

app.get('/', (req, res) => {

    res.send(
        'Hospital Appointment API Running'
    );

});

app.post(

    '/api/appointments',

    (req, res) => {

        try {

            const data =
                req.body;

            console.log(
                'APPOINTMENT DATA:',
                data
            );

            const query = `

                INSERT INTO appointments (

                    name,
                    email,
                    phone,
                    dob,
                    blood_group,
                    appointment_date,
                    department,
                    doctor,
                    severity,
                    address,
                    symptoms,
                    status

                )

                VALUES (

                    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?

                )

            `;

            const values = [

                data.name || '',

                data.email || '',

                data.phone || '',

                data.dob || '',

                data.bloodGroup || '',

                data.appointmentDate || '',

                data.department || '',

                data.doctor || '',

                data.severity || '',

                data.address || '',

                data.symptoms || '',

                'pending'

            ];

            db.query(

                query,

                values,

                (err, result) => {

                    if (err) {

                        console.log(
                            '❌ INSERT ERROR:'
                        );

                        console.log(err);

                        return res.status(500).json({

                            error:
                                'Database insert failed'

                        });

                    }

                    const subject =
                        'Appointment Request Received';

                    const message = `

Dear ${data.name},

Your appointment request has been received successfully.

Doctor:
${data.doctor}

Department:
${data.department}

Appointment Date:
${data.appointmentDate}

Status:
Pending

Regards,
CarePoint Hospital

                    `;

                    sendEmail(

                        data.email,

                        subject,

                        message

                    );

                    res.status(200).json({

                        success: true,

                        message:
                            'Appointment booked successfully',

                        appointmentId:
                            result.insertId

                    });

                }

            );

        }

        catch (error) {

            console.log(
                '❌ SERVER ERROR:'
            );

            console.log(error);

            res.status(500).json({

                error:
                    'Internal server error'

            });

        }

    }

);

app.get(

    '/api/appointments',

    (req, res) => {

        const query = `

            SELECT * FROM appointments
            ORDER BY created_at DESC

        `;

        db.query(

            query,

            (err, results) => {

                if (err) {

                    console.log(
                        '❌ FETCH ERROR:'
                    );

                    console.log(err);

                    return res.status(500).json({

                        error:
                            'Database fetch failed'

                    });

                }

                res.json(results);

            }

        );

    }

);

app.put(

    '/api/appointments/:id',

    (req, res) => {

        const id =
            req.params.id;

        const status =
            req.body.status;

        const updateQuery = `

            UPDATE appointments
            SET status = ?
            WHERE id = ?

        `;

        db.query(

            updateQuery,

            [status, id],

            (err, result) => {

                if (err) {

                    console.log(
                        '❌ UPDATE ERROR:'
                    );

                    console.log(err);

                    return res.status(500).json({

                        error:
                            'Status update failed'

                    });

                }

                const selectQuery = `

                    SELECT * FROM appointments
                    WHERE id = ?

                `;

                db.query(

                    selectQuery,

                    [id],

                    (err, rows) => {

                        if (
                            err ||
                            rows.length === 0
                        ) {

                            return res.json({

                                message:
                                    'Status updated'

                            });

                        }

                        const appointment =
                            rows[0];

                        let subject =
                            '';

                        let message =
                            '';
                        if (
                            status ===
                            'confirmed'
                        ) {

                            subject =
                                'Appointment Confirmed';

                            message = `

Dear ${appointment.name},

Your appointment has been confirmed.

Doctor:
${appointment.doctor}

Department:
${appointment.department}

Appointment Date:
${new Date(
appointment.appointment_date
).toDateString()}

Regards,
CarePoint Hospital

                            `;

                        }

                        // CANCELLED

                        else if (
                            status ===
                            'cancelled'
                        ) {

                            subject =
                                'Appointment Cancelled';

                            message = `

Dear ${appointment.name},

Your appointment has been cancelled.

Please book another appointment.

Regards,
CarePoint Hospital

                            `;

                        }

                        if (subject) {

                            sendEmail(

                                appointment.email,

                                subject,

                                message

                            );

                        }

                        res.json({

                            success: true,

                            message:
                                'Appointment status updated'

                        });
                    }
                );
            }
        );
    }
);

app.listen(

    PORT,

    () => {

        console.log(

            `✅ Server running on http://localhost:${PORT}`

        );
    }
);