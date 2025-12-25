'use client'

import { useState } from 'react'
import { useMutation } from '@apollo/client'
import toast from 'react-hot-toast'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { CREATE_FEATURE } from '@/lib/graphql/mutations'
import { GET_PROJECT } from '@/lib/graphql/queries'
import clsx from 'clsx'

interface CreateFeatureModalProps {
  isOpen: boolean
  onClose: () => void
  projectId: string
}

const priorities = [
  { value: 'low', label: 'Low', description: 'Nice to have' },
  { value: 'medium', label: 'Medium', description: 'Should have' },
  { value: 'high', label: 'High', description: 'Must have' },
]

export function CreateFeatureModal({ isOpen, onClose, projectId }: CreateFeatureModalProps) {
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')

  const [createFeature, { loading }] = useMutation(CREATE_FEATURE, {
    refetchQueries: [{ query: GET_PROJECT, variables: { id: projectId } }],
    onCompleted: () => {
      toast.success('Feature created! Ready for AI build.')
      setDescription('')
      setPriority('medium')
      onClose()
    },
    onError: (error) => {
      toast.error(error.message)
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!description.trim()) {
      toast.error('Please describe the feature you want to build')
      return
    }
    createFeature({
      variables: {
        projectId,
        description: description.trim(),
        priority: priority.toUpperCase(),
      },
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Feature"
      description="Describe what you want to build and AI will generate the code"
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Feature Description
          </label>
          <textarea
            className="block w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            rows={4}
            placeholder="Describe the feature you want to build in natural language...

Example: Create a user authentication system with email/password login, JWT tokens, password reset functionality, and remember me option"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <p className="mt-2 text-sm text-gray-500">
            Be specific about requirements, technologies, and expected behavior.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Priority
          </label>
          <div className="grid grid-cols-3 gap-3">
            {priorities.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPriority(p.value)}
                className={clsx(
                  'p-3 rounded-lg border text-left transition-colors',
                  priority === p.value
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-gray-200 hover:border-gray-300'
                )}
              >
                <span className="block font-medium">{p.label}</span>
                <span className="block text-sm text-gray-500">{p.description}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create Feature
          </Button>
        </div>
      </form>
    </Modal>
  )
}
