import { gql } from '@apollo/client'

// User Queries
export const GET_ME = gql`
  query GetMe {
    me {
      id
      email
      name
      tier
      credits
      apiKey
      createdAt
    }
  }
`

export const GET_USER_STATS = gql`
  query GetUserStats {
    userStats {
      totalProjects
      totalFeatures
      totalBuilds
      creditsUsed
      creditsRemaining
    }
  }
`

// Project Queries
export const GET_PROJECTS = gql`
  query GetProjects {
    projects {
      id
      name
      description
      featureCount
      createdAt
      updatedAt
    }
  }
`

export const GET_PROJECT = gql`
  query GetProject($id: ID!) {
    project(id: $id) {
      id
      name
      description
      features {
        id
        description
        status
        priority
        createdAt
        updatedAt
      }
      createdAt
      updatedAt
    }
  }
`

export const GET_PROJECT_STATS = gql`
  query GetProjectStats($projectId: ID!) {
    projectStats(projectId: $projectId) {
      totalFeatures
      completedFeatures
      pendingFeatures
      failedFeatures
      totalBuilds
      successfulBuilds
      averageBuildDuration
      totalTokensUsed
    }
  }
`

// Feature Queries
export const GET_FEATURES = gql`
  query GetFeatures($projectId: ID!) {
    features(projectId: $projectId) {
      id
      description
      status
      priority
      createdAt
      updatedAt
    }
  }
`

export const GET_FEATURE = gql`
  query GetFeature($id: ID!) {
    feature(id: $id) {
      id
      description
      status
      priority
      project {
        id
        name
      }
      builds {
        id
        mode
        status
        code
        error
        duration
        tokensUsed
        model
        createdAt
        completedAt
      }
      createdAt
      updatedAt
    }
  }
`

// Build Queries
export const GET_BUILDS = gql`
  query GetBuilds($featureId: ID!) {
    builds(featureId: $featureId) {
      id
      mode
      status
      code
      error
      duration
      tokensUsed
      model
      createdAt
      completedAt
    }
  }
`

export const GET_BUILD = gql`
  query GetBuild($id: ID!) {
    build(id: $id) {
      id
      mode
      status
      code
      error
      duration
      tokensUsed
      model
      artifacts
      logs {
        id
        level
        message
        createdAt
      }
      feature {
        id
        description
        project {
          id
          name
        }
      }
      createdAt
      completedAt
    }
  }
`

export const GET_BUILD_LOGS = gql`
  query GetBuildLogs($buildId: ID!) {
    buildLogs(buildId: $buildId) {
      id
      level
      message
      metadata
      createdAt
    }
  }
`
