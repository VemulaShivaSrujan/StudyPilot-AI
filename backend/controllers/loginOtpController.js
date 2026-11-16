
import { findStudentByEmail } from '../models/studentModel.js';

import {
    generateOTP,
    hashOTP
} from '../utils/otpUtils.js';

import {
    saveOTP,
    findOTPByEmail,
    deleteOTP
} from '../models/otpModel.js';

import { sendEmail } from '../services/emailService.js';

export const resendLoginOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || typeof email !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const student = await findStudentByEmail(normalizedEmail);

        if (!student || !student.isEmailVerified) {
            return res.status(400).json({
                success: false,
                message: 'Unable to process login OTP request'
            });
        }

        const existingOTP = await findOTPByEmail(
            normalizedEmail,
            'login'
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
            'login'
        );

        try {
            await sendEmail(
                normalizedEmail,
                'StudyPilot AI - Login OTP',
                `
                    <div style="font-family: Arial, sans-serif; padding: 20px;">
                        <h2>StudyPilot AI</h2>

                        <p>Hello ${student.name},</p>

                        <p>You requested a new login verification OTP.</p>

                        <h1 style="letter-spacing: 8px;">${otp}</h1>

                        <p>This OTP is valid for 5 minutes.</p>

                        <p>Do not share this OTP with anyone.</p>

                        <strong>StudyPilot AI Team</strong>
                    </div>
                `
            );
        } catch (emailError) {
            await deleteOTP(normalizedEmail, 'login');
            throw emailError;
        }

        return res.status(200).json({
            success: true,
            message: 'A new login OTP has been sent to your email.'
        });

    } catch (error) {
        console.error('Resend login OTP error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to resend login OTP. Please try again.'
        });
    }
};
