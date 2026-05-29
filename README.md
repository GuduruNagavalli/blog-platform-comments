# Blog Platform with Comments

A full-stack blogging platform built with Node.js, Express.js, MongoDB Atlas, HTML, CSS, and JavaScript.

## Features
- User registration and login with JWT authentication
- Secure password hashing with bcryptjs
- CRUD blog posts with ownership enforcement
- Commenting on blog posts
- Responsive dashboard and public homepage
- RESTful API and static frontend

## Setup
1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set your MongoDB Atlas URI and JWT secret.
3. Start the app: `npm start`

## Environment Variables
- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Secret used to sign JWTs
- `PORT` — Server port (optional)

## Deployment
This project includes a `render.yaml` file for Render deployments.
