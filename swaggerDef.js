module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'StudentCourseAPI',
    version: '1.0.0',
    description: 'API pédagogique pour gérer étudiants et cours (no DB)'
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local server'
    }
  ],
  components: {
    schemas: {
      Student: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          name: { type: 'string', example: 'Alice' },
          email: { type: 'string', example: 'alice@example.com' }
        }
      },
      StudentCreate: {
        type: 'object',
        required: ['name', 'email'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string' }
        }
      },
      Course: {
        type: 'object',
        properties: {
          id: { type: 'integer', example: 1 },
          title: { type: 'string', example: 'Math' },
          teacher: { type: 'string', example: 'Mr. Smith' }
        }
      },
      CourseCreate: {
        type: 'object',
        required: ['title', 'teacher'],
        properties: {
          title: { type: 'string' },
          teacher: { type: 'string' }
        }
      }
    }
  }
};
