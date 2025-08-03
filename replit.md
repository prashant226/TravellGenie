# TravelGenie - AI-Powered Travel Itinerary Generator

## Overview

TravelGenie is a full-stack web application that uses artificial intelligence to generate personalized travel itineraries. Users input their travel preferences (starting location, budget, duration, interests, etc.) and receive detailed day-by-day travel plans. The application includes a payment system for premium features and PDF generation for itinerary downloads.

## User Preferences

Preferred communication style: Simple, everyday language.

**Recent User Feedback (Aug 2, 2025):**
- Location input should be current/starting location, not destination
- Itinerary output should suggest real destinations with real place names, restaurants, temples
- Include actual distances, travel times, and map locations
- Format like detailed day plans with emoji timing (🕓 4:30 AM format)
- Show real-time travel example like Nandi Hills trip from Malleswaram, Bangalore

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
- **Error Handling**: Production-ready error management with:
  - Centralized Express error middleware with proper HTTP status codes
  - Process-level error handlers for uncaught exceptions and unhandled rejections
  - Comprehensive startup error handling with graceful shutdown procedures
  - Server error handlers for port conflicts and initialization failures
- **Request Logging**: Custom middleware for API request logging and performance monitoring
- **Deployment Stability**: Enhanced error handling for production deployment reliability

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL
- **Schema**: Three main entities - users, itineraries (updated: currentLocation field), and payments
- **Fallback Storage**: In-memory storage implementation for development/testing

**Recent Changes (Aug 3, 2025):**
- ✅ **CRITICAL**: Fixed deployment initialization failures with comprehensive error handling
- ✅ Removed destructive `throw err` statement in Express error middleware to prevent server crashes
- ✅ Added process-level error handlers for `uncaughtException` and `unhandledRejection` events
- ✅ Implemented try-catch blocks around async server startup with detailed logging
- ✅ Added server error handlers for listen errors with graceful exit strategies
- ✅ Enhanced startup logging for better deployment debugging and monitoring
- ✅ Enhanced UI with stunning visual improvements and modern design
- ✅ Redesigned hero section with beautiful gradients, animations, and compelling stats
- ✅ Added attractive feature cards with colorful gradients, icons, and smooth hover effects
- ✅ Upgraded planning form with professional styling, colorful input fields, and glass-card effects
- ✅ Implemented robust image system for recommendation cards with multiple high-quality fallbacks
- ✅ Enhanced image selection with contextual images for different activity types (food, temples, nature, travel)
- ✅ Added comprehensive error handling for images with multiple fallback mechanisms
- ✅ Improved visual hierarchy with modern typography and enhanced color schemes
- ✅ Integrated Unsplash API for real-time, contextual images based on activity names and locations
- ✅ Created intelligent image search system with location-specific keywords (Bangalore, Indian cuisine, temples)
- ✅ Added image caching and rate limiting for optimal API usage
- ✅ Enhanced itinerary generation to include photographer credits for real-time images
- ✅ Fixed card formatting with uniform orientation and proper time display (🕐 7:00 AM format)
- ✅ Implemented consistent currency formatting (₹400 - ₹500 for ranges)
- ✅ Completely redesigned PDF generator with clean, professional layout and proper spacing
- ✅ Fixed PDF text overlapping issues and improved content alignment
- ✅ Enhanced payment UI with stunning modern design, gradient effects, and improved user experience
- ✅ Added animated pricing cards with hover effects, gradient backgrounds, and visual depth  
- ✅ Redesigned payment form with colorful focus states, security badges, and professional styling
- ✅ Completely rewrote PDF generator with clean, proper text alignment and no overlapping issues
- ✅ Fixed all text wrapping problems and implemented dynamic height calculation for activity cards
- ✅ Added proper spacing, margins, and clean formatting throughout the PDF layout
- ✅ Restored original clean white background design after removing experimental enhancements
- ✅ Fixed duplicate "Day X" text in PDF headers with robust title cleaning regex patterns
- ✅ Cleaned activity names by removing example text and parenthetical content
- ✅ Implemented comprehensive day title parsing to handle various AI-generated formats

**Previous Changes (Aug 2, 2025):**
- ✅ Fixed duration mapping issue - now properly handles 7-day trips with correct number of days
- ✅ Enhanced PDF generation with professional formatting, colors, and visual structure
- ✅ Improved PDF layout to match website display with proper spacing and visual hierarchy
- ✅ Fixed Gemini AI service to parse duration correctly from user selection
- ✅ Migrated from OpenAI to Gemini API (gemini-2.5-flash) for real-time authentic itinerary generation
- ✅ Implemented comprehensive Gemini AI service for generating real locations
- ✅ Created dual-themed itinerary options (Heritage & Culture vs Nature & Food)
- ✅ Updated schema: `startLocation` → `currentLocation` to reflect user's starting point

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
- **Gemini API**: Google's gemini-2.5-flash model for real-time generation of authentic travel itineraries
- **Real-time Generation**: Comprehensive AI service that creates detailed itineraries with actual places, restaurants, temples, and attractions
- **Multiple Options**: AI generates 2 different itinerary themes (Heritage & Culture vs Nature & Food)
- **Authentic Data**: AI provides real place names, accurate distances, actual costs, and genuine travel times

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