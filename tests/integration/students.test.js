const request = require('supertest');
const app = require('../../src/app');
const storage = require('../../src/services/storage');

describe('Students API', () => {
  beforeEach(() => {
    storage.reset();
    storage.seed();
  });

  describe('GET /students', () => {
    test('should list all students', async () => {
      const res = await request(app).get('/students');
      expect(res.statusCode).toBe(200);
      expect(res.body.students.length).toBe(3);
      expect(res.body.total).toBe(3);
    });

    test('should filter students by name', async () => {
      const res = await request(app).get('/students?name=Alice');
      expect(res.statusCode).toBe(200);
      expect(res.body.students.length).toBe(1);
      expect(res.body.students[0].name).toBe('Alice');
    });

    test('should filter students by email', async () => {
      const res = await request(app).get('/students?email=bob@example.com');
      expect(res.statusCode).toBe(200);
      expect(res.body.students.length).toBe(1);
      expect(res.body.students[0].email).toBe('bob@example.com');
    });

    test('should paginate students', async () => {
      const res = await request(app).get('/students?page=1&limit=2');
      expect(res.statusCode).toBe(200);
      expect(res.body.students.length).toBe(2);
      expect(res.body.total).toBe(3);
    });

    test('should handle page 2', async () => {
      const res = await request(app).get('/students?page=2&limit=2');
      expect(res.statusCode).toBe(200);
      expect(res.body.students.length).toBe(1);
      expect(res.body.total).toBe(3);
    });
  });

  describe('GET /students/:id', () => {
    test('should get a student by id with their courses', async () => {
      const res = await request(app).get('/students/1');
      expect(res.statusCode).toBe(200);
      expect(res.body.student.id).toBe(1);
      expect(res.body.student.name).toBe('Alice');
      expect(Array.isArray(res.body.courses)).toBe(true);
    });

    test('should return 404 for non-existent student', async () => {
      const res = await request(app).get('/students/999');
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Student not found');
    });
  });

  describe('POST /students', () => {
    test('should create a student', async () => {
      const res = await request(app)
        .post('/students')
        .send({ name: 'John', email: 'john@example.com' });
      expect(res.statusCode).toBe(201);
      expect(res.body.name).toBe('John');
      expect(res.body.email).toBe('john@example.com');
    });

    test('should not allow duplicate email', async () => {
      const res = await request(app)
        .post('/students')
        .send({ name: 'Eve', email: 'alice@example.com' });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Email must be unique');
    });

    test('should return 400 if name is missing', async () => {
      const res = await request(app)
        .post('/students')
        .send({ email: 'john@example.com' });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('name and email required');
    });

    test('should return 400 if email is missing', async () => {
      const res = await request(app).post('/students').send({ name: 'John' });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('name and email required');
    });
  });

  describe('PUT /students/:id', () => {
    test('should update a student name', async () => {
      const res = await request(app)
        .put('/students/1')
        .send({ name: 'Alicia' });
      expect(res.statusCode).toBe(200);
      expect(res.body.name).toBe('Alicia');
      expect(res.body.email).toBe('alice@example.com');
    });

    test('should update a student email', async () => {
      const res = await request(app)
        .put('/students/1')
        .send({ email: 'alice.new@example.com' });
      expect(res.statusCode).toBe(200);
      expect(res.body.email).toBe('alice.new@example.com');
      expect(res.body.name).toBe('Alice');
    });

    test('should update both name and email', async () => {
      const res = await request(app)
        .put('/students/1')
        .send({ name: 'Alicia', email: 'alicia@example.com' });
      expect(res.statusCode).toBe(200);
      expect(res.body.name).toBe('Alicia');
      expect(res.body.email).toBe('alicia@example.com');
    });

    test('should return 404 for non-existent student', async () => {
      const res = await request(app)
        .put('/students/999')
        .send({ name: 'John' });
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Student not found');
    });

    test('should prevent duplicate email', async () => {
      const res = await request(app)
        .put('/students/1')
        .send({ email: 'bob@example.com' });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Email must be unique');
    });

    test('should allow updating email to the same value', async () => {
      const res = await request(app)
        .put('/students/1')
        .send({ email: 'alice@example.com' });
      expect(res.statusCode).toBe(200);
      expect(res.body.email).toBe('alice@example.com');
    });
  });

  describe('DELETE /students/:id', () => {
    test('should delete a student not enrolled in any course', async () => {
      const res = await request(app).delete('/students/1');
      expect(res.statusCode).toBe(204);
      const checkRes = await request(app).get('/students/1');
      expect(checkRes.statusCode).toBe(404);
    });

    test('should return 404 for non-existent student', async () => {
      const res = await request(app).delete('/students/999');
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Student not found');
    });

    test('should not allow deleting an enrolled student', async () => {
      await request(app).post('/courses/1/students/1');
      const res = await request(app).delete('/students/1');
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe(
        'Cannot delete student: enrolled in a course'
      );
    });
  });
});
