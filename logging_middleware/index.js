
const API_URL = "http://4.224.186.213/evaluation-service/logs";

export const Log = async (stack, level, pkg, message, token) => {
   const validStacks = ['backend', 'frontend'];
    const validLevels = ['debug', 'info', 'warn', 'error', 'fatal'];
    
    if (!validStacks.includes(stack) || !validLevels.includes(level)) {
        console.error("Invalid stack or level provided to Logger");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                stack: stack,
                level: level,
                package: pkg,
                message: message
            })
        });

        if (!response.ok) {
            process.env.NODE_ENV === 'development' && console.error("Logging failed");
        }
    } catch (error) {
        process.env.NODE_ENV === 'development' && console.error("Logger API Error:", error);
    }
};