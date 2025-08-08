# Movie Vault

A fullstack Next.js web application for organizing and managing your local movie collection with user authentication and MongoDB storage.

## Features

- **User Authentication**: Secure login and registration using NextAuth.js
- **Movie Management**: Add, edit, delete, and organize your movie collection
- **Local File Tracking**: Keep track of movies stored locally on your device
- **Watch Status**: Mark movies as watched, unwatched, or currently watching
- **Search & Filter**: Find movies by title, director, genre, or watch status
- **Ratings & Reviews**: Rate movies and add personal notes
- **Responsive Design**: Beautiful, modern UI built with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Authentication**: NextAuth.js with credentials provider
- **Database**: MongoDB with Mongoose ODM
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Language**: JavaScript

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd movie-vault
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory with the following variables:

```bash
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/movievault

# NextAuth.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here

# Generate a secret with: openssl rand -base64 32
```

4. Start your MongoDB server (if running locally)

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) with your browser

### Setting Up MongoDB

#### Local MongoDB
1. Install MongoDB on your system
2. Start the MongoDB service
3. The application will create the database automatically

#### MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string and update `MONGODB_URI` in `.env.local`

## Usage

1. **Sign Up**: Create a new account or sign in with existing credentials
2. **Add Movies**: Click "Add Movie" to add movies to your collection
3. **Organize**: Use genres, tags, and watch status to organize your library
4. **Search**: Use the search bar and filters to find specific movies
5. **Track Progress**: Mark movies as watched/unwatched and rate them

## Project Structure

```
movie-vault/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   └── movies/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── movies/
│   │   └── layout.js
│   └── components/
├── lib/
├── models/
└── public/
```

## Key Components

- **Authentication**: NextAuth.js with MongoDB adapter
- **Movie Model**: Comprehensive schema for movie data
- **User Model**: User management with secure password hashing
- **API Routes**: RESTful endpoints for CRUD operations
- **Responsive UI**: Mobile-first design with Tailwind CSS

## API Endpoints

- `POST /api/auth/register` - User registration
- `GET /api/movies` - Get user's movies (with filtering)
- `POST /api/movies` - Add new movie
- `GET /api/movies/[id]` - Get specific movie
- `PUT /api/movies/[id]` - Update movie
- `DELETE /api/movies/[id]` - Delete movie

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/movievault` |
| `NEXTAUTH_URL` | Application URL | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Secret key for NextAuth.js | Generated with `openssl rand -base64 32` |

## Security Features

- Password hashing with bcryptjs
- JWT-based session management
- Protected API routes
- User-specific data isolation
- Input validation and sanitization

## Movie Management Features

- **File Path Tracking**: Keep track of where your movies are stored locally
- **Metadata Management**: Store title, director, year, genre, rating, and description
- **Watch Status**: Track viewing progress (unwatched, watching, watched)
- **Tagging System**: Add custom tags for better organization
- **Rating System**: Rate movies from 0-10
- **File Information**: Track file size and duration
- **Search & Filter**: Find movies by multiple criteria
- **Poster Support**: Add movie poster URLs

## Browser File Selection

The application includes a file browser for selecting local movie files. Note that browser security restrictions may limit access to full file paths on some systems.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you encounter any issues or have questions, please create an issue in the repository.

## Future Enhancements

- Import from CSV/spreadsheet
- Movie metadata lookup from external APIs
- Backup and restore functionality
- Advanced filtering and sorting options
- Movie recommendation system
- Export functionality