# Vynq

Vynq is a full-stack Discord-inspired communication platform. It provides
account registration and login, servers and invite links, channels, real-time
messaging, member and role management, profile management, and Nitro-style
Razorpay subscriptions.

## Features

- User registration, login, logout, Google OAuth, password reset, and OTP verification
- HTTP-only cookie-based authentication with automatic access-token refresh
- Create, update, delete, join, and leave servers
- Server invite codes and member management
- Server roles and role assignment
- Text channels and direct channel messaging
- Real-time Socket.IO channel rooms
- Message attachments and profile pictures through ImageKit
- User search and profile updates
- Razorpay payment orders and verified 30-day Nitro entitlements
- Redis-backed server-side functionality

## Tech Stack

### Frontend

- React 19
- Vite 8
- Redux Toolkit
- React Router
- Axios
- Socket.IO Client
- Tailwind CSS
- Lucide React

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- Redis and ioredis
- Socket.IO
- JWT and cookies
- Passport Google OAuth
- Multer
- ImageKit
- Brevo or Resend email utilities
- Razorpay

## Project Structure

```text
Discord/
├── client/                 # React and Vite frontend
│   └── src/
│       ├── components/     # UI and feature components
│       ├── pages/          # Login, register, and welcome pages
│       ├── routes/         # Application routes
│       ├── services/       # API service modules
│       ├── features/       # Redux slices
│       ├── hooks/          # Socket and channel hooks
│       └── socket/         # Socket.IO client setup
├── server/                 # Express, MongoDB, and Socket.IO backend
│   └── src/
│       ├── controllers/    # Request handlers
│       ├── routes/         # API routes
│       ├── models/         # Mongoose models
│       ├── middlewares/    # Auth and validation middleware
│       ├── services/       # Email and storage services
│       ├── validators/     # Request validation rules
│       └── socket/         # Real-time server events
├── INTEGRATION_GUIDE.md
└── razorpay.md
```

## Requirements

Install the following before running Vynq:

- Node.js 18 or newer
- npm
- MongoDB
- Redis
- A Google OAuth application
- An ImageKit account
- A Brevo or email provider account
- A Razorpay test account

## Installation

Clone the repository and install dependencies for both applications.

```bash
git clone <your-repository-url>
cd Discord

cd server
npm install

cd ../client
npm install
```

## Backend Environment Variables

Create `server/.env` and add the variables below. Keep real secrets out of
source control and never expose the JWT or payment secret key in the client.

```env
PORT=3000

MONGO_URI=mongodb://127.0.0.1:27017/vynq

REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=

JWT_SECRET_KEY=replace_with_a_long_random_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

GOOGLE_USER=your_email@example.com
GOOGLE_REFRESH_TOKEN=your_google_refresh_token

IK_URL=https://ik.imagekit.io/your_imagekit_id
IK_PUBLIC_KEY=your_imagekit_public_key
IK_PRIVATE_KEY=your_imagekit_private_key

BREVO_API_KEY=your_brevo_api_key

RAZOR_PAY_API_KEY=rzp_test_your_key
RAZOR_PAY_SECRET_KEY=your_razorpay_secret
```

The backend is currently configured for the local frontend origin
`http://localhost:5173`.

## Running the Project

Start MongoDB and Redis, then run the backend:

```bash
cd server
npm run script
```

The API uses `http://localhost:3000`.

Start the frontend in a second terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in a browser.

## Available Scripts

### Backend

| Command | Description |
| --- | --- |
| `npm run script` | Starts `server.js` with Nodemon |

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Creates a production build |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs Oxlint |

## API Overview

All API routes are prefixed with `/api`.

| Area | Base route | Authentication |
| --- | --- | --- |
| Authentication | `/api/auth` | Public or cookie-authenticated |
| Servers | `/api/servers` and `/api/server` | Required |
| Channels | `/api/servers/:serverId/channels` | Required |
| Messages | `/api/messages/:channelId/messages` | Required |
| Members | `/api/servers/:serverId/members` | Required |
| Roles | `/api/roles/:serverId/roles` | Required |
| Users | `/api/user` | Required |
| Payments | `/api/payments` | Required |

Use the health endpoint to confirm that the API is running:

```http
GET http://localhost:3000/health
```

## Authentication

The backend stores access and refresh information in HTTP cookies. Login,
logout, Google OAuth, password reset, and OTP endpoints are available under
`/api/auth`.

The Axios client:

- Sends cookies with every request
- Automatically calls `/api/auth/refresh` after an unauthorized response
- Retries the original request once

## Real-Time Messaging

Socket.IO is started with the Express HTTP server. Authenticated clients can
join and leave channel rooms:

```text
join-channel
leave-channel
channel:error
```

Room names use the format `channel:<channelId>`. The server checks whether the
socket user is a member of the channel's server before allowing a join.

## Payments and Nitro

Vynq supports a Razorpay-powered Nitro subscription costing `₹299` for 30
days.

1. The client requests an order from `/api/payments/create-order`.
2. Razorpay Checkout opens with the returned order details.
3. The client sends the Checkout payment IDs to `/api/payments/verify`.
4. The backend verifies the HMAC signature and payment details.
5. The backend creates or extends the user's Nitro entitlement.

For complete payment setup and testing instructions, see
[`razorpay.md`](./razorpay.md).

## Frontend Configuration

The frontend currently uses:

```javascript
http://localhost:3000
```

as the backend URL in `client/src/config/api.js`.

When deploying, update that value and align the backend CORS and Socket.IO
origins, Google OAuth callback URL, and Razorpay configuration with the
production domains.

## Production Checklist

- Use HTTPS for the frontend and backend
- Configure environment variables through a secret manager
- Restrict CORS to trusted production domains
- Set MongoDB and Redis network security
- Use secure, cross-site cookie settings as required by your deployment
- Use live Razorpay credentials only after test payments succeed
- Add persistent rate limiting and centralized logging
- Add automated tests for authentication, messaging, and payments
- Configure a production ImageKit folder policy

## Additional Documentation

- [`INTEGRATION_GUIDE.md`](./INTEGRATION_GUIDE.md) - frontend and backend integration notes
- [`razorpay.md`](./razorpay.md) - Razorpay Nitro payment flow
- [`server/express-validators.md`](./server/express-validators.md) - Express validator notes
