
import { randomInt, createHash, timingSafeEqual } from 'node:crypto';

const OTP_EXPIRY_MINUTES = 5;

export const generateOtp = () => {
    return randomInt(100000, 1000000).toString();
};

export const hashOtp = (otp) => {
    return createHash('sha256').update(otp).digest('hex');
};

export const verifyOtpHash = (otp, storedHash) => {
    const inputHash = Buffer.from(hashOtp(otp), 'hex');
    const savedHash = Buffer.from(storedHash, 'hex');

    return inputHash.length === savedHash.length &&
        timingSafeEqual(inputHash, savedHash);
};

export const getOtpExpiry = () => {
    return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
};
