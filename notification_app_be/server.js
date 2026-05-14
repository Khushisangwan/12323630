import express from 'express';
import cors from 'cors';
import { Log } from '../logging_middleware/index.js';
import { getTopNotifications } from './prioritySorter.js';

const app = express();
app.use(cors());
app.use(express.json());

const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJraHVzaGlzYW5nd2FuNDQxQGdtYWlsLmNvbSIsImV4cCI6MTc3ODc2NTI3NCwiaWF0IjoxNzc4NzY0Mzc0LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiNmRlNjA5ZDUtNzVjMi00NjNjLWIxZjgtNTg4OTc0OWU5MTc3IiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoia2h1c2hpIHNhbmd3YW4iLCJzdWIiOiIwN2QwN2U4OS1lNWJkLTQzZGUtYWU5NC1mYWIxM2JmY2UxMjgifSwiZW1haWwiOiJraHVzaGlzYW5nd2FuNDQxQGdtYWlsLmNvbSIsIm5hbWUiOiJraHVzaGkgc2FuZ3dhbiIsInJvbGxObyI6IjEyMzIzNjMwIiwiYWNjZXNzQ29kZSI6IlRSdlpXcSIsImNsaWVudElEIjoiMDdkMDdlODktZTViZC00M2RlLWFlOTQtZmFiMTNiZmNlMTI4IiwiY2xpZW50U2VjcmV0IjoidUFlUVZGZHpxZnVnU2JQWCJ9.LR3IZc-ICi0wVjjYrodT3jZaJAivH9BxjOgdY-sGhHA"; 

app.get('/api/health', (req, res) => {
    Log("backend", "info", "route", "Health check endpoint hit", AUTH_TOKEN);
    res.status(200).json({ status: "Server is running" });
});

const PORT = 5000;
app.listen(PORT, () => {
    Log("backend", "info", "config", `Server initialized on port ${PORT}`, AUTH_TOKEN);
});

app.get('/api/notifications', async (req, res) => {
    Log("backend", "info", "route", "Proxying notifications request", AUTH_TOKEN);
    try {
        const externalRes = await fetch("http://4.224.186.213/evaluation-service/notifications", {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${AUTH_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });
        
        const data = await externalRes.json();
        console.log("AFFORDMED API RESPONSE:", data);
        res.status(200).json(data);
    } catch (error) {
        Log("backend", "error", "route", "Failed to proxy notifications", AUTH_TOKEN);
        res.status(500).json({ error: "Failed to fetch notifications" });
    }
});