# Store Rating Platform

A full-stack web application that allows users to submit and manage ratings for registered stores. The platform features a secure, role-based authentication system with distinct dashboards and functionalities for System Administrators, Normal Users, and Store Owners.

## 🛠️ Tech Stack

*   **Frontend:** React.js
*   **Backend:** Express.js (Node.js)
*   **Database:** PostgreSQL

---

## ✨ Key Features

### 🛡️ System Administrator
*   **Dashboard Analytics:** View real-time statistics including the total number of users, stores, and submitted ratings.
*   **User & Store Management:** Create new normal users, admin users, and add new stores to the platform.
*   **Advanced Listings:** View comprehensive lists of stores and users. 
*   **Sorting & Filtering:** Apply dynamic filters (by Name, Email, Address, Role) and sort all tables in ascending/descending order.
*   **User Details:** Inspect detailed profiles of all users. If the user is a Store Owner, their store's rating is also displayed.

### 🍄 Normal User
*   **Authentication:** Secure sign-up and login functionality.
*   **Store Discovery:** Browse all registered stores and search specifically by Name or Address.
*   **Rating System:** 
    *   View the overall rating for each store.
    *   Submit a new rating (1 to 5) for any store.
    *   View and modify previously submitted ratings.
*   **Profile Management:** Update account password securely.

### ⚔️ Store Owner
*   **Store Analytics:** View the calculated average rating of their specific store.
*   **Customer Insights:** View a detailed list of all normal users who have submitted ratings for their store.
*   **Profile Management:** Update account password securely.

---

## 📋 Form Validations

The application enforces strict backend and frontend validation rules to ensure data integrity:

*   **Name:** Minimum 20 characters, Maximum 60 characters.
*   **Address:** Maximum 400 characters.
*   **Password:** 8 to 16 characters. Must contain at least one uppercase letter and one special character.
*   **Email:** Must follow standard email validation rules.

---

## 🚀 Getting Started

Follow these instructions to get a local copy of the project up and running.

### Prerequisites
*   Node.js (v16 or higher)
*   PostgreSQL installed and running on your local machine.

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/store-rating-platform.git
   cd store-rating-platform
