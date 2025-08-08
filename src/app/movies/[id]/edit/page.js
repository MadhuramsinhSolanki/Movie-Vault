'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useParams } from 'next/navigation'
import Navbar from '../../../../components/Navbar'
import FilePathInput from '../../../../components/FilePathInput'
import FilePathHelp from '../../../../components/FilePathHelp'

const genres = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 
  'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Animation', 
  'Crime', 'Family', 'Musical', 'War', 'Western', 'Biography', 'History', 'Sport'
]

export default function EditMovie() {
  const { data: session } = useSession()
  const router = useRouter()
  const params = useParams()
  const [loading, setLoading] = useState(false)
  const [fetchingMovie, setFetchingMovie] = useState(true)
  const [formData, setFormData] = useState({
    title: '',
    director: '',
    year: '',
    genre: [],
    rating: '',
    description: '',
    poster: '',
    filePath: '',
    fileSize: '',
    duration: '',
    watchStatus: 'unwatched',
    tags: '',
    notes: ''
  })

  useEffect(() => {
    if (session && params.id) {
      fetchMovie()
    }
  }, [session, params.id])

  const fetchMovie = async () => {
    try {
      const response = await fetch(`/api/movies/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        const movie = data.movie
        setFormData({
          title: movie.title || '',
          director: movie.director || '',
          year: movie.year ? movie.year.toString() : '',
          genre: movie.genre || [],
          rating: movie.rating ? movie.rating.toString() : '',
          description: movie.description || '',
          poster: movie.poster || '',
          filePath: movie.filePath || '',
          fileSize: movie.fileSize ? movie.fileSize.toString() : '',
          duration: movie.duration ? movie.duration.toString() : '',
          watchStatus: movie.watchStatus || 'unwatched',
          tags: movie.tags ? movie.tags.join(', ') : '',
          notes: movie.notes || ''
        })
      } else {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Error fetching movie:', error)
      router.push('/dashboard')
    } finally {
      setFetchingMovie(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleGenreChange = (genre) => {
    setFormData(prev => ({
      ...prev,
      genre: prev.genre.includes(genre)
        ? prev.genre.filter(g => g !== genre)
        : [...prev.genre, genre]
    }))
  }



  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const movieData = {
        ...formData,
        year: formData.year ? parseInt(formData.year) : undefined,
        rating: formData.rating ? parseFloat(formData.rating) : undefined,
        fileSize: formData.fileSize ? parseInt(formData.fileSize) : undefined,
        duration: formData.duration ? parseInt(formData.duration) : undefined,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : []
      }

      const response = await fetch(`/api/movies/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(movieData),
      })

      if (response.ok) {
        router.push('/dashboard')
      } else {
        const error = await response.json()
        alert(error.error || 'Error updating movie')
      }
    } catch (error) {
      alert('Error updating movie')
    } finally {
      setLoading(false)
    }
  }

  if (!session || fetchingMovie) {
    return (
          <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center text-gray-300">Loading...</div>
      </div>
    </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-800 rounded-lg shadow-lg border border-gray-700 p-6">
          <h1 className="text-2xl font-bold text-white mb-6">Edit Movie</h1>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Director
                </label>
                <input
                  type="text"
                  name="director"
                  value={formData.director}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Year
                </label>
                <input
                  type="number"
                  name="year"
                  min="1800"
                  max={new Date().getFullYear() + 5}
                  value={formData.year}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Rating (0-10)
                </label>
                <input
                  type="number"
                  name="rating"
                  min="0"
                  max="10"
                  step="0.1"
                  value={formData.rating}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  name="duration"
                  min="1"
                  value={formData.duration}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Watch Status
                </label>
                <select
                  name="watchStatus"
                  value={formData.watchStatus}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                >
                  <option value="unwatched">Unwatched</option>
                  <option value="watching">Currently Watching</option>
                  <option value="watched">Watched</option>
                </select>
              </div>
            </div>

            {/* File Path */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Movie File *
              </label>
              <FilePathInput
                value={formData.filePath}
                onChange={(path, size) => {
                  setFormData(prev => ({
                    ...prev,
                    filePath: path,
                    fileSize: size ? size.toString() : prev.fileSize
                  }))
                }}
                required={true}
                placeholder="Enter complete file path or browse to select file"
              />
            </div>

            {/* Genres */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Genres
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {genres.map(genre => (
                  <label key={genre} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.genre.includes(genre)}
                      onChange={() => handleGenreChange(genre)}
                      className="mr-2 rounded border-gray-600 text-yellow-500 bg-gray-700 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-300">{genre}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Poster URL */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Poster URL
              </label>
              <input
                type="url"
                name="poster"
                value={formData.poster}
                onChange={handleChange}
                placeholder="https://example.com/poster.jpg"
                className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Description
              </label>
              <textarea
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleChange}
                placeholder="action, adventure, superhero"
                className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Notes
              </label>
              <textarea
                name="notes"
                rows={3}
                value={formData.notes}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-2 border border-gray-600 rounded-md text-gray-300 bg-gray-700 hover:bg-gray-600 focus:ring-yellow-500 focus:border-yellow-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 rounded-md hover:from-yellow-500 hover:to-orange-600 focus:ring-yellow-500 focus:border-yellow-500 disabled:opacity-50 shadow-lg transform hover:scale-105 transition-all duration-200"
              >
                {loading ? 'Updating...' : 'Update Movie'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <FilePathHelp />
    </div>
  )
}