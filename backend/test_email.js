const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'asivasabariganesan@gmail.com',         // <-- REPLACE with your Gmail address
    pass: 'azba osyp mziq ktqf',      // <-- REPLACE with your Gmail App Password
  },
});

const mailOptions = {
  from: 'asivasabariganesan@gmail.com',           // <-- REPLACE with your Gmail address
  to: 'asivasabariganesan@g
  mail.com',             // <-- REPLACE with your Gmail address
  subject: 'Test Email from Devs Society Backend',
  text: 'This is a test email to verify SMTP configuration.',
};

transporter.sendMail(mailOptions, (err, info) => {
  if (err) {
    console.error('Error sending test email:', err);
  } else {
    console.log('Test email sent:', info.response);
  }
  process.exit(0);
});