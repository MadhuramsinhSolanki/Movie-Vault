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

    // Auto-detect genres using OMDb based on the title
    const allowedGenres = new Set([
      'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror',
      'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'Documentary', 'Animation',
      'Crime', 'Family', 'Musical', 'War', 'Western', 'Biography', 'History', 'Sport'
    ])

    const omdbToAllowedMap = {
      'Science Fiction': 'Sci-Fi',
      'Music': 'Musical',
      'Biography': 'Biography',
      'Animation': 'Animation',
      'History': 'History',
      'War': 'War',
      'Western': 'Western',
      'Family': 'Family',
      'Sport': 'Sport',
      'Crime': 'Crime',
      'Mystery': 'Mystery',
      'Romance': 'Romance',
      'Fantasy': 'Fantasy',
      'Horror': 'Horror',
      'Comedy': 'Comedy',
      'Drama': 'Drama',
      'Action': 'Action',
      'Thriller': 'Thriller',
      'Documentary': 'Documentary',
      'Animation': 'Animation',
    }

    function normalizeTitle(rawTitle) {
      if (!rawTitle) return { cleanTitle: '', year: undefined }
      // Replace separators with spaces
      let t = String(rawTitle).replace(/[._]+/g, ' ')
      // Extract year if present
      const yearMatch = t.match(/(?:^|\D)(19\d{2}|20\d{2})(?:\D|$)/)
      const year = yearMatch ? parseInt(yearMatch[1], 10) : undefined
      // Remove common release tags and quality markers
      const junk = [
        '1080p', '720p', '2160p', '480p', '4k', 'hdr', 'hdr10', 'dv', 'dolby vision', 'x264', 'x265', 'h264', 'hevc',
        'webrip', 'web-dl', 'webdl', 'bluray', 'brrip', 'bdrip', 'dvdrip', 'cam', 'proper', 'repack', 'extended',
        'dual', 'audio', 'multiaudio', 'aac', 'dts', 'dd5', '10bit', '8bit', 'yify', 'hindi', 'english', 'subs', 'subbed'
      ]
      const junkRegex = new RegExp(`\\b(${junk.join('|')})\\b`, 'gi')
      t = t.replace(junkRegex, ' ')
      // Remove leftover brackets and extra spaces
      t = t.replace(/[\[\](){}-]/g, ' ')
      t = t.replace(/\s+/g, ' ').trim()
      return { cleanTitle: t, year }
    }

    async function fetchOmdbGenresByTitle(apiKey, rawTitle) {
      const { cleanTitle, year } = normalizeTitle(rawTitle)
      const candidates = Array.from(new Set([
        rawTitle,
        cleanTitle,
      ])).filter(Boolean)

      // Try direct title lookups (without year)
      for (const titleCandidate of candidates) {
        const tUrl = `https://www.omdbapi.com/?t=${encodeURIComponent(titleCandidate)}&apikey=${apiKey}`
        try {
          const res = await fetch(tUrl, { cache: 'no-store' })
          if (res.ok) {
            const data = await res.json()
            if (data && data.Response !== 'False' && typeof data.Genre === 'string') {
              return data.Genre.split(',').map(g => g.trim())
            }
          }
        } catch {}
      }

      // Try search, pick best candidate by year if available, else first
      for (const titleCandidate of candidates) {
        const sUrl = `https://www.omdbapi.com/?s=${encodeURIComponent(titleCandidate)}&apikey=${apiKey}`
        try {
          const res = await fetch(sUrl, { cache: 'no-store' })
          if (res.ok) {
            const data = await res.json()
            if (data && data.Response !== 'False' && Array.isArray(data.Search) && data.Search.length > 0) {
              const picked = (year && data.Search.find(i => parseInt(i.Year, 10) === year)) || data.Search[0]
              if (picked && picked.imdbID) {
                const iUrl = `https://www.omdbapi.com/?i=${encodeURIComponent(picked.imdbID)}&apikey=${apiKey}`
                const iRes = await fetch(iUrl, { cache: 'no-store' })
                if (iRes.ok) {
                  const iData = await iRes.json()
                  if (iData && iData.Response !== 'False' && typeof iData.Genre === 'string') {
                    return iData.Genre.split(',').map(g => g.trim())
                  }
                }
              }
            }
          }
        } catch {}
      }

      return []
    }

    let detectedGenres = []
    const apiKey = process.env.OMDB_API_KEY
    const title = movieData.title

    if (!apiKey) {
      console.warn('[movies POST] OMDB_API_KEY is not set; skipping genre auto-detection')
    }

    if (apiKey && title) {
      try {
        const rawGenres = await fetchOmdbGenresByTitle(apiKey, title)
        if (!rawGenres || rawGenres.length === 0) {
          console.warn(`[movies POST] No genres found from OMDb for title: ${title}`)
        }
        detectedGenres = rawGenres
          .map(g => omdbToAllowedMap[g] || g)
          .filter(g => allowedGenres.has(g))
      } catch {}
    }

    // Fallback: Try TMDB if OMDb fails
    if ((!detectedGenres || detectedGenres.length === 0) && title) {
      const tmdbKey = process.env.TMDB_API_KEY
      if (!tmdbKey) {
        console.warn('[movies POST] TMDB_API_KEY not set; skipping TMDB fallback')
      } else {
        try {
          async function fetchTmdbGenresByTitle(tmdbApiKey, rawTitle) {
            const { cleanTitle } = normalizeTitle(rawTitle)
            const candidates = Array.from(new Set([
              rawTitle,
              cleanTitle,
            ])).filter(Boolean)

            // Search movie
            for (const c of candidates) {
              const sUrl = `https://api.themoviedb.org/3/search/movie?query=${encodeURIComponent(c)}&include_adult=false&language=en-US&page=1&api_key=${tmdbApiKey}`
              const sRes = await fetch(sUrl, { cache: 'no-store' })
              if (!sRes.ok) continue
              const sData = await sRes.json()
              if (!sData || !Array.isArray(sData.results) || sData.results.length === 0) continue
              const picked = sData.results[0]
              if (!picked || !picked.id) continue

              const dUrl = `https://api.themoviedb.org/3/movie/${picked.id}?language=en-US&api_key=${tmdbApiKey}`
              const dRes = await fetch(dUrl, { cache: 'no-store' })
              if (!dRes.ok) continue
              const dData = await dRes.json()
              if (dData && Array.isArray(dData.genres)) {
                return dData.genres.map(g => g.name)
              }
            }
            return []
          }

          const tmdbRaw = await fetchTmdbGenresByTitle(tmdbKey, title)
          if (tmdbRaw && tmdbRaw.length > 0) {
            detectedGenres = tmdbRaw
              .map(g => omdbToAllowedMap[g] || g)
              .filter(g => allowedGenres.has(g))
          } else {
            console.warn(`[movies POST] No genres found from TMDB for title: ${title}`)
          }
        } catch (e) {
          console.warn('[movies POST] TMDB fallback failed:', e?.message || e)
        }
      }
    }

    const payload = {
      ...movieData,
      userId: session.user.id,
    }
    if (detectedGenres.length > 0) {
      payload.genre = detectedGenres
    } else {
      delete payload.genre
    }

    const movie = await Movie.create(payload)

    return NextResponse.json({ movie }, { status: 201 })
  } catch (error) {
    console.error('Error creating movie:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}