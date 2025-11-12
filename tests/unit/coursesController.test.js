const storage = require('../../src/services/storage');
const coursesController = require('../../src/controllers/coursesController');

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis()
  };
}

describe('coursesController (unit)', () => {
  afterEach(() => jest.restoreAllMocks());

  test('getCourse -> 404 when not found', () => {
    const req = { params: { id: '999' } };
    const res = mockRes();
    jest.spyOn(storage, 'get').mockReturnValue(undefined);
    coursesController.getCourse(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'Course not found' });
  });

  test('createCourse -> 400 when missing fields', () => {
    const req = { body: {} };
    const res = mockRes();
    coursesController.createCourse(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalled();
  });

  test('updateCourse -> 404 when course missing', () => {
    const req = { params: { id: '999' }, body: { title: 'X' } };
    const res = mockRes();
    jest.spyOn(storage, 'get').mockReturnValue(undefined);
    coursesController.updateCourse(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('updateCourse -> 400 when duplicated title', () => {
    const existing = { id: 1, title: 'Math', teacher: 'Teacher' };
    const req = { params: { id: '1' }, body: { title: 'Physics' } };
    const res = mockRes();
    jest.spyOn(storage, 'get').mockReturnValue(existing);
    jest.spyOn(storage, 'list').mockReturnValue([
      existing,
      { id: 2, title: 'Physics', teacher: 'Other' }
    ]);
    coursesController.updateCourse(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Course title must be unique' });
  });

  test('listCourses filters by title and teacher', () => {
    const req = { query: { title: 'Math', teacher: 'Mr' } };
    const res = mockRes();
    jest.spyOn(storage, 'list').mockReturnValue([
      { id: 1, title: 'Math', teacher: 'Mr Smith' },
      { id: 2, title: 'Physics', teacher: 'Dr Brown' }
    ]);
    coursesController.listCourses(req, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ total: 1 }));
  });

  test('addStudentToCourse -> 400 on enrollment error', () => {
    const req = { params: { id: '1', studentId: '999' } };
    const res = mockRes();
    jest.spyOn(storage, 'enroll').mockReturnValue({ error: 'Course not found' });
    coursesController.addStudentToCourse(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Course not found' });
  });

  test('removeStudentFromCourse -> 400 on unenrollment error', () => {
    const req = { params: { id: '1', studentId: '999' } };
    const res = mockRes();
    jest.spyOn(storage, 'unenroll').mockReturnValue({ error: 'Enrollment not found' });
    coursesController.removeStudentFromCourse(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Enrollment not found' });
  });
});