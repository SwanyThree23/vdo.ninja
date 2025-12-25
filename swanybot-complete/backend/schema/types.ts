/**
 * SwanyBot Complete - GraphQL Schema
 * Type definitions for the GraphQL API
 */

export const typeDefs = `#graphql
  scalar JSON

  enum BuildMode {
    YOLO
    EXTENDED
    MULTI_AGENT
  }

  enum ComponentType {
    COMPONENT
    PAGE
    API
    WORKFLOW
  }

  enum BuildStatus {
    PENDING
    IN_PROGRESS
    COMPLETED
    FAILED
  }

  type Build {
    id: ID!
    description: String!
    mode: BuildMode!
    code: JSON
    status: BuildStatus!
    createdAt: String!
  }

  type Workflow {
    id: ID!
    name: String!
    nodes: JSON!
    status: String!
  }

  type WisprflowWorkflow {
    id: ID!
    name: String!
    steps: JSON!
    status: String!
  }

  type WisprflowExecution {
    id: ID!
    workflowId: String!
    status: String!
    result: JSON
    createdAt: String!
  }

  type Notebook {
    id: ID!
    sources: JSON!
    status: String!
  }

  type Theme {
    name: String!
    colors: JSON!
    typography: JSON!
    spacing: JSON!
    borderRadius: JSON!
    shadows: JSON!
  }

  type ComponentResult {
    type: String!
    code: String!
    types: String
    usage: String
  }

  type DeployResult {
    success: Boolean!
    url: String
    error: String
  }

  input BuildInput {
    description: String!
    mode: BuildMode!
  }

  input WorkflowInput {
    name: String!
    description: String!
  }

  input WisprflowInput {
    name: String!
    steps: JSON!
  }

  input NotebookInput {
    sources: [String!]!
  }

  input ThemeInput {
    brand: String!
  }

  input ComponentInput {
    spec: String!
    type: ComponentType!
  }

  type Query {
    # Build queries
    builds: [Build!]!
    build(id: ID!): Build

    # Workflow queries
    workflows: [Workflow!]!
    workflow(id: ID!): Workflow

    # Wisprflow queries
    wisprflowWorkflows: [WisprflowWorkflow!]!
    wisprflowExecutions: [WisprflowExecution!]!

    # Notebook queries
    notebooks: [Notebook!]!
    notebook(id: ID!): Notebook
  }

  type Mutation {
    # Build mutations
    buildFeature(input: BuildInput!): Build!

    # Workflow mutations
    createWorkflow(input: WorkflowInput!): Workflow!

    # Wisprflow mutations
    createWisprflowWorkflow(input: WisprflowInput!): WisprflowWorkflow!
    executeWisprflow(workflowId: ID!, inputs: JSON): WisprflowExecution!

    # Notebook mutations
    createNotebook(input: NotebookInput!): Notebook!
    queryNotebook(query: String!): JSON

    # Theme mutations
    generateTheme(input: ThemeInput!): Theme!

    # Component mutations
    generateComponent(input: ComponentInput!): ComponentResult!

    # Deployment mutations
    deployFeature(buildId: ID!): DeployResult!
  }
`;
