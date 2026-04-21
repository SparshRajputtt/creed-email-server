// emailServer.js
const express = require("express");
const cors = require("cors");
require("dotenv").config();

// use your existing SMTP utility
const { sendEmail } = require("./utils/emailService");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.EMAIL_SERVER_PORT || 9999;

/**
 * SEND OTP FOR REGISTRATION
 */
app.post("/send-otp", async (req, res) => {
  try {
    const { identifier, otp, name } = req.body;

    if (!identifier || !otp) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    await sendEmail({
      email: identifier,
      subject: "Your Creed OTP Code",
      template: "emailVerification",
      data: { name, otp },
    });

    res.status(200).json({ success: true, message: "OTP email sent successfully" });
  } catch (err) {
    console.error("OTP EMAIL ERROR:", err);
    res.status(500).json({ success: false, message: "Failed to send OTP email" });
  }
});

/**
 * SEND PASSWORD RESET EMAIL
 */
app.post("/send-password-reset", async (req, res) => {
  try {
    const { email, resetUrl, name } = req.body;

    if (!email || !resetUrl) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    await sendEmail({
      email: email,
      subject: "Reset Your Password",
      template: "passwordReset",
      data: { name, resetUrl },
    });

    res.status(200).json({ success: true, message: "Password reset email sent" });
  } catch (err) {
    console.error("PASSWORD RESET EMAIL ERROR:", err);
    res.status(500).json({ success: false, message: "Failed to send reset email" });
  }
});

/**
 * SEND EMAIL VERIFICATION EMAIL
 */
app.post("/send-email-verification", async (req, res) => {
  try {
    const { email, verificationUrl, name } = req.body;

    if (!email || !verificationUrl) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    await sendEmail({
      email: email,
      subject: "Verify Your Creed Email",
      template: "emailVerification",
      data: { name, verificationUrl },
    });

    res.status(200).json({ success: true, message: "Verification email sent" });
  } catch (err) {
    console.error("VERIFICATION EMAIL ERROR:", err);
    res.status(500).json({ success: false, message: "Failed to send verification email" });
  }
});

/**
 * SEND CONTACT ADMIN EMAIL
 */

app.post("/send-contact-admin", async (req, res) => {
  try {
    const { adminEmail, formData, userEmail } = req.body;

    await sendEmail({
      email: adminEmail,
      subject: `New Contact Request from ${formData.name}`,
      template: null,
      data: {
        html: `
          <h2>New Contact Request</h2>
          <p><strong>Name:</strong> ${formData.name}</p>
          <p><strong>Email:</strong> ${formData.email}</p>
          <p><strong>Phone:</strong> ${formData.phone}</p>
          <p><strong>Subject:</strong> ${formData.subject}</p>
          <p><strong>Category:</strong> ${formData.category}</p>
          <p><strong>Message:</strong> ${formData.message}</p>
        `,
      },
    });

    res.json({ success: true });
  } catch (err) {
    console.error("CONTACT ADMIN EMAIL ERROR:", err);
    res.status(500).json({ success: false });
  }
});

/**
 * SEND AUTO REPLY EMAIL
 */

app.post("/send-contact-auto-reply", async (req, res) => {
  try {
    const { email, name } = req.body;

    await sendEmail({
      email: email,
      subject: "We received your message",
      template: null,
      data: {
        html: `
          <h2>Hi ${name},</h2>
          <p>Thank you for contacting us. We have received your message and will get back to you within 24 hours.</p>
          <p>Regards,<br/>Creed Team</p>
        `,
      },
    });

    res.json({ success: true });
  } catch (err) {
    console.error("AUTO REPLY EMAIL ERROR:", err);
    res.status(500).json({ success: false });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Email Server running on port ${PORT}`);
});
