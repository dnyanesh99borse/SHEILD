
let sdkPromise = null;

export const loadMSG91 = () => {
    if (
        window.sendOtp &&
        window.verifyOtp &&
        window.retryOtp
    ) {
        return Promise.resolve();
    }

    if (sdkPromise) return sdkPromise;

    sdkPromise = new Promise((resolve, reject) => {
        const widgetId = import.meta.env.VITE_MSG91_WIDGET_ID;
        const tokenAuth = import.meta.env.VITE_MSG91_WIDGET_TOKEN;

        if (!widgetId || !tokenAuth) {
            reject(new Error('MSG91 widget configuration is missing.'));
            return;
        }

        const initialize = () => {
            try {
                if (typeof window.initSendOTP !== 'function') {
                    throw new Error('MSG91 initialization function is unavailable.');
                }

                window.initSendOTP({
                    widgetId,
                    tokenAuth,
                    exposeMethods: true,
                    success: () => { },
                    failure: (error) => {
                        console.error('MSG91 error:', error);
                    }
                });

                if (
                    !window.sendOtp ||
                    !window.verifyOtp ||
                    !window.retryOtp
                ) {
                    throw new Error('MSG91 OTP methods were not initialized.');
                }

                resolve();
            } catch (error) {
                reject(error);
            }
        };

        let script = document.querySelector('script[data-msg91-sdk]');

        if (script) {
            if (window.initSendOTP) {
                initialize();
            } else {
                script.addEventListener('load', initialize, { once: true });
                script.addEventListener(
                    'error',
                    () => reject(new Error('Unable to load MSG91 SDK.')),
                    { once: true }
                );
            }
            return;
        }

        script = document.createElement('script');
        script.src = 'https://verify.msg91.com/otp-provider.js';
        script.async = true;
        script.dataset.msg91Sdk = 'true';
        script.onload = initialize;
        script.onerror = () => reject(
            new Error('Unable to load MSG91 SDK.')
        );

        document.body.appendChild(script);
    }).catch((error) => {
        sdkPromise = null;
        throw error;
    });

    return sdkPromise;
};

export const sendMSG91Otp = async (mobile) => {
    await loadMSG91();

    return new Promise((resolve, reject) => {
        window.sendOtp(
            `91${mobile}`,
            (data) => resolve(data),
            (error) => reject(error)
        );
    });
};

export const verifyMSG91Otp = async (otp, requestId) => {
    await loadMSG91();

    return new Promise((resolve, reject) => {
        window.verifyOtp(
            otp,
            (data) => {
                console.log('MSG91 verification response:', data);
                resolve(data);
            },
            (error) => reject(error),
            requestId
        );
    });
};

export const retryMSG91Otp = async (requestId) => {
    await loadMSG91();

    return new Promise((resolve, reject) => {
        window.retryOtp(
            '11',
            (data) => resolve(data),
            (error) => reject(error),
            requestId
        );
    });
};


