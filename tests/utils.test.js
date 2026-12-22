// Import required modules and utilities
const fs = require('fs').promises;
const { editResource } = require('../utils/KaydenTanUtil');
const { verifyAdmin } = require('../utils/StudentsAuth');

// Mock the 'fs' module so we don't interact with the real file system.
// Instead, we simulate how readFile and writeFile should behave.
jest.mock('fs', () => ({
    promises: {
        readFile: jest.fn(),
        writeFile: jest.fn(),
    }
}));
describe('Unit Tests for Utils', () => {
    // Reset mocks before each test to avoid "leaking" state between tests
    beforeEach(() => {
        jest.resetAllMocks();
    });

    it('editResource should update resource', async () => {
        const mockData = JSON.stringify([
            // mock data should be similar to my current database
            {
                "name": "test",
                "age": "child",
                "description": "testing",
                "image": "images/gold.png",
                "gender": "male",
                "status": "available",
                "species": "dog",
                "breed": "Golden retriever",
                "id": "ef4bd853-9876-4ba7-986d-b5ef31a5e99e"
            },
        ]);
        fs.readFile.mockResolvedValue(mockData);
        fs.writeFile.mockResolvedValue();
        const req = {
            // information submitted by the user
            // all fields are required for the edit to be successful
            // only api and frontend tests have to match an actual data's id
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                "name": "success",
                "age": "child",
                "description": "successfully worked",
                "image": "images/corgi.png",
                "gender": "male",
                "status": "available",
                "species": "dog",
                "breed": "Golden retriever",
            },
        };
        const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
        await editResource(req, res);
        expect(res.status).toHaveBeenCalledWith(200);
        // Extract the response
        const response = res.json.mock.calls[0][0];
        // Verify success message and that the last resource matches our input
        expect(response.message).toEqual('Animal updated successfully!');
        expect(response.resource.name).toEqual('success');
    });

    // test for required fields
    it('editResource should reject empty required fields', async () => {
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "dog",
                breed: "Golden retriever",
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'All fields are required and must be valid.'
        });
        // validation happens before the file-reading section.
        expect(fs.readFile).not.toHaveBeenCalled();
    });


    // Test required fields with incorrect data types and whitespace-only values
    it.each([
        ['name', 123],
        ['name', '   '],
        ['image', 123],
        ['image', '   '],
        ['gender', 123],
        ['gender', '   '],
        ['species', 123],
        ['species', '   '],
        ['breed', 123],
        ['breed', '   '],
        ['status', 123],
        ['status', '   '],
        ['description', 123],
        ['description', '   '],
    ])
    // runs same test multiple times with different inputs
    ('editResource should reject invalid values', async (field, value) => {
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "dog",
                breed: "Golden retriever",
                [field]: value
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'All fields are required and must be valid.'
        });
        expect(fs.readFile).not.toHaveBeenCalled();
    });


    // Test missing and whitespace-only age values
    it.each([
        ['undefined', undefined],
        ['null', null],
        ['whitespace-only', '   '],
    ])('editResource should reject blank age', async (description, age) => {
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: age,
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "dog",
                breed: "Golden retriever",
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'All fields are required and must be valid.'
        });
        expect(fs.readFile).not.toHaveBeenCalled();
    });



    // test for dropdowns (gender)
    it('editResource should reject invalid gender', async () => {
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "test",
                status: "available",
                species: "dog",
                breed: "Golden retriever",
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Invalid gender.'
        });
        expect(fs.readFile).not.toHaveBeenCalled();
    });

    // test for dropdowns (age)
    it('editResource should reject invalid age group', async () => {
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: "test",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "dog",
                breed: "Golden retriever",
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Invalid age category.'
        });
        expect(fs.readFile).not.toHaveBeenCalled();
    });

    // test for dropdowns (species)
    it('editResource should reject invalid species', async () => {
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "test",
                breed: "Golden retriever",
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Invalid species.'
        });
        expect(fs.readFile).not.toHaveBeenCalled();
    });

    // test for dropdowns (status)
    it('editResource should reject invalid status', async () => {
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "test",
                species: "dog",
                breed: "Golden retriever",
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Invalid adoption status.'
        });
        expect(fs.readFile).not.toHaveBeenCalled();
    });

    // test for dropdowns (breed)
    it('editResource should reject invalid breed', async () => {
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "dog",
                breed: "Polish",
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Invalid breed for the selected species.'
        });
        expect(fs.readFile).not.toHaveBeenCalled();
    });

    // test when the animal data file does not exist
    it('editResource should handle missing file', async () => {

        // fs.readFile — the function that normally reads students.json.
        // .mockRejectedValue() — tells Jest to pretend that the function fails and returns a rejected Promise.
        // { code: 'ENOENT' } — the fake error object. ENOENT means the file or directory doesn't exist.
        fs.readFile.mockRejectedValue({ code: 'ENOENT' });

        // leave it here to trigger the function
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "dog",
                breed: "Golden retriever",
            },
        };

        // simulates response
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            message: 'No Animal found to edit.'
        });
    });

    // test when animal data exists, but something interrupts
    it('editResource should handle file reading errors', async () => {

        // creates a fake JavaScript error object
        // i define the error instead of the system
        fs.readFile.mockRejectedValue(new Error('Read failed'));

        // leave it here to trigger the function
        const req = {
            params: { id: "ef4bd853-9876-4ba7-986d-b5ef31a5e99e" },
            body: {
                name: "Cliff",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "dog",
                breed: "Golden retriever",
            },
        };

        // simulates response
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Read failed'
        });
    });

    // test when id is not found
    it('editResource should handle missing id', async () => {

        // gives it fake data that includes id
        fs.readFile.mockResolvedValue(JSON.stringify([
            {
                id: "fake"
            }
        ]));
        const req = {
            params: { id: "test" },
            body: {
                name: "Cliff",
                age: "child",
                description: "testing",
                image: "images/corgi.png",
                gender: "male",
                status: "available",
                species: "dog",
                breed: "Golden retriever",
            },
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await editResource(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Animal not found.'
        });
    });

    // Tests for verifyAdmin middleware
    it('verifyAdmin should allow admin access', () => {
        const req = {
            headers: { roleid: 2 }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const next = jest.fn();

        verifyAdmin(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
    });

    it('verifyAdmin should reject non-admin access', () => {
        const req = {
            headers: { roleid: 1 }
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const next = jest.fn();

        verifyAdmin(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Access denied. Admin only.'
        });
        expect(next).not.toHaveBeenCalled();
    });

    it('verifyAdmin should reject missing role ID', () => {
        const req = {
            headers: {}
        };

        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        const next = jest.fn();

        verifyAdmin(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({
            message: 'Access denied. Admin only.'
        });
        expect(next).not.toHaveBeenCalled();
    });
});