# LinkScouter Pro

## Overview

LinkScouter Pro is a mobile-first web application designed for freelancers and scouters to efficiently manage multiple URLs, track progress, and store data persistently. The application enables users to upload, organize, and interact with large collections of links while providing intelligent metadata extraction and comprehensive analytics. Built with a modern React frontend and Express.js backend, it features a responsive design optimized for mobile devices with glass-morphism UI elements and comprehensive link management capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and caching, combined with local storage hooks for persistent client-side data
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom CSS variables for theming, featuring glass-morphism effects and mobile-first responsive design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture  
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful endpoints for metadata extraction and link processing
- **Data Processing**: Custom link extraction and metadata fetching logic with web scraping capabilities
- **Error Handling**: Centralized error middleware with structured error responses

### Data Storage Solutions
- **Primary Storage**: Browser localStorage for persistent client-side data storage
- **Database Configuration**: Drizzle ORM with PostgreSQL support configured but not actively used (links stored client-side)
- **Data Models**: Zod schemas for runtime type validation and data structure definition
- **Session Management**: Prepared for PostgreSQL session storage with connect-pg-simple

### Authentication and Authorization
- **Current State**: No authentication system implemented
- **Session Preparation**: Infrastructure prepared for session-based authentication with PostgreSQL backend
- **Future-Ready**: Cookie-based session management configured for future implementation

### External Dependencies
- **Database**: Neon Database (PostgreSQL-compatible) configured via DATABASE_URL environment variable
- **Font Services**: Google Fonts integration (Poppins and Inter font families)
- **Asset Hosting**: External logo and branding assets hosted at attechservices.live
- **Development Tools**: Replit-specific plugins for development environment integration
- **UI Framework**: Radix UI primitives for accessible component foundations
- **State Management**: TanStack Query for efficient data fetching and caching strategies
- **Form Handling**: React Hook Form with Hookform Resolvers for form validation and management