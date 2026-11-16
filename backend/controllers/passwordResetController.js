
import bcrypt from 'bcrypt';

import {
    findStudentByEmail,
    updateStudentPassword
} from '../models/studentModel.js';

import {
    generateOTP,
    hashOTP,
    verifyOTP
} from '../utils/otpUtils.js';

import {
    saveOTP,
    findOTPByEmail,
    deleteOTP,
    getOTPCollection
} from '../models/otpModel.js';

import { sendEmail } from '../services/emailService.js';


const RESET_PURPOSE = 'password-reset';


export const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid email address.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const student = await findStudentByEmail(normalizedEmail);

        // Use a generic response to avoid revealing registered accounts.
        if (!student || !student.isEmailVerified) {
            return res.status(200).json({
                success: true,
                message: 'If your verified email is registered, you will receive a password reset OTP.'
            });
        }

        const existingOTP = await findOTPByEmail(
            normalizedEmail,
            RESET_PURPOSE
        );

        if (existingOTP) {
            const timePassed =
                Date.now() - new Date(existingOTP.createdAt).getTime();

            const cooldown = 60 * 1000;

            if (timePassed < cooldown) {
                const remainingSeconds = Math.ceil(
                    (cooldown - timePassed) / 1000
                );

                return res.status(429).json({
                    success: false,
                    message: `Please wait ${remainingSeconds} seconds before requesting another OTP.`
                });
            }
        }

        const otp = generateOTP();
        const otpHash = hashOTP(otp);

        await saveOTP(
            normalizedEmail,
            otpHash,
            RESET_PURPOSE
        );

        try {
            await sendEmail(
                normalizedEmail,
                'StudyPilot AI - Password Reset OTP',
                `
                    <div style="font-family: Arial, sans-serif; padding: 20px;">
                        <h2>StudyPilot AI</h2>

                        <p>Hello ${student.name},</p>

                        <p>
                            We received a request to reset your
                            StudyPilot AI account password.
                        </p>

                        <p>Your password reset OTP is:</p>

                        <h1 style="letter-spacing: 8px;">${otp}</h1>

                        <p>This OTP is valid for 5 minutes.</p>

                        <p>
                            If you did not request this password reset,
                            you can safely ignore this email.
                        </p>

                        <p>Do not share this OTP with anyone.</p>

                        <strong>StudyPilot AI Team</strong>
                    </div>
                `
            );
        } catch (emailError) {
            await deleteOTP(normalizedEmail, RESET_PURPOSE);
            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: 'If your verified email is registered, you will receive a password reset OTP.'
        });

    } catch (error) {
        console.error('Password reset OTP error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to process your password reset request.'
        });
    }
};


export const resetStudentPassword = async (req, res) => {
    try {
        const {
            email,
            otp,
            newPassword,
            confirmPassword
        } = req.body;

        if (!email || !otp || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid six-digit OTP.'
            });
        }

        if (
            typeof newPassword !== 'string' ||
            newPassword.length < 8
        ) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters.'
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match.'
            });
        }

        const student = await findStudentByEmail(normalizedEmail);

        if (!student || !student.isEmailVerified) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired password reset request.'
            });
        }

        const otpRecord = await findOTPByEmail(
            normalizedEmail,
            RESET_PURPOSE
        );

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: 'OTP not found. Please request a new OTP.'
            });
        }

        if (new Date() > new Date(otpRecord.expiresAt)) {
            await deleteOTP(normalizedEmail, RESET_PURPOSE);

            return res.status(400).json({
                success: false,
                message: 'OTP has expired. Please request a new OTP.'
            });
        }

        if (otpRecord.attempts >= 5) {
            await deleteOTP(normalizedEmail, RESET_PURPOSE);

            return res.status(429).json({
                success: false,
                message: 'Too many incorrect attempts. Please request a new OTP.'
            });
        }

        const isOTPValid = verifyOTP(otp, otpRecord.otpHash);

        if (!isOTPValid) {
            await getOTPCollection().updateOne(
                {
                    _id: otpRecord._id,
                    attempts: otpRecord.attempts
                },
                {
                    $inc: {
                        attempts: 1
                    }
                }
            );

            return res.status(400).json({
                success: false,
                message: 'Incorrect OTP. Please try again.'
            });
        }

        const isSamePassword = await bcrypt.compare(
            newPassword,
            student.passwordHash
        );

        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from your current password.'
            });
        }

        const newPasswordHash = await bcrypt.hash(newPassword, 12);

        await updateStudentPassword(
            student._id.toString(),
            newPasswordHash
        );

        await deleteOTP(normalizedEmail, RESET_PURPOSE);

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully! You can now log in with your new password.'
        });

    } catch (error) {
        console.error('Password reset error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to reset your password.'
        });
    }
};
