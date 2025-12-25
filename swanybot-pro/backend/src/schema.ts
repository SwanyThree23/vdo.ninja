export const typeDefs = `#graphql
  scalar DateTime
  scalar JSON

  type User {
    id: ID!
    email: String!
    name: String!
    tier: String!
    credits: Int!
    apiKey: String
    projects: [Project!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Project {
    id: ID!
    name: String!
    description: String
    userId: String!
    user: User!
    features: [Feature!]!
    featureCount: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Feature {
    id: ID!
    projectId: String!
    project: Project!
    description: String!
    status: FeatureStatus!
    priority: Priority!
    builds: [Build!]!
    createdAt: DateTime!
    updatedAt: DateTime!
  }

  type Build {
    id: ID!
    featureId: String!
    feature: Feature!
    mode: BuildMode!
    status: BuildStatus!
    code: String
    error: String
    duration: Int
    tokensUsed: Int
    model: String!
    artifacts: JSON
    logs: [BuildLog!]!
    createdAt: DateTime!
    completedAt: DateTime
  }

  type BuildLog {
    id: ID!
    buildId: String!
    level: LogLevel!
    message: String!
    metadata: JSON
    createdAt: DateTime!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type BuildResult {
    build: Build!
    success: Boolean!
    message: String
  }

  enum FeatureStatus {
    pending
    processing
    completed
    failed
  }

  enum Priority {
    low
    medium
    high
  }

  enum BuildMode {
    frontend
    backend
    ai_engine
    database
    api
    test
    full_stack
  }

  enum BuildStatus {
    queued
    building
    completed
    failed
    cancelled
  }

  enum LogLevel {
    info
    warning
    error
  }

  type Query {
    # User queries
    me: User
    user(id: ID!): User

    # Project queries
    projects: [Project!]!
    project(id: ID!): Project

    # Feature queries
    features(projectId: ID!): [Feature!]!
    feature(id: ID!): Feature

    # Build queries
    builds(featureId: ID!): [Build!]!
    build(id: ID!): Build
    buildLogs(buildId: ID!): [BuildLog!]!

    # Analytics
    projectStats(projectId: ID!): ProjectStats!
    userStats: UserStats!
  }

  type ProjectStats {
    totalFeatures: Int!
    completedFeatures: Int!
    pendingFeatures: Int!
    failedFeatures: Int!
    totalBuilds: Int!
    successfulBuilds: Int!
    averageBuildDuration: Float
    totalTokensUsed: Int!
  }

  type UserStats {
    totalProjects: Int!
    totalFeatures: Int!
    totalBuilds: Int!
    creditsUsed: Int!
    creditsRemaining: Int!
  }

  type Mutation {
    # Auth mutations
    register(email: String!, password: String!, name: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    generateApiKey: String!
    refreshToken: AuthPayload!

    # Project mutations
    createProject(name: String!, description: String): Project!
    updateProject(id: ID!, name: String, description: String): Project!
    deleteProject(id: ID!): Boolean!

    # Feature mutations
    createFeature(projectId: ID!, description: String!, priority: Priority): Feature!
    updateFeature(id: ID!, description: String, priority: Priority): Feature!
    deleteFeature(id: ID!): Boolean!

    # Build mutations
    triggerBuild(featureId: ID!, mode: BuildMode!): BuildResult!
    cancelBuild(id: ID!): Boolean!
    retryBuild(id: ID!): BuildResult!

    # User mutations
    updateProfile(name: String, email: String): User!
    upgradeTier(tier: String!): User!
  }

  type Subscription {
    # Build subscriptions
    buildStatusChanged(featureId: ID!): Build!
    buildLogAdded(buildId: ID!): BuildLog!

    # Feature subscriptions
    featureStatusChanged(projectId: ID!): Feature!
  }
`;
