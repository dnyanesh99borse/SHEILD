
import pool from '../config/db.js';
import {
    generateOtp,
    hashOtp,
    verifyOtpHash,
    getOtpExpiry
} from '../services/otp.service.js';

import { generateToken } from '../utils/jwt.js';
import { verifyMSG91AccessToken } from '../services/msg91.service.js';

// SEND OTP — Registration or Login
export const sendOtp = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        const { name, mobile, email, identity, purpose } = req.body;

        // Validate mobile number
        if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
            return res.status(400).json({
                success: false,
                message: 'Enter a valid 10-digit Indian mobile number.'
            });
        }

        if (!['register', 'login'].includes(purpose)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid authentication purpose.'
            });
        }

        if (purpose === 'register') {
            const allowedIdentities = [
                'normal_user', 'student', 'government_staff',
                'ngo_user', 'educator', 'researcher'
            ];

            if (!name?.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Full name is required.'
                });
            }

            if (name.trim().length > 100) {
                return res.status(400).json({
                    success: false,
                    message: 'Name cannot exceed 100 characters.'
                });
            }

            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                return res.status(400).json({
                    success: false,
                    message: 'Enter a valid email address.'
                });
            }

            if (!allowedIdentities.includes(identity)) {
                return res.status(400).json({
                    success: false,
                    message: 'Select a valid identity.'
                });
            }

            const [existingUsers] = await connection.execute(
                'SELECT id FROM users WHERE mobile = ?',
                [mobile]
            );

            if (existingUsers.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'This mobile number is already registered. Please log in.'
                });
            }

            if (email) {
                const [existingEmails] = await connection.execute(
                    'SELECT id FROM users WHERE email = ?',
                    [email]
                );

                if (existingEmails.length > 0) {
                    return res.status(409).json({
                        success: false,
                        message: 'This email address is already registered.'
                    });
                }
            }
        }

        if (purpose === 'login') {
            const [users] = await connection.execute(
                'SELECT id FROM users WHERE mobile = ? AND is_verified = TRUE',
                [mobile]
            );

            if (users.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'No verified account found. Please register first.'
                });
            }
        }

        const otp = generateOtp();
        const otpHash = hashOtp(otp);
        const expiry = getOtpExpiry();

        // Replace previous OTP for this mobile and purpose
        await connection.execute(
            'DELETE FROM otp_verifications WHERE mobile = ? AND purpose = ?',
            [mobile, purpose]
        );

        await connection.execute(
            `INSERT INTO otp_verifications
            (mobile, otp_hash, expires_at, attempts, purpose, name, email, identity)
            VALUES (?, ?, ?, 0, ?, ?, ?, ?)`,
            [
                mobile,
                otpHash,
                expiry,
                purpose,
                purpose === 'register' ? name.trim() : null,
                purpose === 'register' ? (email || null) : null,
                purpose === 'register' ? identity : null
            ]
        );

        // DEVELOPMENT ONLY — replace with SMS provider later
        console.log(`SHIELD ${purpose.toUpperCase()} OTP for ${mobile}: ${otp}`);

        return res.status(200).json({
            success: true,
            message: 'OTP generated successfully. Check the backend terminal.'
        });

    } catch (error) {
        console.error('Send OTP Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to generate OTP. Please try again.'
        });
    } finally {
        connection.release();
    }
};


// VERIFY OTP — Registration or Login

export const verifyOtp = async (req, res) => {
    const { mobile, accessToken, purpose } = req.body;

    let connection;
    let transactionStarted = false;

    try {
        // Validate submitted mobile number
        if (!mobile || !/^[6-9]\d{9}$/.test(mobile)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid mobile number.'
            });
        }

        if (!accessToken || typeof accessToken !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'MSG91 verification token is required.'
            });
        }

        if (!['register', 'login'].includes(purpose)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid authentication purpose.'
            });
        }

        // Verify the access token directly with MSG91
        const verifiedIdentifier = await verifyMSG91AccessToken(accessToken);

        // MSG91 returns the verified number in international format
        const verifiedMobile = String(verifiedIdentifier)
            .replace(/\D/g, '')
            .replace(/^91/, '');

        if (verifiedMobile !== mobile) {
            return res.status(401).json({
                success: false,
                message: 'Verified mobile number does not match.'
            });
        }

        connection = await pool.getConnection();
        await connection.beginTransaction();
        transactionStarted = true;

        let user;

        if (purpose === 'register') {
            const { name, email, identity } = req.body;

            const allowedIdentities = [
                'normal_user',
                'student',
                'government_staff',
                'ngo_user',
                'educator',
                'researcher'
            ];

            if (!name?.trim() || name.trim().length > 100) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(400).json({
                    success: false,
                    message: 'Enter a valid name (maximum 100 characters).'
                });
            }

            if (
                email &&
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            ) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(400).json({
                    success: false,
                    message: 'Enter a valid email address.'
                });
            }

            if (!allowedIdentities.includes(identity)) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(400).json({
                    success: false,
                    message: 'Select a valid identity.'
                });
            }

            const [existingUsers] = await connection.execute(
                'SELECT id FROM users WHERE mobile = ?',
                [mobile]
            );

            if (existingUsers.length > 0) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(409).json({
                    success: false,
                    message: 'This mobile number is already registered. Please log in.'
                });
            }

            if (email) {
                const [existingEmails] = await connection.execute(
                    'SELECT id FROM users WHERE email = ?',
                    [email]
                );

                if (existingEmails.length > 0) {
                    await connection.rollback();
                    transactionStarted = false;

                    return res.status(409).json({
                        success: false,
                        message: 'This email address is already registered.'
                    });
                }
            }

            const [result] = await connection.execute(
                `INSERT INTO users
                (name, mobile, email, identity, role, is_verified)
                VALUES (?, ?, ?, ?, 'user', TRUE)`,
                [
                    name.trim(),
                    mobile,
                    email || null,
                    identity
                ]
            );

            user = {
                id: result.insertId,
                name: name.trim(),
                mobile,
                email: email || null,
                identity,
                role: 'user'
            };
        } else {
            const [users] = await connection.execute(
                `SELECT id, name, mobile, email, identity, role
                 FROM users
                 WHERE mobile = ? AND is_verified = TRUE`,
                [mobile]
            );

            if (users.length === 0) {
                await connection.rollback();
                transactionStarted = false;

                return res.status(404).json({
                    success: false,
                    message: 'Account not found. Please register first.'
                });
            }

            user = users[0];
        }

        await connection.commit();
        transactionStarted = false;

        // Generate SHIELD's own JWT after successful verification
        const token = generateToken(user);

        return res.status(200).json({
            success: true,
            message: purpose === 'register'
                ? 'Registration successful!'
                : 'Login successful!',
            token,
            user
        });

    } catch (error) {
        if (connection && transactionStarted) {
            await connection.rollback();
        }

        console.error('MSG91 Authentication Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Authentication failed. Please try again.'
        });

    } finally {
        if (connection) {
            connection.release();
        }
    }
};




// GET CURRENT AUTHENTICATED USER
export const getMe = async (req, res) => {
    try {
        const [users] = await pool.execute(
            `SELECT id, name, mobile, email, identity, role, is_verified
             FROM users
             WHERE id = ? AND is_verified = TRUE`,
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User account not found.'
            });
        }

        return res.status(200).json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        console.error('Get User Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve user details.'
        });
    }
};
