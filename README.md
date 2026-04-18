# 🚀 BidVault

BidVault is a comprehensive full-stack web application designed for online auctions and bidding. It provides a seamless platform for users to browse products, place bids, and manage active auctions.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Other Tools:** CORS, dotenv for environment management

## ✨ Features

- **User Management:** Secure profiles and user authentication.
- **Auction Engine:** Create, manage, and track the status of active auctions.
- **Bidding System:** Place transparent bids on various products.
- **Product Catalog:** Browse categorized items efficiently.
- **Payment Processing:** Dedicated endpoints for tracking completed payments.
- **System Statistics:** Dynamic dashboard stats aggregating total auctions, bids, active users, and transaction volume.

## 🚀 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine.

### Prerequisites

- [Node.js](https://nodejs.org/) installed
- [MySQL Server](https://www.mysql.com/) installed and running locally

### 1. Database Setup
1. Open your MySQL client and create a new database.
2. Import the provided schema by running the following command (or open the file in your SQL client):
   ```bash
   mysql -u root -p your_database_name < backend/schema.sql
   ```

### 2. Backend Environment Setup
1. Open a terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install the required Node.js dependencies:
   ```bash
   npm install
   ```
3. Open the `.env` file in the `backend` folder and ensure your database credentials match your local MySQL configuration:
   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=your_database_name
   PORT=3000
   ```

### 3. Running the Project
BidVault is designed to serve both the frontend and backend from a single server. To launch the full application, simply run:
```bash
# Ensure you are in the backend folder
npm run dev
```

Once the server indicates it is running, open your web browser and navigate to:
**`http://localhost:3000/`**

## 📂 Project Structure

```text
BidVault/
├── backend/
│   ├── routes/          # Express API route handlers (users, auctions, bids, etc.)
│   ├── .env             # Environment variables containing DB secrets
│   ├── db.js            # MySQL connection configuration
│   ├── server.js        # Main application entry point
│   └── schema.sql       # SQL scripts to generate database tables
└── frontend/            
    ├── index.html       # Main webpage
    └── style.css        # UI styling
```

## 📄 License
This project is open-source and available under the terms of the MIT License.
