import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import dbConnect from '../../../../lib/mongoose'
import Movie from '../../../../models/Movie'
import { authOptions } from '../../../../lib/auth'

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    await dbConnect()

    const { searchParams } = new URL(request.url)
    const genre = searchParams.get('genre')
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    let query = { userId: session.user.id }

    if (genre && genre !== 'all') {
      query.genre = { $in: [genre] }
    }

    if (status && status !== 'all') {
      query.watchStatus = status
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { director: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ]
    }

    const movies = await Movie.find(query).sort({ createdAt: -1 })

    return NextResponse.json({ movies })
  } catch (error) {
    console.error('Error fetching movies:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const movieData = await request.json()
    
    // Validate required fields
    if (!movieData.title || !movieData.filePath) {
      return NextResponse.json(
        { error: 'Title and file path are required' },
        { status: 400 }
      )
    }

    await dbConnect()

    const movie = await Movie.create({
      ...movieData,
      userId: session.user.id,
    })

    return NextResponse.json({ movie }, { status: 201 })
  } catch (error) {
    console.error('Error creating movie:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}