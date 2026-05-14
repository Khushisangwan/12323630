Stage 1: API Design
Endpoint: GET /notifications

Query Params: limit, page, notification_type.

Real-time Mechanism: Use WebSockets (Socket.io) to push notifications to the frontend without requiring a page refresh.

Stage 2: Persistent Storage
Choice: MongoDB (NoSQL) is preferred for high-volume notification data due to its horizontal scalability and flexible schema.

Schema: A Notification collection with fields for ID, studentID, Type, Message, Timestamp, and isRead.

Stage 3: Query Optimization
Analysis: The query SELECT * FROM notifications WHERE studentID = 1042 AND isRead = false is slow because it performs a full table scan on 5,000,000 records.

Solution: Add a Composite Index on (studentID, isRead, createdAt) to allow the database to locate unread notifications for a specific student instantly.

Stage 4: Performance Tradeoffs
Problem: Fetching notifications on every page load overwhelms the database.

Strategies:

Caching: Use Redis to store the most recent notifications for active students.

Pagination: Only fetch 10-20 notifications at a time using the limit and page parameters.

Stage 5: Mass Notification Redesign
Redesign: Instead of a synchronous for loop, use an Asynchronous Message Queue (like BullMQ or RabbitMQ).

Benefit: This allows the system to process 50,000 emails in the background, handling retries automatically if a service fails midway.

Stage 6: Efficient Top 10 Maintenance
Approach: To maintain the top 10 efficiently without a full DB query, use a Min-Heap data structure.

Logic: When a new notification arrives, compare it with the smallest (lowest priority) item in the heap. If the new one is higher priority, replace the smallest item and re-heapify in O(log10) time.