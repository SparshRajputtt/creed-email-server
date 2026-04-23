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

/**
 * SEND ORDER CONFIRMATION EMAIL
 */
app.post("/send-order-confirmation", async (req, res) => {
  try {
    const { email, orderData } = req.body;

    if (!email || !orderData) {
      return res.status(400).json({ success: false, message: "Missing fields" });
    }

    const itemsHtml = orderData.items
      .map(
        (item) => `
          <tr>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>$${(item.price || 0).toFixed(2)}</td>
            <td>$${((item.price || 0) * (item.quantity || 0)).toFixed(2)}</td>
          </tr>
        `
      )
      .join("");

    await sendEmail({
      email: email,
      subject: "Order Confirmation",
      template: null,
      data: {
        html: `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>Order Confirmation</title>
            <style>
              body {
                background-color: #ffffff;
                font-family: Arial, sans-serif;
                font-size: 16px;
                line-height: 1.4;
                color: #333333;
                margin: 0;
                padding: 0;
              }
              .container {
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
              }
              .message {
                font-size: 18px;
                font-weight: bold;
                margin-bottom: 20px;
              }
              .body {
                font-size: 16px;
                margin-bottom: 20px;
              }
              table {
                width: 100%;
                border-collapse: collapse;
                margin: 20px 0;
              }
              th, td {
                border: 1px solid #ddd;
                padding: 12px;
                text-align: left;
              }
              th {
                background-color: #f5f5f5;
                font-weight: bold;
              }
              .total {
                text-align: right;
                font-size: 18px;
                font-weight: bold;
                margin-top: 20px;
              }
              .support {
                font-size: 14px;
                color: #999999;
                margin-top: 20px;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="message">Order Confirmation</div>
              <div class="body">
                <p>Dear ${orderData.customerName},</p>
                <p>Thank you for your order! We are pleased to confirm that your order has been received and is being processed.</p>
                
                <h3>Order Details:</h3>
                <p><strong>Order Number:</strong> ${orderData.orderNumber}</p>
                <p><strong>Order Date:</strong> ${orderData.orderDate}</p>
                
                <h3>Items Ordered:</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Quantity</th>
                      <th>Price</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${itemsHtml}
                  </tbody>
                </table>
                
                <div class="total">
                  <p>Total: $${orderData.total}</p>
                </div>
                
                <p>We will notify you once your order has been shipped. If you have any questions about your order, please don't hesitate to contact us.</p>
              </div>
              <div class="support">If you have any questions or need assistance, please feel free to reach out to us at info@creed.com. We are here to help!</div>
            </div>
          </body>
          </html>
        `,
      },
    });

    res.status(200).json({ success: true, message: "Order confirmation email sent successfully" });
  } catch (err) {
    console.error("ORDER CONFIRMATION EMAIL ERROR:", err);
    res.status(500).json({ success: false, message: "Failed to send order confirmation email" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Email Server running on port ${PORT}`);
});
