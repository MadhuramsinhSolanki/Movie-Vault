import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import fs from 'fs'
import path from 'path'
import { Readable } from 'stream'
import dbConnect from '../../../../../lib/mongoose'
import Movie from '../../../../../models/Movie'
import { authOptions } from '../../../../../lib/auth'

function parseLibraryRoots() {
  const raw = process.env.LIBRARY_ROOTS || ''
  return raw
    .split(/[;,]/)
    .map(s => s.trim())
    .filter(Boolean)
}

async function tryStat(file) {
  try {
    return await fs.promises.stat(file)
  } catch {
    return null
  }
}

async function resolveAlternatePath(originalPath) {
  const roots = parseLibraryRoots()
  const base = path.basename(originalPath)
  const parent = path.basename(path.dirname(originalPath))

  // 1) Try swapping drive letters using configured or default drives
  const driveMatch = /^[A-Za-z]:/.exec(originalPath)
  if (driveMatch) {
    const rest = originalPath.slice(2) // keep the leading backslash or slash if present
    const driveList = (process.env.LIBRARY_DRIVES || 'C,D').split(/[;,]/).map(d => d.replace(':', '').toUpperCase().trim()).filter(Boolean)
    for (const d of driveList) {
      const candidate = `${d}:${rest}`
      const s = await tryStat(candidate)
      if (s && s.isFile()) return candidate
    }
  }

  // 2) Try configured library roots with filename directly and with parent folder + filename
  for (const root of roots) {
    for (const candidate of [path.join(root, base), path.join(root, parent, base)]) {
      const s = await tryStat(candidate)
      if (s && s.isFile()) return candidate
    }
  }

  return null
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase()
  switch (ext) {
    case '.mp4':
      return 'video/mp4'
    case '.webm':
      return 'video/webm'
    case '.mkv':
      return 'video/x-matroska'
    case '.avi':
      return 'video/x-msvideo'
    case '.mov':
      return 'video/quicktime'
    default:
      return 'application/octet-stream'
  }
}

export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await dbConnect()
    const movie = await Movie.findOne({ _id: params.id, userId: session.user.id })
    if (!movie) {
      return NextResponse.json({ error: 'Movie not found' }, { status: 404 })
    }

    const filePath = movie.filePath
    if (!filePath) {
      return NextResponse.json({ error: 'File path not set for this movie' }, { status: 400 })
    }

    // Validate file exists; attempt resolution if missing
    let stats = await tryStat(filePath)
    let resolvedPath = filePath
    if (!stats) {
      const alt = await resolveAlternatePath(filePath)
      if (alt) {
        resolvedPath = alt
        stats = await tryStat(resolvedPath)
      }
    }
    if (!stats) {
      return NextResponse.json({ error: 'File not found on disk' }, { status: 404 })
    }

    const fileSize = stats.size
    const range = request.headers.get('range')
    const contentType = getMimeType(resolvedPath)

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-')
      let start = parseInt(parts[0], 10)
      let end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1

      if (isNaN(start) || isNaN(end) || start > end || start >= fileSize) {
        const headers = new Headers({
          'Content-Range': `bytes */${fileSize}`,
        })
        return new Response(null, { status: 416, headers })
      }

      const chunkSize = end - start + 1
      const stream = fs.createReadStream(resolvedPath, { start, end })
      const headers = new Headers({
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(chunkSize),
        'Content-Type': contentType,
      })
      return new Response(Readable.toWeb(stream), { status: 206, headers })
    }

    // No range header: stream entire file
    const stream = fs.createReadStream(resolvedPath)
    const headers = new Headers({
      'Content-Length': String(fileSize),
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
    })
    return new Response(Readable.toWeb(stream), { status: 200, headers })
  } catch (error) {
    console.error('Error streaming movie:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


