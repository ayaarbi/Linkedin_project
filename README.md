# ProLink: A LinkedIn-like project

A Node.js project that simulates some LinkedIn-like features, built with **Express.js**, **EJS** for views, and an MVC (Model-View-Controller) architecture. It uses **MongoDB** for data storage and **Mongoose** for object modeling.

## 🚀 Features
- User management (models and routes).
- Middleware for handling requests and responses.
- Dynamic views with **EJS**.
- Clear folder organization: `controllers`, `models`, `routes`, `views`, `public`.

## 📂 Project Structure
```bash
Linkedin_project/
│── controllers/     # Business logic (user management, etc.)
│── middleware/      # Middlewares (authentication, validation, etc.)
│── models/          # Data models
│── public/          # Static files (CSS, JS, images)
│── routes/          # Express route definitions
│── views/           # EJS templates
│── app.js            # Main entry point
│── package.json      # Dependencies and scripts
│── .gitignore       # Ignored files by Git
```

## ⚙️ Installation
1. **Clone the project:**
   ```bash
   git clone https://github.com/ayaarbi/Linkedin_project.git
   cd Linkedin_project
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Run the application:**
   ```bash
   node app.js
   ```
By default, the app runs on http://localhost:3000 (modifiable in app.js).

