import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  }
});

// ✅ 1. Admin কে notify করার জন্য
export const notifyAdminEmail = async (type, content, storyId) => {
  try {
    await transporter.sendMail({
      from: `"${process.env.APP_NAME}" <${process.env.GMAIL_USER}>`, // ✅ .env থেকে APP_NAME
      to: process.env.ADMIN_EMAIL,
      subject: `🔔 New ${type} - Approval Needed`,
      html: `
        <h2>New ${type} Submitted</h2>
        <p><b>Content:</b></p>
        <blockquote style="border-left:4px solid #ccc;padding-left:10px">${content}</blockquote>
        <br>
        <a href="${process.env.CLIENT_URL}/admin" 
           style="background:#4CAF50;color:white;padding:10px 20px;text-decoration:none;border-radius:5px">
           Approve Now
        </a>
        <p style="color:#888;font-size:12px;margin-top:20px">Story ID: ${storyId}</p>
      `
    });
    console.log("✅ Admin email sent");
  } catch (err) {
    console.log("❌ Admin Email failed:", err.message);
  }
};

// ✅ 2. User কে email পাঠানোর জন্য
export const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({
      from: `"${process.env.APP_NAME}" <${process.env.GMAIL_USER}>`, // ✅ .env থেকে APP_NAME
      to,
      subject,
      html
    });
    console.log(`✅ Email sent to: ${to}`);
  } catch (err) {
    console.log("❌ User Email failed:", err.message);
    throw err;
  }
};