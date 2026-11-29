
const MSG91_VERIFY_URL =
    'https://api.msg91.com/api/v5/widget/verifyAccessToken';

export const verifyMSG91AccessToken = async (accessToken) => {
    const authKey = process.env.MSG91_AUTH_KEY;

    if (!authKey) {
        throw new Error('MSG91_AUTH_KEY is not configured.');
    }

    if (!accessToken) {
        throw new Error('MSG91 access token is missing.');
    }

    const response = await fetch(MSG91_VERIFY_URL, {
        method: 'POST',
        headers: {
            authkey: authKey,
            'Content-Type': 'application/json',
            Accept: 'application/json'
        },
        body: JSON.stringify({
            'access-token': accessToken
        })
    });

    const data = await response.json();

    // Temporary diagnostics: never log the access token or Authkey.
    console.log('MSG91 HTTP Status:', response.status);
    console.log('MSG91 Response Type:', data.type);
    console.log(
        'MSG91 Response Message:',
        response.ok && data.type === 'success'
            ? '[Success - response contains verified identifier]'
            : data.message
    );

    if (!response.ok || data.type !== 'success') {
        throw new Error(
            data.message || 'MSG91 access-token verification failed.'
        );
    }

    return data.message;
};
