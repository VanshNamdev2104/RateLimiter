import swaggerJSDoc from "swagger-jsdoc";

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Token Bucket Rate Limiter API Documentation",
      version: "1.0.0",
      description: "Interactive API documentation for managing users, generating API keys, checking analytics, and monitoring dashboard metrics.",
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT access token to access protected endpoints.",
        },
        ApiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "x-api-key",
          description: "Use this to query client-facing rate-limited APIs.",
        },
      },
    },
  },
  // Look for JSDoc annotations in route files
  apis: [
    "./src/modules/**/*.ts",
    "./src/app.ts"
  ],
};

export const swaggerdoc = swaggerJSDoc(options);