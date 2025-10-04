'use client'

import { useState } from 'react'
import { useCollaboration } from '@/contexts/CollaborationContext'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function CollaboratorList() {
  const { collaborators, isConnected, isCollaborationEnabled } = useCollaboration()
  const [showDetails, setShowDetails] = useState(false)

  if (!isCollaborationEnabled) {
    return null
  }

  return (
    <>
      {/* Compact indicator */}
      <div className="flex items-center gap-2">
        {/* Connection status */}
        <div className="flex items-center gap-1">
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? 'bg-green-500' : 'bg-gray-400'
            }`}
          />
          <span className="text-xs text-gray-600">
            {isConnected ? 'Live' : 'Offline'}
          </span>
        </div>

        {/* Collaborator avatars */}
        {collaborators.length > 0 && (
          <div className="flex -space-x-2">
            {collaborators.slice(0, 3).map((collaborator) => (
              <Avatar
                key={collaborator.userId}
                className="w-6 h-6 border-2 border-white"
                title={collaborator.userName}
              >
                <AvatarFallback
                  className="text-xs text-white"
                  style={{ backgroundColor: getCollaboratorColor(collaborator.userId) }}
                >
                  {collaborator.userName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ))}
            {collaborators.length > 3 && (
              <div className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-xs">
                +{collaborators.length - 3}
              </div>
            )}
          </div>
        )}

        {/* Show details button */}
        <Dialog open={showDetails} onOpenChange={setShowDetails}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs px-2 h-6"
            >
              {collaborators.length > 0 ? `${collaborators.length} online` : 'Solo'}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Quiz Collaboration</DialogTitle>
            </DialogHeader>
            <CollaboratorDetails />
          </DialogContent>
        </Dialog>
      </div>
    </>
  )
}

function CollaboratorDetails() {
  const { collaborators, isConnected, changes } = useCollaboration()

  return (
    <div className="space-y-4">
      {/* Connection status */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            {isConnected ? 'Connected to real-time collaboration' : 'Disconnected'}
          </CardTitle>
        </CardHeader>
        {isConnected && (
          <CardContent className="pt-0">
            <p className="text-xs text-gray-600">
              Changes sync automatically • Comments and edits appear live
            </p>
          </CardContent>
        )}
      </Card>

      {/* Online collaborators */}
      {collaborators.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">
              Online Now ({collaborators.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {collaborators.map((collaborator) => (
              <div key={collaborator.userId} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback
                      className="text-xs text-white"
                      style={{ backgroundColor: getCollaboratorColor(collaborator.userId) }}
                    >
                      {collaborator.userName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{collaborator.userName}</p>
                    <p className="text-xs text-gray-500">{collaborator.userEmail}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {collaborator.activeElement && (
                    <Badge variant="secondary" className="text-xs">
                      Editing {collaborator.activeElement.type}
                    </Badge>
                  )}
                  <div className="text-xs text-gray-400">
                    {getLastSeenText(collaborator.lastSeen)}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recent changes */}
      {changes.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Recent Changes</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-2 max-h-32 overflow-y-auto">
            {changes.slice(-5).reverse().map((change) => (
              <div key={change.id} className="text-xs p-2 bg-gray-50 rounded">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{change.userName}</span>
                  <span className="text-gray-500">
                    {getTimeAgo(change.timestamp)}
                  </span>
                </div>
                <div className="text-gray-600 mt-1">
                  {getChangeDescription(change)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {collaborators.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p className="text-sm">No one else is currently editing this quiz</p>
          <p className="text-xs mt-1">
            Share the quiz URL with collaborators to work together
          </p>
        </div>
      )}
    </div>
  )
}

// Helper functions
function getCollaboratorColor(userId: string): string {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
  ]

  const hash = userId.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0)
    return a & a
  }, 0)

  return colors[Math.abs(hash) % colors.length]
}

function getLastSeenText(lastSeen: string): string {
  const diff = Date.now() - new Date(lastSeen).getTime()
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  return `${Math.floor(diff / 3600000)}h ago`
}

function getTimeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime()
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  return `${Math.floor(diff / 3600000)}h ago`
}

function getChangeDescription(change: any): string {
  const { changeType, targetType, targetId } = change

  switch (changeType) {
    case 'create':
      return `Created ${targetType} ${targetId}`
    case 'update':
      return `Updated ${targetType} ${targetId}`
    case 'delete':
      return `Deleted ${targetType} ${targetId}`
    default:
      return `Modified ${targetType}`
  }
}
