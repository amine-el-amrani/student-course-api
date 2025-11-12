const storage = require('../../src/services/storage');

beforeEach(() => {
  storage.reset();
  storage.seed();
});

test('should not allow duplicate course title', () => {
  const result = storage.create('courses', { title: 'Math', teacher: 'Someone' });
  expect(result.error).toBe('Course title must be unique');
});

test('should list seeded students', () => {
  const students = storage.list('students');
  expect(students.length).toBe(3);
  expect(students[0].name).toBe('Alice');
});

test('should create a new student', () => {
  const result = storage.create('students', { name: 'David', email: 'david@example.com' });
  expect(result.name).toBe('David');
  expect(storage.list('students').length).toBe(4);
});

test('should get a specific student by id', async () => {
  const students = storage.list('students');
  const student = storage.get('students', students[0].id);
  expect(student).toBeDefined();
  expect(student.name).toBe('Alice');
});

test('should update student name and email', async () => {
  const students = storage.list('students');
  const student = students[0];
  student.name = 'Alice Updated';
  student.email = 'alice.updated@example.com';
  expect(student.name).toBe('Alice Updated');
  expect(student.email).toBe('alice.updated@example.com');
});

test('should not allow duplicate student email', () => {
  const result = storage.create('students', { name: 'Eve', email: 'alice@example.com' });
  expect(result.error).toBe('Email must be unique');
});

test('should delete a student', () => {
  const students = storage.list('students');
  const result = storage.remove('students', students[0].id);
  expect(result).toBe(true);
});

test('should not allow deleting a student enrolled in a course', () => {
  const students = storage.list('students');
  const courses = storage.list('courses');
  storage.enroll(students[0].id, courses[0].id);
  const result = storage.remove('students', students[0].id);
  expect(result.error).toBe('Cannot delete student: enrolled in a course');
});

test('should get all courses for a student', () => {
  const students = storage.list('students');
  const courses = storage.list('courses');
  storage.enroll(students[0].id, courses[0].id);
  storage.enroll(students[0].id, courses[1].id);
  const studentCourses = storage.getStudentCourses(students[0].id);
  expect(studentCourses.length).toBe(2);
});

test('should not allow more than 3 students in a course', () => {
  const students = storage.list('students');
  const course = storage.list('courses')[0];
  storage.create('students', { name: 'Extra', email: 'extra@example.com' });
  storage.create('students', { name: 'Extra2', email: 'extra2@example.com' });
  storage.enroll(students[0].id, course.id);
  storage.enroll(students[1].id, course.id);
  storage.enroll(students[2].id, course.id);
  const result = storage.enroll(4, course.id);
  expect(result.error).toBe('Course is full');
});

test('should unenroll a student from a course', async () => {
  const students = storage.list('students');
  const courses = storage.list('courses');
  storage.enroll(students[0].id, courses[0].id);
  const result = storage.unenroll(students[0].id, courses[0].id);
  expect(result.success).toBe(true);
});

test('should return error when enrolling non-existent student', () => {
  const courses = storage.list('courses');
  const result = storage.enroll(999, courses[0].id);
  expect(result.error).toBe('Student not found');
});

test('should return error when unenrolling non-enrolled student', () => {
  const students = storage.list('students');
  const courses = storage.list('courses');
  const result = storage.unenroll(students[0].id, courses[0].id);
  expect(result.error).toBe('Enrollment not found');
});

test('should get all students in a course', () => {
  const students = storage.list('students');
  const courses = storage.list('courses');
  storage.enroll(students[0].id, courses[0].id);
  storage.enroll(students[1].id, courses[0].id);
  storage.enroll(students[2].id, courses[0].id);
  const courseStudents = storage.getCourseStudents(courses[0].id);
  expect(courseStudents.length).toBe(3);
});

test('should prevent duplicate enrollment', () => {
  const students = storage.list('students');
  const courses = storage.list('courses');
  storage.enroll(students[0].id, courses[0].id);
  const result = storage.enroll(students[0].id, courses[0].id);
  expect(result.error).toBe('Student already enrolled in this course');
});

test('should create a new course', () => {
  const result = storage.create('courses', { title: 'Biology', teacher: 'Dr. Smith' });
  expect(result.title).toBe('Biology');
  expect(storage.list('courses').length).toBe(4);
});

test('should get a specific course by id', async () => {
  const courses = storage.list('courses');
  const course = storage.get('courses', courses[0].id);
  expect(course).toBeDefined();
  expect(course.title).toBe('Math');
});

test('should update a course', () => {
  const courses = storage.list('courses');
  const course = courses[0];
  course.title = 'Math Updated';
  course.teacher = 'Mr. Updated';
  expect(course.title).toBe('Math Updated');
  expect(course.teacher).toBe('Mr. Updated');
});

test('should delete a course', () => {
  const created = storage.create('courses', { title: 'Course', teacher: 'Teacher' });
  const result = storage.remove('courses', created.id);
  expect(result).toBe(true);
});

test('should not allow deleting a course with enrolled students', () => {
  const students = storage.list('students');
  const courses = storage.list('courses');
  storage.enroll(students[0].id, courses[0].id);
  const result = storage.remove('courses', courses[0].id);
  expect(result.error).toBe('Cannot delete course: students are enrolled');
});

test('should return error when enrolling in non-existent course', () => {
  const students = storage.list('students');
  const result = storage.enroll(students[0].id, 999);
  expect(result.error).toBe('Course not found');
});
