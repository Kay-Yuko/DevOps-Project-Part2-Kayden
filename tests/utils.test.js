// Import required modules and utilities
const fs = require('fs').promises;
const { editResource } = require('../utils/KaydenTanUtil');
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
            // existing resource data before the edit
            // doesnt have to match current database,
            // just needs to follow the format of my error implementations
            {
                "name": "Cliff",
                "age": "child",
                "description": "Cliff is an affectionate, curious senior boy who enjoys taking his time to investigate the world around him.\n\nHaving spent much of his earlier life in a shelter environment, some everyday experiences have taken time for Cliff to become familiar with. His foster experience has given us valuable insight into how he manages life in a home and has shown that he can settle into many of the routines that come with living alongside a family.",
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
                "name": "test",
                "age": "child",
                "description": "testing",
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
        expect(response.resource.name).toEqual('test');
    });
});