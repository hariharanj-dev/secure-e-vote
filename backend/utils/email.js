const nodemailer = require('nodemailer');

// 💡 IMPORTANT: Ensure you have EMAIL_USER and EMAIL_PASS set in your .env file. 
// For Gmail, this should be an App Password, not your regular password.

// --- START: UPDATED TRANSPORTER CONFIGURATION ---
// This explicit configuration using host: 'smtp.gmail.com' and port: 587 (STARTTLS)
// is maintained because it successfully bypasses potential firewall blocks encountered 
// with the default configuration.
const transporter = nodemailer.createTransport({
    // Specify the host explicitly
    host: 'smtp.gmail.com', 
    // Use the less restricted port 587
    port: 587, 
    // Set secure to false for port 587
    secure: false, 
    auth: {
        user: process.env.EMAIL_USER, // e.g., your-app-email@gmail.com
        pass: process.env.EMAIL_PASS, // Your App Password
    },
    // Enforce TLS connection after initial connection (STARTTLS)
    tls: {
        // Helps ensure compatibility across environments
        ciphers: 'SSLv3' 
    }
});
// --- END: UPDATED TRANSPORTER CONFIGURATION ---

/**
 * Sends a registration confirmation email with the Voter ID.
 */
const sendRegistrationEmail = async (toEmail, firstName, voterId) => {
    const mailOptions = {
        from: `E-Voting Commission 🇮🇳 <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: `✅ Registration Successful - Your Voter ID for E-Voting`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2 style="color: #0891b2;">Namaste ${firstName},</h2>
                <p>Thank yourself for successfully registering with the E-Voting System.</p>
                <p>Your unique **Voter ID** is now active. Please use this ID and your PIN to log in:</p>
                <p style="background-color: #f0f9ff; padding: 15px; border: 1px solid #bae6fd; border-left: 5px solid #0891b2; font-size: 1.1em; font-weight: bold;">
                    Voter ID: ${voterId}
                </p>
                <p>For security, your PIN is not included in this email.</p>
                <p>We are committed to secure and fair elections. Happy Voting!</p>
                <hr style="border: none; border-top: 1px solid #eee; margin-top: 20px;">
                <p style="font-size: 0.8em; color: #777;">This is an automated security notification. Do not reply to this email.</p>
            </div>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email confirmation sent to: ${toEmail}`);
    } catch (error) {
        // The error object for ETIMEDOUT contains the message
        console.error(`ERROR sending confirmation email to ${toEmail}:`, error.message);
        // Important: We don't rethrow here. The registration succeeded, only the notification failed.
    }
};

module.exports = { sendRegistrationEmail };
