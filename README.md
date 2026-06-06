# Real-Time Database Updates System

## Approach & Design Thinking
This project implements a real-time event-driven architecture to push database updates to connected clients without relying on resource-heavy polling. 

**Technology Stack:**
* **Database:** PostgreSQL (Neon Tech). Chosen for its robust relational model and native Pub/Sub capabilities (`LISTEN/NOTIFY`).
* **Backend:** Node.js with Express.
* **Real-time Transport:** WebSockets via `Socket.io`.

**How it Works (Scalability & Efficiency):**
1. **Event-Driven Database:** Instead of the server continuously asking the DB "has anything changed?", we offload this to the database engine. A Postgres Trigger fires on `INSERT`, `UPDATE`, or `DELETE`.
2. **`pg_notify`:** The trigger calls a Postgres function that broadcasts a JSON payload containing the row data to a specific channel.
3. **Backend Listener:** The Node.js server maintains a single connection to the DB using `LISTEN`. When an event occurs, Postgres pushes it to Node.js.
4. **WebSocket Push:** Node.js instantly multiplexes this payload and pushes it to all connected clients via `Socket.io`, ensuring high efficiency and low latency.

## How to Run
1. Create a PostgreSQL database (e.g., via Neon Tech).
2. Run the SQL commands found in `database.sql` to set up the table, function, and trigger.
3. Create a `.env` file and add your database URL: `DATABASE_URL=your_postgres_connection_string`.
4. Run `npm install` to install dependencies.
5. Run `node server.js` to start the server.
6. Open your browser to `http://localhost:3000`.
7. Modify data in your database (e.g., `INSERT INTO orders (customer_name, product_name, status) VALUES ('John', 'Laptop', 'pending');`) and watch the UI update instantly!