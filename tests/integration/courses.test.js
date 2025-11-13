const request = require('supertest');
const app = require('../../src/app');
const storage = require('../../src/services/storage');

describe('Courses API', () => {
  beforeEach(() => {
    storage.reset();
    storage.seed();
  });

  describe('GET /courses', () => {
    test('should list all courses', async () => {
      const res = await request(app).get('/courses');
      expect(res.statusCode).toBe(200);
      expect(res.body.courses.length).toBe(3);
      expect(res.body.total).toBe(3);
    });

    test('should filter courses by title', async () => {
      const res = await request(app).get('/courses?title=Math');
      expect(res.statusCode).toBe(200);
      expect(res.body.courses.length).toBe(1);
      expect(res.body.courses[0].title).toBe('Math');
    });

    test('should filter courses by teacher', async () => {
      const res = await request(app).get('/courses?teacher=Mr. Smith');
      expect(res.statusCode).toBe(200);
      expect(res.body.courses.length).toBe(1);
      expect(res.body.courses[0].teacher).toBe('Mr. Smith');
    });

    test('should paginate courses', async () => {
      const res = await request(app).get('/courses?page=1&limit=2');
      expect(res.statusCode).toBe(200);
      expect(res.body.courses.length).toBe(2);
      expect(res.body.total).toBe(3);
    });
  });

  describe('GET /courses/:id', () => {
    test('should get a course by id', async () => {
      const res = await request(app).get('/courses/1');
      expect(res.statusCode).toBe(200);
      expect(res.body.course.id).toBe(1);
      expect(res.body.course.title).toBe('Math');
      expect(Array.isArray(res.body.students)).toBe(true);
    });

    test('should return 404 for non-existent course', async () => {
      const res = await request(app).get('/courses/999');
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Course not found');
    });
  });

  describe('POST /courses', () => {
    test('should create a course', async () => {
      const res = await request(app)
        .post('/courses')
        .send({ title: 'Biology', teacher: 'Dr. Green' });
      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe('Biology');
      expect(res.body.teacher).toBe('Dr. Green');
    });

    test('should allow duplicate course titles', async () => {
      const res = await request(app)
        .post('/courses')
        .send({ title: 'Math', teacher: 'Another Teacher' });
      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe('Math');
    });

    test('should return 400 if title is missing', async () => {
      const res = await request(app)
        .post('/courses')
        .send({ teacher: 'Dr. Green' });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('title and teacher required');
    });

    test('should return 400 if teacher is missing', async () => {
      const res = await request(app)
        .post('/courses')
        .send({ title: 'Biology' });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('title and teacher required');
    });
  });

  describe('PUT /courses/:id', () => {
    test('should update a course', async () => {
      const res = await request(app)
        .put('/courses/1')
        .send({ title: 'Advanced Math', teacher: 'Prof. Smith' });
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Advanced Math');
      expect(res.body.teacher).toBe('Prof. Smith');
    });

    test('should update only title', async () => {
      const res = await request(app)
        .put('/courses/1')
        .send({ title: 'Updated Math' });
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Updated Math');
      expect(res.body.teacher).toBe('Mr. Smith');
    });

    test('should return 404 for non-existent course', async () => {
      const res = await request(app)
        .put('/courses/999')
        .send({ title: 'New Title' });
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Course not found');
    });

    test('should prevent duplicate titles', async () => {
      const res = await request(app)
        .put('/courses/1')
        .send({ title: 'Physics' });
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Course title must be unique');
    });
  });

  describe('DELETE /courses/:id', () => {
    test('should delete a course', async () => {
      const res = await request(app).delete('/courses/1');
      expect(res.statusCode).toBe(204);
      const checkRes = await request(app).get('/courses/1');
      expect(checkRes.statusCode).toBe(404);
    });

    test('should return 404 for non-existent course', async () => {
      const res = await request(app).delete('/courses/999');
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Course not found');
    });
  });

  describe('POST /courses/:id/students/:studentId (enroll)', () => {
    test('should enroll a student in a course', async () => {
      const res = await request(app).post('/courses/1/students/1');
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
    });

    test('should return error if course not found', async () => {
      const res = await request(app).post('/courses/999/students/1');
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Course not found');
    });

    test('should return error if student not found', async () => {
      const res = await request(app).post('/courses/1/students/999');
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Student not found');
    });

    test('should return error if already enrolled', async () => {
      await request(app).post('/courses/1/students/1');
      const res = await request(app).post('/courses/1/students/1');
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Student already enrolled in this course');
    });

    test('should return error if course is full', async () => {
      await request(app).post('/courses/1/students/1');
      await request(app).post('/courses/1/students/2');
      await request(app).post('/courses/1/students/3');
      await request(app)
        .post('/students')
        .send({ name: 'Extra', email: 'extra@example.com' });
      const res = await request(app).post('/courses/1/students/4');
      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe('Course is full');
    });
  });

  describe('DELETE /courses/:id/students/:studentId (unenroll)', () => {
    test('should unenroll a student from a course', async () => {
      await request(app).post('/courses/1/students/1');
      const res = await request(app).delete('/courses/1/students/1');
      expect(res.statusCode).toBe(204);
    });

    test('should return error if enrollment not found', async () => {
      const res = await request(app).delete('/courses/1/students/1');
      expect(res.statusCode).toBe(404);
      expect(res.body.error).toBe('Enrollment not found');
    });
  });
});
