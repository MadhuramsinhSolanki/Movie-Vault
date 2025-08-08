'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Navbar from '../../../components/Navbar'
import FilePathInput from '../../../components/FilePathInput'
import FilePathHelp from '../../../components/FilePathHelp'

const genres = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 
  'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Animation', 
  'Crime', 'Family', 'Musical', 'War', 'Western', 'Biography', 'History', 'Sport'
]

export default function AddMovie() {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    genre: [],
    filePath: '',
    fileSize: ''
  })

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
    
    // Validate required fields
    if (!formData.title || !formData.filePath) {
      alert('Please fill in all required fields: Movie Name and File Path')
      return
    }

    if (!formData.genre || formData.genre.length === 0) {
      alert('Please select at least one genre')
      return
    }

    setLoading(true)

    try {
      const movieData = {
        ...formData,
        fileSize: formData.fileSize ? parseInt(formData.fileSize) : undefined,
        watchStatus: 'unwatched' // Default value
      }

      const response = await fetch('/api/movies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(movieData),
      })

      if (response.ok) {
        router.push('/dashboard')
      } else {
        const error = await response.json()
        alert(error.error || 'Error adding movie')
      }
    } catch (error) {
      alert('Error adding movie')
    } finally {
      setLoading(false)
    }
  }

  if (!session) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navbar />
      
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-gray-800 rounded-lg shadow-lg border border-gray-700 p-6">
          <h1 className="text-2xl font-bold text-white mb-6">Add Movie</h1>
          <p className="text-gray-400 mb-6">Just the essentials - Name, File Path, and Genre</p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Movie Name */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Movie Name *
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter movie name"
                className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>

            {/* Movie File Path */}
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
                    fileSize: size || prev.fileSize
                  }))
                }}
                required={true}
                placeholder="Enter complete file path or browse to select file"
              />
            </div>

            {/* Genres */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Genres *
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
              {formData.genre.length === 0 && (
                <p className="text-xs text-gray-500 mt-1">Please select at least one genre</p>
              )}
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
                {loading ? 'Adding...' : 'Add Movie'}
              </button>
            </div>
          </form>
        </div>
      </div>
      <FilePathHelp />
    </div>
  )
}