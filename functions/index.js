const functions = require("firebase-functions");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "YOUR_GMAIL@gmail.com",
    pass: "YOUR_APP_PASSWORD",
  },
});

exports.notifyParent = functions.firestore
  .document("users/{uid}")
  .onUpdate(async (change) => {
    const data = change.after.data();

    if (!data.parentEmail) return;

    const mail = {
      from: "StudyMate <YOUR_GMAIL@gmail.com>",
      to: data.parentEmail,
      subject: "Child Study Update",
      text: `
Total Minutes: ${data.totalMinutes}
Total Sessions: ${data.totalSessions}
Last Session: ${data.lastSessionAt?.toDate()}
`,
    };

    await transporter.sendMail(mail);
  });
