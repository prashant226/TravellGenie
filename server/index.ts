import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Process error handlers to catch unhandled errors during deployment startup
process.on('uncaughtException', (error) => {
  log(`Uncaught Exception: ${error.message}`);
  log(error.stack || 'No stack trace available');
  // In production, try to gracefully shut down instead of immediate exit
  if (process.env.NODE_ENV === 'production') {
    setTimeout(() => process.exit(1), 1000);
  } else {
    process.exit(1);
  }
});

process.on('unhandledRejection', (reason, promise) => {
  log(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
  // In production, don't exit immediately to allow for graceful recovery
  if (process.env.NODE_ENV === 'production') {
    log('Attempting to continue despite unhandled rejection...');
  } else {
    process.exit(1);
  }
});

// Add SIGTERM handler for graceful shutdown
process.on('SIGTERM', () => {
  log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

// Startup function with comprehensive error handling
async function startServer() {
  try {
    log('Starting server initialization...');
    log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    log(`Platform: ${process.platform}`);
    
    const server = await registerRoutes(app);
    log('Routes registered successfully');

    // Error handling middleware - removed throw statement to prevent crashes
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      res.status(status).json({ message });
      log(`Error handled: ${message} (Status: ${status})`);
      // Don't throw or re-throw the error - just log and respond
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (app.get("env") === "development") {
      log('Setting up Vite for development...');
      await setupVite(app, server);
      log('Vite setup completed');
    } else {
      log('Setting up static file serving for production...');
      serveStatic(app);
      log('Static file serving setup completed');
    }

    // ALWAYS serve the app on the port specified in the environment variable PORT
    // Other ports are firewalled. Default to 5000 if not specified.
    // this serves both the API and the client.
    // It is the only port that is not firewalled.
    const port = parseInt(process.env.PORT || '5000', 10);
    
    // Add a simple health check endpoint
    app.get('/health', (_req, res) => {
      res.status(200).json({ 
        status: 'healthy', 
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
      });
    });
    
    server.listen({
      port,
      host: "0.0.0.0",
      reusePort: true,
    }, () => {
      log(`serving on port ${port}`);
      log('Server initialization completed successfully');
      log(`Health check available at: /health`);
    });

    // Add error handler for server listen errors
    server.on('error', (error: any) => {
      log(`Server error: ${error.message}`);
      if (error.code === 'EADDRINUSE') {
        log(`Port ${port} is already in use`);
      } else if (error.code === 'EACCES') {
        log(`Permission denied for port ${port}`);
      } else {
        log(`Server error code: ${error.code || 'UNKNOWN'}`);
      }
      
      // In production, try graceful shutdown
      if (process.env.NODE_ENV === 'production') {
        log('Attempting graceful shutdown due to server error...');
        setTimeout(() => process.exit(1), 2000);
      } else {
        process.exit(1);
      }
    });

    return server;
  } catch (error: any) {
    log(`Failed to start server: ${error.message}`);
    log(error.stack || 'No stack trace available');
    // In production, attempt graceful shutdown
    if (process.env.NODE_ENV === 'production') {
      setTimeout(() => process.exit(1), 1000);
    } else {
      process.exit(1);
    }
    throw error; // Re-throw to be caught by the wrapper
  }
}

// Start the server with additional error handling wrapper
(async () => {
  try {
    await startServer();
  } catch (error: any) {
    log(`Critical startup failure: ${error.message}`);
    // Final fallback - exit after logging
    setTimeout(() => process.exit(1), 2000);
  }
})().catch((error) => {
  log(`Unhandled startup error: ${error.message}`);
  process.exit(1);
});
