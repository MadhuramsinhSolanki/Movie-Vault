import mongoose from 'mongoose'

const MovieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a movie title'],
    maxlength: [200, 'Title cannot be more than 200 characters'],
  },
  director: {
    type: String,
    maxlength: [100, 'Director name cannot be more than 100 characters'],
  },
  year: {
    type: Number,
    min: [1800, 'Year must be realistic'],
    max: [new Date().getFullYear() + 5, 'Year cannot be too far in the future'],
  },
  genre: [{
    type: String,
    enum: ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Animation', 'Crime', 'Family', 'Musical', 'War', 'Western', 'Biography', 'History', 'Sport'],
  }],
  rating: {
    type: Number,
    min: [0, 'Rating cannot be negative'],
    max: [10, 'Rating cannot be more than 10'],
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot be more than 1000 characters'],
  },
  poster: {
    type: String, // URL or file path
  },
  filePath: {
    type: String,
    required: [true, 'Please provide the local file path'],
  },
  fileSize: {
    type: Number, // in bytes
  },
  duration: {
    type: Number, // in minutes
  },
  watchStatus: {
    type: String,
    enum: ['unwatched', 'watched', 'watching'],
    default: 'unwatched',
  },
  tags: [{
    type: String,
    maxlength: [50, 'Tag cannot be more than 50 characters'],
  }],
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot be more than 500 characters'],
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, {
  timestamps: true,
})

// Index for better query performance
MovieSchema.index({ userId: 1, title: 1 })
MovieSchema.index({ userId: 1, genre: 1 })
MovieSchema.index({ userId: 1, watchStatus: 1 })

export default mongoose.models.Movie || mongoose.model('Movie', MovieSchema)