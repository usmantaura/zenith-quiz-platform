'use client'

import { useState, useRef } from 'react'
import { useCollaboration } from '@/contexts/CollaborationContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

interface CommentsSystemProps {
  questionId?: string
  className?: string
}

export function CommentsSystem({ questionId, className = '' }: CommentsSystemProps) {
  const { comments, addComment, resolveComment, isConnected } = useCollaboration()
  const [isAddingComment, setIsAddingComment] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [showAllComments, setShowAllComments] = useState(false)

  // Filter comments for this question (or quiz-level if no questionId)
  const relevantComments = comments.filter(comment =>
    questionId ? comment.questionId === questionId : !comment.questionId
  )

  const unresolvedComments = relevantComments.filter(c => !c.resolved)
  const resolvedComments = relevantComments.filter(c => c.resolved)

  const handleAddComment = async () => {
    if (!newComment.trim()) return

    const success = await addComment(newComment.trim(), questionId)
    if (success) {
      setNewComment('')
      setIsAddingComment(false)
    }
  }

  const handleResolveComment = async (commentId: string) => {
    await resolveComment(commentId)
  }

  if (!isConnected) {
    return null
  }

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Comments indicator */}
      {unresolvedComments.length > 0 && (
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            💬 {unresolvedComments.length} comment{unresolvedComments.length !== 1 ? 's' : ''}
          </Badge>
          <Dialog open={showAllComments} onOpenChange={setShowAllComments}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-xs h-6 px-2">
                View
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  Comments {questionId ? 'for this question' : 'for this quiz'}
                </DialogTitle>
              </DialogHeader>
              <CommentsDialog
                comments={relevantComments}
                onResolve={handleResolveComment}
                onAddComment={addComment}
                questionId={questionId}
              />
            </DialogContent>
          </Dialog>
        </div>
      )}

      {/* Quick add comment */}
      {!isAddingComment ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsAddingComment(true)}
          className="text-xs h-6 px-2 text-gray-500 hover:text-gray-700"
        >
          + Add comment
        </Button>
      ) : (
        <Card className="p-3">
          <div className="space-y-2">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="text-sm min-h-16"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsAddingComment(false)
                  setNewComment('')
                }}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleAddComment}
                disabled={!newComment.trim()}
              >
                Comment
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}

interface CommentsDialogProps {
  comments: any[]
  onResolve: (commentId: string) => Promise<void>
  onAddComment: (content: string, questionId?: string) => Promise<boolean>
  questionId?: string
}

function CommentsDialog({ comments, onResolve, onAddComment, questionId }: CommentsDialogProps) {
  const [newComment, setNewComment] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const unresolvedComments = comments.filter(c => !c.resolved)
  const resolvedComments = comments.filter(c => c.resolved)

  const handleAddComment = async () => {
    if (!newComment.trim()) return

    setIsAdding(true)
    const success = await onAddComment(newComment.trim(), questionId)
    if (success) {
      setNewComment('')
    }
    setIsAdding(false)
  }

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {/* Add new comment */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="min-h-20"
          />
          <div className="flex justify-end">
            <Button
              onClick={handleAddComment}
              disabled={!newComment.trim() || isAdding}
              size="sm"
            >
              {isAdding ? 'Adding...' : 'Add Comment'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Unresolved comments */}
      {unresolvedComments.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Open Comments</h4>
          {unresolvedComments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              onResolve={onResolve}
            />
          ))}
        </div>
      )}

      {/* Resolved comments */}
      {resolvedComments.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-600">Resolved Comments</h4>
          {resolvedComments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              onResolve={onResolve}
              isResolved
            />
          ))}
        </div>
      )}

      {comments.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p className="text-sm">No comments yet</p>
          <p className="text-xs mt-1">
            Add the first comment to start a discussion
          </p>
        </div>
      )}
    </div>
  )
}

interface CommentCardProps {
  comment: any
  onResolve: (commentId: string) => Promise<void>
  isResolved?: boolean
}

function CommentCard({ comment, onResolve, isResolved = false }: CommentCardProps) {
  const [isResolving, setIsResolving] = useState(false)

  const handleResolve = async () => {
    setIsResolving(true)
    await onResolve(comment.id)
    setIsResolving(false)
  }

  return (
    <Card className={isResolved ? 'opacity-60' : ''}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <Avatar className="w-8 h-8">
            <AvatarFallback className="text-xs">
              {comment.userName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-medium">{comment.userName}</span>
                <span className="text-xs text-gray-500 ml-2">
                  {getTimeAgo(comment.createdAt)}
                </span>
              </div>

              {!isResolved && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResolve}
                  disabled={isResolving}
                  className="text-xs h-6 px-2"
                >
                  {isResolving ? 'Resolving...' : 'Resolve'}
                </Button>
              )}
            </div>

            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {comment.content}
            </p>

            {isResolved && (
              <Badge variant="secondary" className="text-xs">
                ✓ Resolved
              </Badge>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Floating comment indicator for positioning
export function CommentIndicator({
  commentCount,
  onClick,
  position
}: {
  commentCount: number
  onClick: () => void
  position: { x: number; y: number }
}) {
  if (commentCount === 0) return null

  return (
    <Button
      onClick={onClick}
      size="sm"
      variant="outline"
      className="absolute z-10 h-6 px-2 text-xs bg-yellow-100 border-yellow-300 hover:bg-yellow-200"
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      💬 {commentCount}
    </Button>
  )
}

function getTimeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime()
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}
