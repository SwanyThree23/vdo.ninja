import { PubSub } from 'graphql-subscriptions';
import { userResolvers } from './user.js';
import { projectResolvers } from './project.js';
import { featureResolvers } from './feature.js';
import { buildResolvers } from './build.js';
import { GraphQLScalarType, Kind } from 'graphql';

export const pubsub = new PubSub();

// Custom scalar for DateTime
const dateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  description: 'DateTime custom scalar type',
  serialize(value: unknown) {
    if (value instanceof Date) {
      return value.toISOString();
    }
    return null;
  },
  parseValue(value: unknown) {
    if (typeof value === 'string' || typeof value === 'number') {
      return new Date(value);
    }
    return null;
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    return null;
  },
});

// Custom scalar for JSON
const jsonScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'JSON custom scalar type',
  serialize(value: unknown) {
    return value;
  },
  parseValue(value: unknown) {
    return value;
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      try {
        return JSON.parse(ast.value);
      } catch {
        return null;
      }
    }
    return null;
  },
});

export const resolvers = {
  DateTime: dateTimeScalar,
  JSON: jsonScalar,
  Query: {
    ...userResolvers.Query,
    ...projectResolvers.Query,
    ...featureResolvers.Query,
    ...buildResolvers.Query,
  },
  Mutation: {
    ...userResolvers.Mutation,
    ...projectResolvers.Mutation,
    ...featureResolvers.Mutation,
    ...buildResolvers.Mutation,
  },
  Subscription: {
    ...buildResolvers.Subscription,
    ...featureResolvers.Subscription,
  },
  User: userResolvers.User,
  Project: projectResolvers.Project,
  Feature: featureResolvers.Feature,
  Build: buildResolvers.Build,
};
