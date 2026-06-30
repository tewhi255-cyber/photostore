# PhotoStore - Photo Storage Web Application

A full-stack photo storage application built with React, Node.js, Express, and MySQL. Features secure authentication, image upload with drag-and-drop, album management, favorites, sharing, trash, and an admin panel.

## Features

- **Authentication**: Register, login, JWT-based auth, forgot/reset password, profile management
- **Dashboard**: Statistics, storage usage, recent uploads, quick upload
- **Image Upload**: Drag-and-drop, multi-file, progress bar, preview, validation
- **Gallery**: Grid view, search, filter, sort, infinite scroll, lazy loading
- **Albums**: Create, manage, add/remove images, share albums
- **Favorites**: Toggle, view all favorites
- **Trash**: Restore or permanently delete images
- **Sharing**: Generate shareable links with password protection and expiration
- **Admin Panel**: Manage users, moderate images, view system analytics
- **Dark Mode**: Full dark/light theme support
- **Mobile-First**: Fully responsive design
- **Security**: Helmet, CORS, rate limiting, input validation, SQL injection prevention

## Tech Stack

- **Frontend**: React 18, Vite, React Router, Tailwind CSS, TanStack Query, Framer Motion, React Icons, Recharts
- **Backend**: Node.js, Express, JWT, Bcrypt, Multer, Sharp, MySQL2
- **Database**: MySQL 8.0

## Quick Start

### Prerequisites

- Node.js 18+
- MySQL 8.0
- npm

### Setup

```bash
# Clone the repository
git clone <repo-url>
cd photostore

# Install backend dependencies
cd Server
npm install

# Install frontend dependencies
cd ../Client
npm install
```

### Configuration

Create `Server/.env`:

```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_NAME=photostore
DB_USER=root
DB_PASSWORD=password
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
UPLOAD_DIR=uploads
MAX_FILE_SIZE=20971520
FRONTEND_URL=http://localhost:5173
```

### Database Setup

```bash
# The app auto-creates the database and tables on first run
# To seed test data:
cd Server
npm run seed
```

**Test credentials after seeding:**
- Admin: `admin@photostore.com` / `admin123`
- User: `user@photostore.com` / `user123`

### Run Development

```bash
# Terminal 1 - Start backend
cd Server
npm run dev

# Terminal 2 - Start frontend
cd Client
npm run dev
```

The app will be available at `http://localhost:5173`.

### Docker

```bash
docker-compose up -d
```

The app will be available at `http://localhost:5000`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Images
- `POST /api/images/upload` - Upload images
- `GET /api/images` - List images (with search, filter, sort)
- `GET /api/images/:id` - Get image details
- `PUT /api/images/:id` - Update image metadata
- `DELETE /api/images/:id` - Soft delete (move to trash)
- `PUT /api/images/:id/restore` - Restore from trash
- `DELETE /api/images/:id/permanent` - Permanently delete

### Albums
- `POST /api/albums` - Create album
- `GET /api/albums` - List albums
- `GET /api/albums/:id` - Get album
- `PUT /api/albums/:id` - Update album
- `DELETE /api/albums/:id` - Delete album
- `POST /api/albums/:id/images` - Add images to album
- `DELETE /api/albums/:id/images/:imageId` - Remove image from album

### Favorites
- `POST /api/favorites/:imageId` - Toggle favorite
- `GET /api/favorites` - Get favorites

### Sharing
- `POST /api/share` - Create share link
- `GET /api/share/:token` - Access shared item
- `GET /api/share/my` - Get my shares
- `DELETE /api/share/:id` - Delete share

### Dashboard
- `GET /api/dashboard/stats` - User dashboard stats
- `GET /api/dashboard/admin` - Admin stats

## Project Structure

```
photostore/
  Server/
    config/database.js
    controllers/
    middleware/
    models/
    routes/
    validators/
    seeds/seed.js
    utils/helpers.js
    server.js
  Client/
    src/
      components/layout/
      components/ui/
      context/
      hooks/
      pages/
      services/api.js
      utils/helpers.js
    App.jsx
    main.jsx
  Dockerfile
  docker-compose.yml
```
