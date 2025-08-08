'use client'

import { useState } from 'react'
import { Edit, Trash2, Play, Eye, EyeOff, Clock } from 'lucide-react'
import Link from 'next/link'

const watchStatusIcons = {
  unwatched: EyeOff,
  watching: Clock,
  watched: Eye,
}

const watchStatusColors = {
  unwatched: 'text-gray-500',
  watching: 'text-yellow-500',
  watched: 'text-green-500',
}

export default function MovieCard({ movie, onDelete }) {
  const [loading, setLoading] = useState(false)
  const WatchIcon = watchStatusIcons[movie.watchStatus]

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this movie?')) return

    setLoading(true)
    try {
      const response = await fetch(`/api/movies/${movie._id}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        onDelete(movie._id)
      } else {
        alert('Error deleting movie')
      }
    } catch (error) {
      alert('Error deleting movie')
    } finally {
      setLoading(false)
    }
  }

  const formatFileSize = (bytes) => {
    if (!bytes) return 'Unknown size'
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDuration = (minutes) => {
    if (!minutes) return 'Unknown duration'
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-700 hover:border-yellow-400/50">
      {movie.poster && (
        <div className="aspect-[2/3] w-full overflow-hidden bg-gray-200">
          <img
            src={movie.poster}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-white truncate">
            {movie.title}
          </h3>
          <WatchIcon className={`h-5 w-5 ${watchStatusColors[movie.watchStatus]} flex-shrink-0 ml-2`} />
        </div>

        {movie.director && (
          <p className="text-sm text-gray-300 mb-2">Directed by {movie.director}</p>
        )}

        {movie.year && (
          <p className="text-sm text-gray-400 mb-2">{movie.year}</p>
        )}

        {movie.genre && movie.genre.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {movie.genre.slice(0, 3).map((g, index) => (
              <span
                key={index}
                className="inline-block bg-gradient-to-r from-yellow-400/20 to-orange-500/20 text-yellow-400 text-xs px-2 py-1 rounded-full border border-yellow-400/30"
              >
                {g}
              </span>
            ))}
            {movie.genre.length > 3 && (
              <span className="text-xs text-gray-400">+{movie.genre.length - 3} more</span>
            )}
          </div>
        )}

        {movie.rating && (
          <div className="flex items-center mb-2">
            <span className="text-sm text-gray-300">Rating: </span>
            <span className="text-sm font-medium text-yellow-400 ml-1">
              {movie.rating}/10
            </span>
          </div>
        )}

        <div className="text-xs text-gray-400 mb-3 space-y-1">
          {movie.fileSize && (
            <div>Size: {formatFileSize(movie.fileSize)}</div>
          )}
          {movie.duration && (
            <div>Duration: {formatDuration(movie.duration)}</div>
          )}
        </div>

        {movie.description && (
          <p className="text-sm text-gray-300 mb-3 line-clamp-3">
            {movie.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-gray-700">
          <div className="flex space-x-2">
            <button
              onClick={() => {
                if (movie.filePath) {
                  try {
                    // Normalize the file path for different operating systems
                    let normalizedPath = movie.filePath
                    
                    // Handle Windows paths
                    if (normalizedPath.includes('\\')) {
                      normalizedPath = normalizedPath.replace(/\\/g, '/')
                    }
                    
                    // Ensure proper file:// protocol format
                    if (!normalizedPath.startsWith('file://')) {
                      normalizedPath = `file:///${normalizedPath}`
                    }
                    
                    // Remove duplicate slashes except after protocol
                    normalizedPath = normalizedPath.replace(/([^:]\/)\/+/g, '$1')
                    
                    console.log('Opening file:', normalizedPath)
                    window.open(normalizedPath, '_blank')
                  } catch (error) {
                    console.error('Error opening file:', error)
                    alert(`Cannot open file: ${movie.filePath}\n\nTry opening the file manually or check if the path is correct.`)
                  }
                }
              }}
              className="inline-flex items-center px-3 py-1.5 border border-gray-600 text-xs font-medium rounded text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
              title="Play movie"
            >
              <Play className="h-3 w-3 mr-1" />
              Play
            </button>
            
            <Link
              href={`/movies/${movie._id}/edit`}
              className="inline-flex items-center px-3 py-1.5 border border-gray-600 text-xs font-medium rounded text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
            >
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Link>
          </div>

          <button
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex items-center px-3 py-1.5 border border-red-500 text-xs font-medium rounded text-red-400 bg-gray-700 hover:bg-red-500 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 transition-colors duration-200"
          >
            <Trash2 className="h-3 w-3 mr-1" />
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}