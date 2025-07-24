# Enterprise Budget Management System

## Overview

This is a full-stack enterprise budget management application built with modern web technologies. The system provides comprehensive project budget tracking, resource allocation, and user management capabilities for retail organizations. It features a React frontend with a Node.js/Express backend, PostgreSQL database integration via Drizzle ORM, and Replit-based authentication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens for enterprise theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API endpoints
- **Authentication**: Replit Auth with OpenID Connect integration
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful endpoints with consistent error handling and logging

### Database Architecture
- **Database**: PostgreSQL with Neon serverless integration
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema evolution
- **Connection Pooling**: Neon serverless connection pooling for scalability

## Key Components

### Authentication System
- **Provider**: Replit Auth with OIDC
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **Authorization**: Role-based access control (admin, manager, viewer)
- **Security**: HTTP-only cookies, CSRF protection, secure session handling

### Project Management
- **Project CRUD**: Full lifecycle management of retail projects
- **Budget Tracking**: Real-time budget vs. actual spending monitoring
- **Progress Tracking**: Percentage-based project completion tracking
- **Status Management**: Multi-state project workflow (planning, active, at-risk, completed)

### Resource Allocation
- **Team Assignment**: User allocation to projects with role definitions
- **Capacity Management**: Resource utilization tracking and optimization
- **Timeline Management**: Project scheduling and resource conflict resolution

### Budget Management
- **Category-based Budgeting**: Hierarchical budget organization
- **Approval Workflows**: Multi-level budget approval processes
- **Spending Analytics**: Real-time budget utilization reporting
- **Variance Analysis**: Budget vs. actual spending comparisons

### User Management
- **Role Administration**: Admin-controlled user role assignments
- **Profile Management**: User profile and settings management
- **Activity Tracking**: Audit trail for user actions and system changes

## Data Flow

### Authentication Flow
1. User initiates login via Replit Auth
2. OIDC flow validates credentials and returns user claims
3. Session created and stored in PostgreSQL
4. Frontend receives authenticated user context
5. Subsequent requests include session cookies for authorization

### Project Management Flow
1. User creates/updates project via form validation
2. Frontend sends REST API request with validated data
3. Backend validates permissions and business rules
4. Drizzle ORM executes database operations
5. Response sent back with updated project data
6. Frontend updates UI via React Query cache invalidation

### Real-time Data Updates
1. TanStack Query manages server state caching
2. Optimistic updates for immediate UI feedback
3. Background refetching for data synchronization
4. Error handling with automatic retry mechanisms

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL serverless connection
- **drizzle-orm**: Type-safe database operations
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI component primitives
- **openid-client**: OIDC authentication implementation
- **express-session**: Session management middleware

### Development Dependencies
- **drizzle-kit**: Database schema management and migrations
- **tsx**: TypeScript execution for development
- **esbuild**: Production build optimization
- **@types/***: TypeScript type definitions

### Security Dependencies
- **connect-pg-simple**: PostgreSQL session store
- **memoizee**: Function memoization for performance
- **ws**: WebSocket support for Neon connections

## Deployment Strategy

### Development Environment
- **Runtime**: Node.js with tsx for TypeScript execution
- **Database**: Neon PostgreSQL with development configuration
- **Frontend**: Vite dev server with HMR and error overlay
- **Authentication**: Replit Auth in development mode

### Production Build
- **Frontend**: Vite production build with asset optimization
- **Backend**: esbuild bundle for optimized Node.js execution
- **Database**: Production PostgreSQL with connection pooling
- **Static Assets**: Served via Express static middleware

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string (required)
- **SESSION_SECRET**: Secure session encryption key (required)
- **REPL_ID**: Replit environment identifier (required)
- **ISSUER_URL**: OIDC issuer endpoint (defaults to Replit)
- **REPLIT_DOMAINS**: Allowed domains for CORS (required)

The application is designed for enterprise-scale deployment with proper session management, database connection pooling, and security best practices. The modular architecture allows for easy scaling and maintenance while providing a robust foundation for retail budget management operations.