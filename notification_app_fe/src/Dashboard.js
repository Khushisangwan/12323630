import React, { useState, useEffect } from 'react';
import { Container, Typography, Card, CardContent, Chip, Box, Select, MenuItem, Button } from '@mui/material';

const API_ENDPOINT = "http://localhost:5000/api/notifications";
const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJraHVzaGlzYW5nd2FuNDQxQGdtYWlsLmNvbSIsImV4cCI6MTc3ODc2NTI3NCwiaWF0IjoxNzc4NzY0Mzc0LCJpc3MiOiJBZmZvcmQgTWVkaWNhbCBUZWNobm9sb2dpZXMgUHJpdmF0ZSBMaW1pdGVkIiwianRpIjoiNmRlNjA5ZDUtNzVjMi00NjNjLWIxZjgtNTg4OTc0OWU5MTc3IiwibG9jYWxlIjoiZW4tSU4iLCJuYW1lIjoia2h1c2hpIHNhbmd3YW4iLCJzdWIiOiIwN2QwN2U4OS1lNWJkLTQzZGUtYWU5NC1mYWIxM2JmY2UxMjgifSwiZW1haWwiOiJraHVzaGlzYW5nd2FuNDQxQGdtYWlsLmNvbSIsIm5hbWUiOiJraHVzaGkgc2FuZ3dhbiIsInJvbGxObyI6IjEyMzIzNjMwIiwiYWNjZXNzQ29kZSI6IlRSdlpXcSIsImNsaWVudElEIjoiMDdkMDdlODktZTViZC00M2RlLWFlOTQtZmFiMTNiZmNlMTI4IiwiY2xpZW50U2VjcmV0IjoidUFlUVZGZHpxZnVnU2JQWCJ9.LR3IZc-ICi0wVjjYrodT3jZaJAivH9BxjOgdY-sGhHA";

export default function Dashboard() {
    const [notifications, setNotifications] = useState([]);
    const [viewMode, setViewMode] = useState('all'); 
    const [filterType, setFilterType] = useState('All');
    const [topN, setTopN] = useState(10);
    const [viewedIds, setViewedIds] = useState(new Set());

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await fetch(API_ENDPOINT, {
                headers: { 
                    'Authorization': `Bearer ${AUTH_TOKEN}`,
                    'Content-Type': 'application/json' 
                }
            });
            const data = await res.json();
            
            setNotifications(data.notifications || []);
            
            if (!data.notifications) {
                console.error("Backend sent unexpected data:", data);
            }
        } catch (error) {
            console.error("Fetch failed:", error);
            setNotifications([]); 
        }
    };

    const markAsViewed = (id) => {
        setViewedIds(prev => new Set(prev).add(id));
    };

    
    const getWeight = (type) => ({ "Placement": 3, "Result": 2, "Event": 1 }[type] || 0);
    
    let displayedData = [...notifications];

    if (filterType !== 'All') {
        displayedData = displayedData.filter(n => n.Type === filterType);
    }

    if (viewMode === 'priority') {
        displayedData = displayedData.sort((a, b) => {
            const wA = getWeight(a.Type);
            const wB = getWeight(b.Type);
            if (wA !== wB) return wB - wA;
            return new Date(b.Timestamp) - new Date(a.Timestamp);
        }).slice(0, topN);
    }

    const getColor = (type) => ({ "Placement": "success", "Result": "warning", "Event": "info" }[type] || "default");

    return (
        <Container maxWidth="md" sx={{ mt: 4 }}>
            <Typography variant="h4" fontWeight="bold" mb={3}>Campus Notifications</Typography>
            
            <Box display="flex" gap={2} mb={3}>
                <Button variant={viewMode === 'all' ? 'contained' : 'outlined'} onClick={() => setViewMode('all')}>All</Button>
                <Button variant={viewMode === 'priority' ? 'contained' : 'outlined'} onClick={() => setViewMode('priority')}>Priority Inbox</Button>
                
                <Select size="small" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                    <MenuItem value="All">All Types</MenuItem>
                    <MenuItem value="Placement">Placement</MenuItem>
                    <MenuItem value="Result">Result</MenuItem>
                    <MenuItem value="Event">Event</MenuItem>
                </Select>

                {viewMode === 'priority' && (
                    <Select size="small" value={topN} onChange={(e) => setTopN(e.target.value)}>
                        <MenuItem value={10}>Top 10</MenuItem>
                        <MenuItem value={15}>Top 15</MenuItem>
                        <MenuItem value={20}>Top 20</MenuItem>
                    </Select>
                )}
            </Box>

            {displayedData.map((notif) => (
                <Card 
                    key={notif.ID} 
                    sx={{ mb: 2, opacity: viewedIds.has(notif.ID) ? 0.6 : 1, cursor: 'pointer', borderLeft: viewedIds.has(notif.ID) ? 'none' : '4px solid #1976d2' }}
                    onClick={() => markAsViewed(notif.ID)}
                >
                    <CardContent>
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="h6">{notif.Message}</Typography>
                            <Chip label={notif.Type} color={getColor(notif.Type)} size="small" />
                        </Box>
                        <Typography variant="body2" color="text.secondary" mt={1}>{notif.Timestamp}</Typography>
                    </CardContent>
                </Card>
            ))}
        </Container>
    );
}