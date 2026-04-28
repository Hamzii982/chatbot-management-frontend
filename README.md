# AIChat Admin Dashboard

A modern, production-ready chatbot management system built with React, TypeScript, and Vite. This frontend application provides a comprehensive admin dashboard for managing AI chatbots, models, and document uploads, with a public-facing chat interface.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Development](#development)
- [Build & Deployment](#build--deployment)
- [Project Structure](#project-structure)
- [API Integration](#api-integration)
- [Security](#security)
- [Code Quality](#code-quality)
- [Performance Metrics](#performance-metrics)

## 🎯 Overview

AIChat Admin is an enterprise-grade frontend application designed for managing AI-powered chatbots and their associated documents. It features:

- **Dual-Interface Design**: Separate admin and public zones with route protection
- **Real-time Data Management**: Server state management with React Query
- **Type-Safe Development**: Full TypeScript with zero `any` types in components
- **Modern UI**: Professional design using Tailwind CSS and Lucide icons
- **Authentication**: JWT-based auth with automatic token refresh and 401 handling

**Build Size**: 375 KB (114 KB gzipped) | **Security**: 0 npm vulnerabilities | **Code Quality**: ESLint 0 errors

## ✨ Features

### Admin Dashboard

- **Chatbot Management**: Create, edit, delete, and activate chatbots
- **Model Management**: Configure AI models with custom parameters
- **Document Upload**: PDF upload and vectorization for RAG
- **Token Usage**: Monitor API token consumption and costs
- **Statistics**: Analytics dashboard with usage metrics
- **Playground**: Interactive chatbot testing environment

### Public Interface

- **Chat Interface**: Real-time chat with active chatbots
- **Responsive Design**: Mobile-friendly chat experience
- **Home Page**: Marketing landing page
- **About Section**: Information pages

### Authentication & Security

- **JWT Authentication**: Secure login with Bearer token management
- **Protected Routes**: Admin area requires authentication
- **Auto Logout**: 401 errors trigger automatic logout and redirect
- **Input Validation**: Client-side form validation on all inputs
- **Token Persistence**: Secure token storage with localStorage

## 🛠 Tech Stack

| Layer                 | Technology            | Version |
|-----------------------|-----------------------|---------|
| **Framework**         | React                 | 19.2.4  |
| **Language**          | TypeScript            | 5.9.3   |
| **Build Tool**        | Vite                  | 8.0.1   |
| **Router**            | React Router DOM      | 7.13.2  |
| **State Management**  | TanStack React Query  | 5.96.1  |
| **HTTP Client**       | Axios                 | 1.14.0  |
| **Styling**           | Tailwind CSS          | 4.2.2   |
| **Icons**             | Lucide React          | 1.8.0   |
| **Linting**           | ESLint                | 9.39.4  |
| **Type Checking**     | TypeScript ESLint     | 8.57.0  |

## 🏗 Architecture

### Design Patterns

```txt
┌─────────────────────────────────────────────────┐
│                  React App                      │
│                 (App.tsx)                       │
└──────────────┬──────────────────────────────────┘
               │
       ┌───────┴────────┐
       ▼                ▼
  ┌─────────────┐  ┌──────────────┐
  │AuthProvider │  │BrowserRouter │
  └──────┬──────┘  └─────┬────────┘
         │               │
    ┌────▼────────────────▼─────┐
    │  Routes (Public/Private)  │
    └────┬─────────────────┬────┘
         │                 │
    ┌────▼──────┐    ┌─────▼────────┐
    │PublicLayout│   │AdminLayout   │
    │  (Public)  │   │ (Protected)  │
    └────┬──────┘    └─────┬────────┘
         │                 │
    ┌────▼────────────┬────▼─────┐
    │  Pages/         │ Pages/   │
    │  Components     │ Hooks    │
    └─────────────────┴──────────┘
         │
    ┌────▼──────────────┐
    │ API Client Layer  │
    │ (apiClient.ts)    │
    │ - Request/Response│
    │   Interceptors    │
    │ - 4 API Groups    │
    └───────────────────┘
         │
    └────▼──────────────┐
      Backend API       │
    (localhost:8000)    │
    └───────────────────┘
```

### State Management Strategy

1. **Auth State** (Context API)
   - Centralized token management
   - User profile data
   - Authentication status

2. **Server State** (React Query)
   - Chatbot data
   - Models
   - Statistics
   - Token usage

3. **Local State** (React useState)
   - Form inputs
   - UI toggles (modals, loading states)

### API Client Architecture

```typescript
// Centralized API client with interceptors
initApiClient(token)
  ├─ Request Interceptor → Inject Bearer token
  ├─ Response Interceptor → Handle 401 auth errors
  └─ API Groups:
     ├─ authAPI (login, logout, verify)
     ├─ chatbotsAPI (CRUD + vectorize + chat)
     ├─ modelsAPI (CRUD operations)
     ├─ statisticsAPI (analytics)
     └─ tokenUsageAPI (billing)
```

## 📦 Installation

### Prerequisites

- Node.js 18+
- npm 9+

### Setup

```bash
# Clone repository
git clone <repository-url>
cd assistant-frontend

# Install dependencies
npm install

# Create environment file
cp .env.local.example .env.local

# Start development server
npm run dev
```

## ⚙️ Configuration

### Environment Variables (.env.local)

```env
# API Configuration
VITE_API_URL=http://localhost:8000
VITE_API_TIMEOUT=5000
```

| Variable            | Default                 | Description                     |
|---------------------|-------------------------|---------------------------------|
| `VITE_API_URL`      | `http://localhost:8000` | Backend API base URL            |
| `VITE_API_TIMEOUT`  | `5000`                  | Request timeout in milliseconds |

## 👨‍💻 Development

### Start Development Server

```bash
npm run dev
```

Runs on `http://localhost:5173` with HMR (Hot Module Replacement)

### Code Quality Checks

```bash
# ESLint - TypeScript & React best practices
npm run lint

# TypeScript - Full type checking
npm run build  # includes tsc -b
```

### Project Structure

```txt
src/
├── api/
│   ├── apiClient.ts        # Centralized Axios client with interceptors
│   ├── client.ts           # (Deprecated)
│   └── chatbots.ts         # (Deprecated)
│
├── components/
│   ├── Modal.tsx           # Reusable modal dialog
│   ├── PrivateRoute.tsx    # Route protection wrapper
│   ├── Sidebar.tsx         # Admin sidebar navigation
│   ├── Topbar.tsx          # Header bar
│   └── ...
│
├── contexts/
│   ├── AuthContext.tsx     # Context definition (no component)
│   └── AuthProvider.tsx    # Provider implementation
│
├── hooks/
│   ├── useAuth.ts          # Auth context + login/logout mutations
│   ├── useChatbots.ts      # 8 chatbot operations
│   ├── useModels.ts        # 3 model operations
│   ├── useStatistics.ts    # Analytics data
│   └── useTokenUsage.ts    # Billing data
│
├── layouts/
│   ├── AdminLayout.tsx     # Protected admin layout
│   └── PublicLayout.tsx    # Public pages layout
│
├── pages/
│   ├── frontend/
│   │   ├── Home.tsx        # Landing page
│   │   ├── About.tsx       # About page
│   │   ├── Chat.tsx        # Public chat interface
│   │   └── Login.tsx       # Authentication page
│   │
│   ├── Dashboard.tsx       # Admin overview
│   ├── Chatbots.tsx        # Chatbot CRUD management
│   ├── Models.tsx          # Model configuration
│   ├── Playground.tsx      # Interactive testing
│   ├── Statistics.tsx      # Analytics dashboard
│   ├── TokenUsage.tsx      # Token tracking
│   └── Profile.tsx         # User profile
│
├── types/
│   └── api.ts              # TypeScript interfaces for all API types
│
├── utils/
│   ├── auth.ts             # Auth utilities
│   └── ...
│
├── App.tsx                 # Main routing configuration
├── main.tsx                # React entry point
└── index.css               # Global styles
```

## 🔌 API Integration

### Base Configuration

- **Base URL**: `http://localhost:8000` (configurable)
- **Authentication**: Bearer Token (JWT)
- **Content-Type**: `application/json`

### API Endpoints by Group

#### Authentication

```txt
POST   /auth/login          Login with username/password
POST   /auth/logout         Logout user
GET    /auth/verify         Verify token validity
GET    /auth/profile        Fetch current user profile
```

#### Chatbots

```txt
GET    /chatbots            List all chatbots
GET    /chatbots/activated-rag  Get active public chatbots
POST   /chatbots            Create new chatbot
PUT    /chatbots/{id}       Update chatbot
DELETE /chatbots/{id}       Delete chatbot
POST   /chatbots/{id}/vectorize      Vectorize documents
POST   /chatbots/{id}/upload-pdfs    Upload PDF documents
GET    /chatbots/{id}/documents      Get chatbot documents
DELETE /chatbots/documents/{id}      Delete document
POST   /chatbots/{id}/chat   Send message to chatbot
DELETE /chatbots/{id}/reset  Reset chat history
```

#### Models

```txt
GET    /models              List all models
POST   /models              Create model
PUT    /models/{id}         Update model
DELETE /models/{id}         Delete model
```

#### Statistics & Usage

```txt
GET    /statistics/summary  Get usage summary
GET    /usage/tokens        Get token usage metrics
```

### Request/Response Examples

#### Login Request

```typescript
POST /auth/login
{
  "username": "admin",
  "password": "password"
}

// Response
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer",
  "user": {
    "id": 1,
    "username": "admin",
    "email": "admin@example.com"
  }
}
```

#### Token Injection

```typescript
// All requests automatically include:
Authorization: Bearer {access_token}
```

## 🔒 Security

### Security Features Implemented

✅ **0 npm vulnerabilities** - Regularly audited dependencies
✅ **JWT Authentication** - Secure token-based auth
✅ **CORS Protection** - Backend enforces origin policy
✅ **Input Validation** - Client-side form validation
✅ **XSS Prevention** - No inline scripts or eval()
✅ **CSRF Protection** - Delegated to backend
✅ **Auto Logout** - 401 errors trigger automatic session cleanup
✅ **Secure Token Storage** - localStorage with httpOnly fallback
✅ **Type Safety** - Full TypeScript prevents many runtime errors
✅ **Code Review** - ESLint enforced best practices

### Security Considerations

#### Token Management

- Tokens stored in localStorage (consider httpOnly cookies for production)
- Automatic token injection via request interceptor
- 401 responses trigger automatic logout
- Token cleared on logout with localStorage removal

#### Authentication Flow

```typescript
// Request: Token automatically injected
GET /api/endpoint
Authorization: Bearer {token}

// Response: 401 handled automatically
Response 401 Unauthorized
  → localStorage.removeItem("token")
  → window.location.href = "/login"
  → User session cleared
```

#### Form Security

- Input validation on all forms
- Password fields concealed/revealed toggle
- Form submission disabled during request
- Error messages don't leak sensitive info

#### Code Security

- No hardcoded secrets
- Environment variables for sensitive config
- No `eval()` or `Function()` calls
- CSP-friendly (no inline scripts)

## 🎨 Code Quality

### TypeScript Configuration

- **Strict Mode**: Enabled
- **NoImplicitAny**: True
- **StrictNullChecks**: True
- **Type Checking**: Full project analysis

### ESLint Rules

- React best practices
- Hook rules enforcement
- TypeScript strict checks
- Import sorting
- Unused variable detection

### Code Metrics

```txt

Total Files: 25+
TypeScript Files: 21
CSS Files: 3
Lines of Code: ~2,500
Test Coverage: Ready for Jest setup
```

## 📊 Performance Metrics

### Bundle Analysis

```txt

Build Output:
├─ HTML: 0.46 KB (gzipped: 0.29 KB)
├─ CSS: 30.05 KB (gzipped: 5.94 KB)
└─ JS: 375.04 KB (gzipped: 114.32 KB)

Total Size: 405.55 KB
Total Gzipped: 120.55 KB

Build Time: ~1.02s
Modules Transformed: 1,851
```

### Optimization Techniques

- Vite code splitting
- Tree-shaking enabled
- CSS minification
- JavaScript minification
- Asset compression

## 🚀 Build & Deployment

### Production Build

```bash
npm run build
```

Output: `./dist/` directory ready for deployment

### Deploy Options

#### Static Hosting (Recommended)

- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

#### Environment Setup

```bash
# Build with production API URL
VITE_API_URL=https://api.production.com npm run build
```

### Server Configuration

Ensure server rewrites all routes to `index.html` for SPA routing:

#### Nginx

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

#### Apache

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

## 📝 License

Private project - All rights reserved

## 🤝 Contributing

This is a project showcasing modern React development practices:

- Architecture patterns (Context API, custom hooks)
- TypeScript best practices
- State management strategies
- Security implementation
- Code quality enforcement

---
