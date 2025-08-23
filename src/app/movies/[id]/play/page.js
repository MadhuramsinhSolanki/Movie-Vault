import Navbar from '../../../../components/Navbar'
import { getServerSession } from 'next-auth'
import { authOptions } from '../../../../../lib/auth'
import { redirect } from 'next/navigation'

export default async function PlayMovie({ params }) {
  const session = await getServerSession(authOptions)
  if (!session) {
    redirect('/auth/signin')
  }

  const { id } = await params

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-white mb-4">Now Playing</h1>
        <div className="bg-black rounded-lg overflow-hidden border border-gray-700">
          <video
            controls
            className="w-full h-[60vh] bg-black"
            src={`/api/stream/${id}`}
          />
        </div>
      </div>
    </div>
  )
}


