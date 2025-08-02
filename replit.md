# TravelGenie - AI-Powered Travel Itinerary Generator

## Overview

TravelGenie is a full-stack web application that uses artificial intelligence to generate personalized travel itineraries. Users input their travel preferences (starting location, budget, duration, interests, etc.) and receive detailed day-by-day travel plans. The application includes a payment system for premium features and PDF generation for itinerary downloads.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: React Hook Form for forms, TanStack Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **PDF Generation**: jsPDF for client-side PDF generation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with dedicated routes for itinerary generation and payments
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Request Logging**: Custom middleware for API request logging and performance monitoring

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL
- **Schema**: Three main entities - users, itineraries, and payments
- **Fallback Storage**: In-memory storage implementation for development/testing

### Authentication and Authorization
- **Current State**: Basic user schema defined but authentication not yet implemented
- **Planned**: Username/password based authentication with session management
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple

### API Architecture
- **Itinerary Generation**: POST `/api/generate-itinerary` - processes user inputs and generates AI-powered travel plans
- **Payment Processing**: Integration with Stripe for handling payment intents and webhooks
- **Data Retrieval**: GET endpoints for fetching generated itineraries
- **Validation**: Zod schemas for request/response validation and type safety

## External Dependencies

### AI Services
- **OpenAI API**: GPT-4o model for generating personalized travel itineraries based on user preferences
- **API Integration**: Direct OpenAI client integration for natural language processing

### Payment Processing
- **Stripe**: Complete payment processing solution including:
  - Payment intents for secure transactions
  - React Stripe.js for frontend payment forms
  - Webhook handling for payment status updates
  - Multiple pricing tiers (Basic, Standard, Premium)

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migration and schema management tools
- **Connection Management**: Environment-based database URL configuration

### Development Tools
- **Vite**: Frontend build tool with React plugin and development server
- **Replit Integration**: Custom plugins for development environment integration
- **TypeScript**: Full-stack type safety with shared schema definitions
- **ESBuild**: Production build optimization for server-side code

### UI and Styling
- **Radix UI**: Comprehensive set of accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **PostCSS**: CSS processing with autoprefixer support
- **Lucide React**: Icon library for consistent visual elements

### Utility Libraries
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form validation and state management
- **Date-fns**: Date manipulation and formatting utilities
- **Class Variance Authority**: Type-safe component variant management