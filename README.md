# CareerConnect 

CareerConnect is a full-stack job portal. It connects job seekers with recruiters and provides a platform to search for jobs, apply for opportunities, manage applications, and recruit candidates.

## 🌐 Live Demo

- **Frontend:** https://career-connect-nine-taupe.vercel.app
- **Backend API:** https://careerconnect-1vws.onrender.com

## ✨ Features

### Authentication & Authorization
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Role-based access for Job Seekers, Recruiters, and Admins
- GitHub OAuth login

### Job Seeker
- Create and manage user profiles
- Browse and search available jobs
- Apply for job opportunities
- Upload resumes using Cloudinary
- Track application status
- Receive real-time notifications
- Receive email notifications

### Recruiter
- Create, update, and delete job postings
- View applicants for posted jobs
- Access applicant resumes
- Manage application statuses
- Notify applicants about application updates

### Admin
- Admin dashboard
- Manage users and job postings
- View platform statistics and analytics

### Additional Features
- Real-time notifications using Socket.IO
- Email integration using Nodemailer and Gmail SMTP
- Resume storage using Cloudinary
- RESTful API architecture

## 🛠️ Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- Socket.IO
- Nodemailer

**Other Tools & Services**
- Git and GitHub
- MongoDB Atlas
- Cloudinary
- Render
- Vercel
- GitHub OAuth

## 📁 Project Structure

```text
CareerConnect/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sushantyadav28/CareerConnect
```

```bash
cd CareerConnect
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure the following variables:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_gmail_address
SMTP_PASS=your_gmail_app_password
EMAIL_FROM=CareerConnect <your_gmail_address>

GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback
```

Install dependencies and start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The application will run locally at:

`http://localhost:5173`

## 🔐 Environment Variables

Make sure you configure all required environment variables before running the project.

- MongoDB Atlas for database connectivity
- JWT secret for authentication
- Cloudinary credentials for resume uploads
- Gmail App Password for email services
- GitHub OAuth credentials for GitHub login
- Frontend URL for CORS configuration

**Important:** Never upload `.env` files, passwords, API keys, or other sensitive credentials to GitHub.

## 🚀 Deployment

CareerConnect is deployed using:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Resume Storage | Cloudinary |

## 👨‍💻 Author

**Sushant**

B.Tech – Computer Science and Engineering (Full Stack Development)

K.R. Mangalam University

## 📄 License

This project was developed as an academic capstone project for educational purposes.
