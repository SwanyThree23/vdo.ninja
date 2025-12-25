import { gql } from '@apollo/client'

// Auth Mutations
export const REGISTER = gql`
  mutation Register($email: String!, $password: String!, $name: String!) {
    register(email: $email, password: $password, name: $name) {
      token
      user {
        id
        email
        name
        tier
        credits
      }
    }
  }
`

export const LOGIN = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        email
        name
        tier
        credits
      }
    }
  }
`

export const GENERATE_API_KEY = gql`
  mutation GenerateApiKey {
    generateApiKey
  }
`

// Project Mutations
export const CREATE_PROJECT = gql`
  mutation CreateProject($name: String!, $description: String) {
    createProject(name: $name, description: $description) {
      id
      name
      description
      createdAt
    }
  }
`

export const UPDATE_PROJECT = gql`
  mutation UpdateProject($id: ID!, $name: String, $description: String) {
    updateProject(id: $id, name: $name, description: $description) {
      id
      name
      description
      updatedAt
    }
  }
`

export const DELETE_PROJECT = gql`
  mutation DeleteProject($id: ID!) {
    deleteProject(id: $id)
  }
`

// Feature Mutations
export const CREATE_FEATURE = gql`
  mutation CreateFeature($projectId: ID!, $description: String!, $priority: Priority) {
    createFeature(projectId: $projectId, description: $description, priority: $priority) {
      id
      description
      status
      priority
      createdAt
    }
  }
`

export const UPDATE_FEATURE = gql`
  mutation UpdateFeature($id: ID!, $description: String, $priority: Priority) {
    updateFeature(id: $id, description: $description, priority: $priority) {
      id
      description
      status
      priority
      updatedAt
    }
  }
`

export const DELETE_FEATURE = gql`
  mutation DeleteFeature($id: ID!) {
    deleteFeature(id: $id)
  }
`

// Build Mutations
export const TRIGGER_BUILD = gql`
  mutation TriggerBuild($featureId: ID!, $mode: BuildMode!) {
    triggerBuild(featureId: $featureId, mode: $mode) {
      success
      message
      build {
        id
        mode
        status
        createdAt
      }
    }
  }
`

export const CANCEL_BUILD = gql`
  mutation CancelBuild($id: ID!) {
    cancelBuild(id: $id)
  }
`

export const RETRY_BUILD = gql`
  mutation RetryBuild($id: ID!) {
    retryBuild(id: $id) {
      success
      message
      build {
        id
        mode
        status
        createdAt
      }
    }
  }
`

// User Mutations
export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($name: String, $email: String) {
    updateProfile(name: $name, email: $email) {
      id
      email
      name
      updatedAt
    }
  }
`

export const UPGRADE_TIER = gql`
  mutation UpgradeTier($tier: String!) {
    upgradeTier(tier: $tier) {
      id
      tier
      credits
    }
  }
`
