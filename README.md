# Life Made Easy

A modern full-stack skill exchange and service marketplace where users can offer their skills, discover services, connect with others, and request help within a collaborative community.

**Live Demo:** https://life-made-easy-five.vercel.app

## Overview

Life Made Easy was built to solve a simple problem:

People have valuable skills to share, but there is no centralized platform focused specifically on exchanging services, discovering talent, communicating directly, and managing requests in one seamless experience.

Instead of relying on scattered platforms like Facebook groups, Craigslist, or word-of-mouth networking, Life Made Easy provides a dedicated environment where users can:

- Offer skills and services
- Search for people by category or keyword
- Chat in real time
- Submit service requests
- Schedule availability
- Leave ratings and reviews
- Upload profile images
- Receive notifications

The platform supports both people offering services and people seeking help, creating a collaborative community marketplace.

## Features

### Authentication

- Secure user authentication with Better Auth
- User registration and login
- Session management
- Protected routes

### User Profiles

- Personalized user profiles
- Skills offered
- Services needed
- Profile image uploads
- Availability scheduling
- Ratings and reviews

### Search and Discovery

- Browse by category
- Keyword-based search
- Dynamic search results
- Skill filtering

### Real-Time Messaging

- Real-time chat system
- Persistent conversations
- Server-side message storage

### Requests System

- Create service requests
- Skill swap requests
- Request tracking and statuses

### Notifications

- Real-time notifications
- Request updates
- User interaction alerts

### Reviews and Ratings

- User review system
- Star ratings
- Reputation building

### Responsive UI

- Mobile-friendly interface
- Modern UI/UX
- Accessible components

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Radix UI

### Backend

- Next.js Server Actions
- Route Handlers

### Database

- PostgreSQL
- Neon Database
- Drizzle ORM

### Authentication

- Better Auth

### Additional Libraries

- React Hook Form
- Zod Validation
- Sonner
- Motion
- Lucide Icons
- DiceBear Avatars

### Deployment

- Vercel
- GitHub

## Architecture

```text
Frontend (Next.js + React)
        ↓
Server Actions / Route Handlers
        ↓
Authentication Layer (Better Auth)
        ↓
PostgreSQL Database (Neon + Drizzle ORM)
```

## User Journey

### 1. Join

Users sign up and create a profile with:

- Skills offered
- Services needed
- Availability
- Profile information

### 2. Discover

Users browse categories or search for specific skills.

### 3. Evaluate

Users view detailed profiles, ratings, reviews, and availability.

### 4. Connect

Users communicate through real-time messaging.

### 5. Request

Users create skill swap or paid service requests.

## Screenshots

### Sign Up

(Add screenshot here)

### Browse Skills

(Add screenshot here)

### User Profile

(Add screenshot here)

### Messaging System

(Add screenshot here)

### Requests Dashboard

(Add screenshot here)

## Installation

Clone the repository:

```bash
git clone https://github.com/juliettengum/lifeMadeEasy.git
```

Navigate into the project:

```bash
cd lifeMadeEasy
```

Install dependencies:

```bash
pnpm install
```

Set up environment variables.

Create a `.env` file and add:

```env
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
NEXT_PUBLIC_APP_URL=
```

Run database migrations:

```bash
pnpm db:push
```

Start the development server:

```bash
pnpm dev
```

## Future Improvements

- AI-powered user matching
- Video calling integration
- Stripe payment integration
- Advanced recommendation system
- Admin moderation dashboard
- Mobile application
- Push notifications
- Multi-language support

## Lessons Learned

This project strengthened my experience with:

- Full-stack application development
- Authentication systems
- Relational database design
- Real-time communication
- Deployment pipelines
- TypeScript architecture
- Modern UI development

It also improved my understanding of building scalable, production-style web applications with a strong user experience focus.

## Contributors

- Juliette Ngum
- Jeff Kirkwold

## Course Information

SEIS-622 Web Development  
University of St. Thomas

## Links

**Live Site:** https://life-made-easy-five.vercel.app  
**GitHub Repository:** https://github.com/juliettengum/lifeMadeEasy
