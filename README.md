# Student Management System

A responsive student-record management project built with HTML, CSS, JavaScript, Node.js and Express.js.

## Features

- Dashboard layout with sidebar navigation: Dashboard, Add Student, View Students and About
- Add student form with Name, Email, Age, Course and Phone fields
- View all students in a table with automatically assigned ID
- Search student records by name, email, course or phone
- Edit and delete student records
- Success confirmation message after adding, updating or deleting a record
- Form validation and duplicate-email checking
- Responsive layout for desktop and mobile screens
- REST API with CRUD operations
- Local JSON file storage in `data/students.json`

## Requirements

- Node.js 18 or later
- Visual Studio Code
- Chrome, Edge or another modern browser

## Run the project

1. Extract the ZIP file.
2. Open the `student-management-system` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Install dependencies:

   ```bash
   npm install
   ```

5. Start the application:

   ```bash
   npm start
   ```

6. Open this address in your browser:

   **http://localhost:5000**

Keep the terminal open while using the application. Press `Ctrl + C` to stop the server.

For development with automatic restart, run `npm run dev`.

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/students` | List all students |
| GET | `/api/students?q=rahul` | Search student records |
| GET | `/api/students/:id` | Get one student |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |
| GET | `/api/health` | Check API status |

### Example student data

```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "age": 20,
  "course": "Computer Science",
  "phone": "9876543210"
}
```

## Project structure

```text
student-management-system/
├── data/
│   └── students.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── style.css
├── .gitignore
├── package.json
├── README.md
└── server.js
```

Student records are stored locally in `data/students.json`. The file is created automatically when the server starts. This version uses JSON-file storage; it does not require MongoDB credentials.

## Upload to GitHub

1. Create a new repository on GitHub named `student-management-system`.
2. Open the extracted project folder in VS Code.
3. In the terminal, run:

   ```bash
   git init
   git add .
   git commit -m "Add Student Management System"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/student-management-system.git
   git push -u origin main
   ```

4. Replace `YOUR-USERNAME` with your GitHub username.

GitHub stores the source code but does not run the Express application. To make the website publicly accessible, deploy the Node.js project to a hosting provider and configure the build command as `npm install` and start command as `npm start`. Note that local JSON-file storage may not persist on some hosting plans.

## Technologies

HTML5 · CSS3 · JavaScript · Node.js · Express.js · REST API · JSON
