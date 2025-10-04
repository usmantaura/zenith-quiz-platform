'use client'

import { useCollaboration } from '@/contexts/CollaborationContext'

export function CollaboratorCursors() {
  const { collaborators, isConnected } = useCollaboration()

  if (!isConnected || collaborators.length === 0) {
    return null
  }

  return (
    <>
      {collaborators.map((collaborator) => {
        if (!collaborator.cursor) return null

        return (
          <div
            key={collaborator.userId}
            className="fixed pointer-events-none z-50 transition-all duration-100"
            style={{
              left: collaborator.cursor.x - 2,
              top: collaborator.cursor.y - 2,
            }}
          >
            {/* Cursor pointer */}
            <div className="relative">
              <svg width="20" height="20" viewBox="0 0 20 20" className="drop-shadow-lg">
                <path
                  d="M0 0L0 16L5.5 11L8.5 16L12 14L9 9L16 9L0 0Z"
                  fill={getCollaboratorColor(collaborator.userId)}
                  stroke="white"
                  strokeWidth="1"
                />
              </svg>

              {/* User name label */}
              <div
                className="absolute left-4 top-1 px-2 py-1 text-xs text-white rounded shadow-lg whitespace-nowrap"
                style={{
                  backgroundColor: getCollaboratorColor(collaborator.userId),
                }}
              >
                {collaborator.userName}
              </div>
            </div>
          </div>
        )
      })}
    </>
  )
}

// Generate consistent colors for collaborators
function getCollaboratorColor(userId: string): string {
  const colors = [
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Blue
    '#96CEB4', // Green
    '#FFEAA7', // Yellow
    '#DDA0DD', // Plum
    '#98D8C8', // Mint
    '#F7DC6F', // Gold
    '#BB8FCE', // Lavender
    '#85C1E9', // Sky Blue
  ]

  // Use userId to consistently assign colors
  const hash = userId.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)

  return colors[Math.abs(hash) % colors.length]
}
