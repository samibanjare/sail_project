import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create reusable transporter
const createTransporter = () => {
    const service = process.env.EMAIL_SERVICE?.toLowerCase() || 'gmail';

    const transporterOptions = {
        service: service === 'gmail' ? 'gmail' : undefined,
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT ? parseInt(process.env.EMAIL_PORT) : 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        // Recommended settings for better deliverability
        pool: true,
        maxConnections: 5,
        maxMessages: 100,
    };

    // Remove undefined values
    Object.keys(transporterOptions).forEach(key => {
        if (transporterOptions[key] === undefined) {
            delete transporterOptions[key];
        }
    });

    return nodemailer.createTransport(transporterOptions);
};

const transporter = createTransporter();

/**
 * Send Email Utility
 * @param {Object} options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - HTML content
 * @param {string} [options.text] - Plain text fallback (optional)
 * @param {string} [options.from] - Custom from name/email
 */
const sendEmail = async ({ to, subject, html, text, from }) => {
    try {
        if (!to || !subject || !html) {
            throw new Error("Missing required fields: to, subject, or html");
        }

        const mailOptions = {
            from: from || `"${process.env.APP_NAME || 'Sail App'}" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html,
            text: text || html.replace(/<[^>]+>/g, ''), // Auto-generate plain text if not provided
        };

        const info = await transporter.sendMail(mailOptions);

        console.log(`✅ Email sent successfully to: ${to}`);
        console.log(`   Message ID: ${info.messageId}`);

        return { success: true, messageId: info.messageId };

    } catch (error) {
        console.error("❌ Email sending failed:", error.message);

        // Provide more helpful error messages
        if (error.code === 'EAUTH') {
            throw new Error("Email authentication failed. Check EMAIL_USER and EMAIL_PASS.");
        }
        if (error.code === 'ECONNECTION') {
            throw new Error("Could not connect to email server. Check your EMAIL_HOST and port.");
        }

        throw new Error(`Failed to send email: ${error.message}`);
    }
};

export default sendEmail;