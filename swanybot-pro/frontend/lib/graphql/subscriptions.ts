import { gql } from '@apollo/client'

export const BUILD_STATUS_CHANGED = gql`
  subscription BuildStatusChanged($featureId: ID!) {
    buildStatusChanged(featureId: $featureId) {
      id
      mode
      status
      code
      error
      duration
      tokensUsed
      createdAt
      completedAt
    }
  }
`

export const BUILD_LOG_ADDED = gql`
  subscription BuildLogAdded($buildId: ID!) {
    buildLogAdded(buildId: $buildId) {
      id
      level
      message
      metadata
      createdAt
    }
  }
`

export const FEATURE_STATUS_CHANGED = gql`
  subscription FeatureStatusChanged($projectId: ID!) {
    featureStatusChanged(projectId: $projectId) {
      id
      description
      status
      priority
      updatedAt
    }
  }
`
