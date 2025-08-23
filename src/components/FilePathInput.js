'use client'

import { useState } from 'react'
import { Folder, AlertCircle } from 'lucide-react'

export default function FilePathInput({ 
  value, 
  onChange, 
  required = false, 
  placeholder = "Enter full file path or browse to select file" 
}) {
  const [showTip, setShowTip] = useState(false)

  const handleFileSelect = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.mp4,.avi,.mkv,.mov,.wmv,.flv,.webm,.m4v,.mp3,.wav,.flac'
    
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) {
        // Try to get full path - this works in Electron apps or some desktop browsers
        let fullPath = file.path || file.webkitRelativePath || file.name
        
        // If we only get the filename, prompt user to enter full path
        if (fullPath === file.name) {
          const userPath = prompt(
            `Browser security prevents accessing the full file path.\n\nPlease enter the complete file path for:\n${file.name}\n\nExample: C:\\Movies,Series\\${file.name}`,
            `C:\\Movies,Series\\${file.name}`
          )
          if (userPath) {
            fullPath = userPath
          }
        }
        
        if (onChange) {
          onChange(fullPath, file.size)
        }
      }
    }
    
    input.click()
  }

  return (
    <div className="space-y-2">
      <div className="flex">
        <input
          type="text"
          required={required}
          value={value}
          onChange={(e) => onChange && onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2 border border-gray-600 rounded-l-md bg-gray-700 text-white focus:ring-yellow-500 focus:border-yellow-500"
        />
        <button
          type="button"
          onClick={handleFileSelect}
          className="px-4 py-2 bg-gray-600 border border-l-0 border-gray-600 rounded-r-md text-gray-200 hover:bg-gray-500 focus:ring-yellow-500 focus:border-yellow-500 flex items-center"
        >
          <Folder className="h-4 w-4 mr-1" />
          Browse
        </button>
      </div>
      
      <div className="flex items-start space-x-2">
        <button
          type="button"
          onClick={() => setShowTip(!showTip)}
          className="text-yellow-400 hover:text-yellow-300 mt-0.5"
        >
          <AlertCircle className="h-4 w-4" />
        </button>
        <div className="text-xs text-gray-400">
          {showTip ? (
            <div className="space-y-1">
              <div>• Use the Browse button to select a file</div>
              <div>• Enter the complete file path manually (recommended)</div>
              <div>• Examples:</div>
              <div className="ml-2 text-gray-500">
                <div>Windows: C:\Movies\filename.mkv</div>
                <div>Mac: /Users/username/Movies/filename.mkv</div>
                <div>Linux: /home/username/Movies/filename.mkv</div>
              </div>
            </div>
          ) : (
            "Click the info icon for file path help"
          )}
        </div>
      </div>
    </div>
  )
}