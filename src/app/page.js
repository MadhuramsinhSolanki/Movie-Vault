'use client'

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Film, Play, Shield, Database } from 'lucide-react'
import Link from 'next/link'

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return
    if (session) {
      router.push('/dashboard')
    }
  }, [session, status, router])

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (session) {
    return null // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Hero Section */}
      <div className="relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className="flex justify-center mb-8">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-4 rounded-2xl shadow-lg">
                <Film className="h-12 w-12 text-gray-900" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Movie <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">Vault</span>
            </h1>
            
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Organize and manage your local movie collection with ease. 
              Track what you've watched, discover new favorites, and keep your entertainment library perfectly organized.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/signup"
                className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-gray-900 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 md:py-4 md:text-lg md:px-10 shadow-lg transform hover:scale-105 transition-all duration-200"
              >
                Get Started
              </Link>
              <Link
                href="/auth/signin"
                className="inline-flex items-center px-8 py-3 border border-yellow-400 text-base font-medium rounded-md text-yellow-400 bg-transparent hover:bg-yellow-400 hover:text-gray-900 md:py-4 md:text-lg md:px-10 transition-all duration-200"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white mb-4">
              Everything you need to manage your movies
            </h2>
            <p className="text-lg text-gray-300">
              Powerful features to organize, track, and enjoy your movie collection
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Database className="h-8 w-8 text-gray-900" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Local Storage
              </h3>
              <p className="text-gray-300">
                Keep track of movies stored locally on your device without any uploads or cloud dependency.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-gradient-to-r from-orange-400 to-red-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Play className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Watch Tracking
              </h3>
              <p className="text-gray-300">
                Mark movies as watched, unwatched, or currently watching. Rate and review your favorites.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-gradient-to-r from-red-400 to-pink-500 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">
                Secure & Private
              </h3>
              <p className="text-gray-300">
                Your movie collection is private and secure with user authentication and personal accounts.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 bg-gradient-to-r from-yellow-600 to-orange-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Ready to organize your movie collection?
          </h2>
          <p className="text-xl text-gray-800 mb-8">
            Create your account and start building your personal movie vault today.
          </p>
          <Link
            href="/auth/signup"
            className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-yellow-600 bg-white hover:bg-gray-100 md:py-4 md:text-lg md:px-10 shadow-lg transform hover:scale-105 transition-all duration-200"
          >
            Start Your Collection
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <Film className="h-6 w-6 text-yellow-400 mr-2" />
            <span className="text-lg font-semibold">Movie Vault</span>
          </div>
          <p className="text-gray-400">
            Your personal movie collection manager
          </p>
        </div>
      </footer>
    </div>
  )
}
