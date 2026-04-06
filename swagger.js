const swaggerJSDoc = require('swagger-jsdoc');

const port = process.env.PORT || 5000;

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Finance Data Processing API',
      version: '1.0.0',
      description: 'API documentation for authentication, user management, finance records, and dashboard endpoints.',
    },
    servers: [
      {
        url: `http://localhost:${port}`,
        description: 'Local development server',
      },
    ],
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Users', description: 'Admin-only user management' },
      { name: 'Records', description: 'Finance record operations' },
      { name: 'Dashboard', description: 'Dashboard and analytics endpoints' },
      { name: 'System', description: 'Service health and metadata' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        AuthRegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: 'Jane Doe' },
            email: { type: 'string', format: 'email', example: 'jane@example.com' },
            password: { type: 'string', minLength: 6, example: 'secret123' },
          },
        },
        AuthLoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'jane@example.com' },
            password: { type: 'string', example: 'secret123' },
          },
        },
        UserCreateRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string', example: 'Alex Smith' },
            email: { type: 'string', format: 'email', example: 'alex@example.com' },
            password: { type: 'string', minLength: 6, example: 'secret123' },
            role: { type: 'string', enum: ['viewer', 'analyst', 'admin'], example: 'viewer' },
            status: { type: 'string', enum: ['active', 'inactive'], example: 'active' },
          },
        },
        UserUpdateRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Alex Smith' },
            email: { type: 'string', format: 'email', example: 'alex@example.com' },
            role: { type: 'string', enum: ['viewer', 'analyst', 'admin'], example: 'analyst' },
            status: { type: 'string', enum: ['active', 'inactive'], example: 'active' },
          },
        },
        RecordRequest: {
          type: 'object',
          required: ['amount', 'type', 'category'],
          properties: {
            amount: { type: 'number', format: 'float', example: 1200.5 },
            type: { type: 'string', enum: ['income', 'expense'], example: 'expense' },
            category: { type: 'string', example: 'Rent' },
            date: { type: 'string', format: 'date-time', example: '2026-04-06T10:30:00.000Z' },
            description: { type: 'string', maxLength: 500, example: 'April apartment rent' },
          },
        },
        GenericSuccess: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Request completed successfully' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Unauthorized' },
          },
        },
      },
    },
    paths: {
      '/': {
        get: {
          tags: ['System'],
          summary: 'API root metadata',
          responses: {
            200: {
              description: 'Returns API metadata and route groups.',
            },
          },
        },
      },
      '/health': {
        get: {
          tags: ['System'],
          summary: 'Health check',
          responses: {
            200: {
              description: 'Service is healthy.',
            },
          },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthRegisterRequest' },
              },
            },
          },
          responses: {
            201: { description: 'User registered successfully.' },
            400: { description: 'Validation failed.' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Authenticate a user and return a token',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AuthLoginRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Login successful.' },
            401: { description: 'Invalid credentials.' },
          },
        },
      },
      '/api/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Get current authenticated user',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Current user details returned.' },
            401: { description: 'Unauthorized.' },
          },
        },
      },
      '/api/users': {
        get: {
          tags: ['Users'],
          summary: 'List users',
          description: 'Requires admin role.',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Users returned.' },
            401: { description: 'Unauthorized.' },
            403: { description: 'Forbidden.' },
          },
        },
        post: {
          tags: ['Users'],
          summary: 'Create a user',
          description: 'Requires admin role.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserCreateRequest' },
              },
            },
          },
          responses: {
            201: { description: 'User created.' },
            400: { description: 'Validation failed.' },
            403: { description: 'Forbidden.' },
          },
        },
      },
      '/api/users/{id}': {
        get: {
          tags: ['Users'],
          summary: 'Get a user by ID',
          description: 'Requires admin role.',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: { description: 'User returned.' },
            404: { description: 'User not found.' },
          },
        },
        put: {
          tags: ['Users'],
          summary: 'Update a user',
          description: 'Requires admin role.',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/UserUpdateRequest' },
              },
            },
          },
          responses: {
            200: { description: 'User updated.' },
            400: { description: 'Validation failed.' },
            404: { description: 'User not found.' },
          },
        },
        delete: {
          tags: ['Users'],
          summary: 'Delete a user',
          description: 'Requires admin role.',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: { description: 'User deleted.' },
            404: { description: 'User not found.' },
          },
        },
      },
      '/api/records': {
        get: {
          tags: ['Records'],
          summary: 'List finance records',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Records returned.' },
            401: { description: 'Unauthorized.' },
          },
        },
        post: {
          tags: ['Records'],
          summary: 'Create a finance record',
          description: 'Requires admin role.',
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RecordRequest' },
              },
            },
          },
          responses: {
            201: { description: 'Record created.' },
            400: { description: 'Validation failed.' },
            403: { description: 'Forbidden.' },
          },
        },
      },
      '/api/records/{id}': {
        get: {
          tags: ['Records'],
          summary: 'Get a record by ID',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: { description: 'Record returned.' },
            404: { description: 'Record not found.' },
          },
        },
        put: {
          tags: ['Records'],
          summary: 'Update a finance record',
          description: 'Requires admin role.',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/RecordRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Record updated.' },
            400: { description: 'Validation failed.' },
            404: { description: 'Record not found.' },
          },
        },
        delete: {
          tags: ['Records'],
          summary: 'Delete a finance record',
          description: 'Requires admin role.',
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              name: 'id',
              in: 'path',
              required: true,
              schema: { type: 'string' },
            },
          ],
          responses: {
            200: { description: 'Record deleted.' },
            404: { description: 'Record not found.' },
          },
        },
      },
      '/api/dashboard/summary': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get dashboard summary',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Summary returned.' },
          },
        },
      },
      '/api/dashboard/categories': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get category totals',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Category totals returned.' },
          },
        },
      },
      '/api/dashboard/recent': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get recent activity',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Recent activity returned.' },
          },
        },
      },
      '/api/dashboard/trends': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get monthly trends',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Trend data returned.' },
          },
        },
      },
      '/api/dashboard/insights': {
        get: {
          tags: ['Dashboard'],
          summary: 'Get advanced dashboard insights',
          description: 'Requires analyst or admin role.',
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: 'Insights returned.' },
            403: { description: 'Forbidden.' },
          },
        },
      },
    },
  },
  apis: [],
};

module.exports = swaggerJSDoc(options);
