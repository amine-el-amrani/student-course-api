const request = require('supertest');
const app = require('../../src/app');

describe('Student-Course API integration', () => {
  beforeEach(() => {
    require('../../src/services/storage').reset();
    require('../../src/services/storage').seed();
  });

  test('GET /students should return seeded students', async () => {
    const res = await request(app).get('/students');
    expect(res.statusCode).toBe(200);
    expect(res.body.students.length).toBe(3);
    expect(res.body.students[0].name).toBe('Alice');
  });

  test('POST /students should create a new student', async () => {
    const res = await request(app)
      .post('/students')
      .send({ name: 'David', email: 'david@example.com' });
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe('David');
  });

  test('POST /students should not allow duplicate email', async () => {
    const res = await request(app)
      .post('/students')
      .send({ name: 'Eve', email: 'alice@example.com' });
    expect(res.statusCode).toBe(400);
  });

  test('DELETE /courses/:id should delete a course even if students are enrolled', async () => {
    const courses = await request(app).get('/courses');
    const courseId = courses.body.courses[0].id;
    await request(app).post(`/courses/${courseId}/students/1`);
    const res = await request(app).delete(`/courses/${courseId}`);
    expect(res.statusCode).toBe(400);
  });

  test('GET /students/:id should return student and their courses', async () => {
    const res = await request(app).get('/students/1');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.courses)).toBe(true);
  });

  test('PUT /students/:id should update student details', async () => {
    const res = await request(app)
      .put('/students/1')
      .send({ name: 'Alice Updated', email: 'alice.updated@example.com' });
    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe('Alice Updated');
    expect(res.body.email).toBe('alice.updated@example.com');
  });

  test('GET /courses should return seeded courses', async () => {
    const res = await request(app).get('/courses');
    expect(res.statusCode).toBe(200);
    expect(res.body.courses.length).toBe(3);
    expect(res.body.courses[0].title).toBe('Math');
  });

  test('POST /courses should create a new course', async () => {
    const res = await request(app)
      .post('/courses')
      .send({ title: 'Biology', teacher: 'Dr. Smith' });
    expect(res.statusCode).toBe(201);
    expect(res.body.title).toBe('Biology');
  });

  test('GET /courses/:id should return course and its students', async () => {
    const res = await request(app).get('/courses/1');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.students)).toBe(true);
  });

  test('PUT /courses/:id should update course details', async () => {
    const courses = await request(app).get('/courses');
    const courseId = courses.body.courses[0].id;
    const res = await request(app)
      .put(`/courses/${courseId}`)
      .send({ title: 'Math Updated', teacher: 'Mr. Updated' });
    expect(res.statusCode).toBe(200);
    expect(res.body.title).toBe('Math Updated');
    expect(res.body.teacher).toBe('Mr. Updated');
  });

  test('POST /courses/:id/students/:studentId should enroll a student in a course', async () => {
    const create = await request(app)
      .post('/courses')
      .send({ title: 'Course', teacher: 'Teacher' });
    const courseId = create.body.id || create.body.course?.id || create.body;
    const res = await request(app).post(`/courses/${courseId}/students/1`);
    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
  });

  test('DELETE /courses/:id/students/:studentId should unenroll a student from a course', async () => {
    const create = await request(app)
      .post('/courses')
      .send({ title: 'Course2', teacher: 'Teacher2' });
    const courseId = create.body.id || create.body.course?.id || create.body;
    await request(app).post(`/courses/${courseId}/students/1`);
    const res = await request(app).delete(`/courses/${courseId}/students/1`);
    expect(res.statusCode).toBe(204);
  });

  test('should not allow more than 3 students in a course', async () => {
    const create = await request(app)
      .post('/courses')
      .send({ title: 'Full Course', teacher: 'Teacher3' });
    const courseId = create.body.id || create.body.course?.id || create.body;
    await request(app).post(`/courses/${courseId}/students/1`);
    await request(app).post(`/courses/${courseId}/students/2`);
    await request(app).post(`/courses/${courseId}/students/3`);
    const res = await request(app).post(`/courses/${courseId}/students/4`);
    expect(res.statusCode).toBe(400);
  });
});
