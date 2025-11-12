const storage = require('../../src/services/storage');
const studentsController = require('../../src/controllers/studentsController');

function mockRes() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis()
  };
}

describe('studentsController (unit)', () => {
  afterEach(() => jest.restoreAllMocks());

  test('getStudent -> 404 when not found', () => {
    const req = { params: { id: '999' } };
    const res = mockRes();
    jest.spyOn(storage, 'get').mockReturnValue(undefined);
    studentsController.getStudent(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'Student not found' });
  });

  test('createStudent -> 400 when missing fields', () => {
    const req = { body: {} };
    const res = mockRes();
    studentsController.createStudent(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalled();
  });

  test('createStudent -> 400 when duplicate email (storage returns error)', () => {
    const req = { body: { name: 'Eve', email: 'alice@example.com' } };
    const res = mockRes();
    jest.spyOn(storage, 'create').mockReturnValue({ error: 'Email must be unique' });
    studentsController.createStudent(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Email must be unique' });
  });

  test('deleteStudent -> 404 when not found', () => {
    const req = { params: { id: '999' } };
    const res = mockRes();
    jest.spyOn(storage, 'remove').mockReturnValue(false);
    studentsController.deleteStudent(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('deleteStudent -> 400 when delete blocked by enrollment', () => {
    const req = { params: { id: '1' } };
    const res = mockRes();
    jest
      .spyOn(storage, 'remove')
      .mockReturnValue({ error: 'Cannot delete student: enrolled in a course' });
    studentsController.deleteStudent(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Cannot delete student: enrolled in a course' });
  });

  test('updateStudent -> 404 when student missing', () => {
    const req = { params: { id: '999' }, body: { name: 'X' } };
    const res = mockRes();
    jest.spyOn(storage, 'get').mockReturnValue(undefined);
    studentsController.updateStudent(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('updateStudent -> 400 on duplicate email', () => {
    const existing = { id: 1, name: 'Alice', email: 'alice@example.com' };
    const req = { params: { id: '1' }, body: { email: 'bob@example.com' } };
    const res = mockRes();
    jest.spyOn(storage, 'get').mockReturnValue(existing);
    jest.spyOn(storage, 'list').mockReturnValue([{ id: 2, email: 'bob@example.com' }]);
    studentsController.updateStudent(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('listStudents filters by name and email', () => {
    const req = { query: { name: 'Alice', email: 'example.com' } };
    const res = mockRes();
    jest.spyOn(storage, 'list').mockReturnValue([
      { id: 1, name: 'Alice', email: 'alice@example.com' },
      { id: 2, name: 'Bob', email: 'bob@example.com' }
    ]);
    studentsController.listStudents(req, res);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ total: 1 }));
  });
});
