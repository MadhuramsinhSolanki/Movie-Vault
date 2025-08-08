'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Search, Filter, Grid, List } from 'lucide-react'
import Navbar from '../../components/Navbar'
import MovieCard from '../../components/MovieCard'

const genres = [
  'All', 'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 
  'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Animation', 
  'Crime', 'Family', 'Musical', 'War', 'Western', 'Biography', 'History', 'Sport'
]

const watchStatuses = [
  { value: 'all', label: 'All Movies' },
  { value: 'unwatched', label: 'Unwatched' },
  { value: 'watching', label: 'Currently Watching' },
  { value: 'watched', label: 'Watched' }
]

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (!session) {
      router.push('/auth/signin')
      return
    }
    fetchMovies()
  }, [session, status, router, selectedGenre, selectedStatus, searchTerm])

  const fetchMovies = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (selectedGenre !== 'All') params.append('genre', selectedGenre)
      if (selectedStatus !== 'all') params.append('status', selectedStatus)
      if (searchTerm) params.append('search', searchTerm)

      const response = await fetch(`/api/movies?${params}`)
      if (response.ok) {
        const data = await response.json()
        setMovies(data.movies)
      }
    } catch (error) {
      console.error('Error fetching movies:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteMovie = (movieId) => {
    setMovies(movies.filter(movie => movie._id !== movieId))
  }

  const getMovieStats = () => {
    const total = movies.length
    const watched = movies.filter(m => m.watchStatus === 'watched').length
    const watching = movies.filter(m => m.watchStatus === 'watching').length
    const unwatched = movies.filter(m => m.watchStatus === 'unwatched').length
    
    return { total, watched, watching, unwatched }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  const stats = getMovieStats()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Welcome back, {session.user.name}!
          </h1>
          <p className="text-gray-300">Manage your movie collection</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <div className="text-2xl font-bold text-yellow-400">{stats.total}</div>
            <div className="text-sm text-gray-300">Total Movies</div>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <div className="text-2xl font-bold text-green-400">{stats.watched}</div>
            <div className="text-sm text-gray-300">Watched</div>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <div className="text-2xl font-bold text-orange-400">{stats.watching}</div>
            <div className="text-sm text-gray-300">Currently Watching</div>
          </div>
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
            <div className="text-2xl font-bold text-gray-400">{stats.unwatched}</div>
            <div className="text-sm text-gray-300">Unwatched</div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search movies..."
                className="pl-10 pr-4 py-2 border border-gray-600 rounded-md w-full bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-md text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </button>

            {/* View Mode */}
            <div className="flex border border-gray-600 rounded-md">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-3 py-2 text-sm font-medium ${
                  viewMode === 'grid'
                    ? 'bg-yellow-500 text-gray-900'
                    : 'text-gray-300 hover:bg-gray-600'
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 text-sm font-medium border-l border-gray-600 ${
                  viewMode === 'list'
                    ? 'bg-yellow-500 text-gray-900'
                    : 'text-gray-300 hover:bg-gray-600'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Filter Options */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-600">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Genre
                  </label>
                  <select
                    value={selectedGenre}
                    onChange={(e) => setSelectedGenre(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                  >
                    {genres.map(genre => (
                      <option key={genre} value={genre}>{genre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Watch Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-600 rounded-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
                  >
                    {watchStatuses.map(status => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Movies Grid/List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-lg text-gray-300">Loading movies...</div>
          </div>
        ) : movies.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-lg text-gray-300 mb-4">No movies found</div>
            <p className="text-gray-400 mb-6">
              {searchTerm || selectedGenre !== 'All' || selectedStatus !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Start building your movie collection'}
            </p>
            <a
              href="/movies/add"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-gray-900 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              Add Your First Movie
            </a>
          </div>
        ) : (
          <div className={`${
            viewMode === 'grid'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
              : 'space-y-4'
          }`}>
            {movies.map(movie => (
              <MovieCard
                key={movie._id}
                movie={movie}
                onDelete={handleDeleteMovie}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}