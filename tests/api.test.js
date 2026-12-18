const request = require('supertest');
const { app, server } = require('../index');
// Close server after all tests complete
afterAll(() => server.close());
describe('Animal Adoption API', () => {
    // stores the ID, since i'm not doing add, i have to define it
    let resourceId;
    resourceId = "ef4bd853-9876-4ba7-986d-b5ef31a5e99e"

    // Test case to verify that an existing resource can be updated
    it('PUT /edit-resource/:id should update resource', async () => {
        // Define the updated data for the resource
        const updated = {
            "name": "test",
            "age": "child",
            "description": "testing",
            "image": "images/corgi.png",
            "gender": "male",
            "status": "available",
            "species": "dog",
            "breed": "Golden retriever",
        }
        // Send a PUT request to update the resource by ID
        // set roleid to admin, as needed to access admin
        // util test doesn't need as it calls directly, but this calls for the api
        const res = await request(app).put(`/edit-resource/${resourceId}`).set('roleid', '2').send(updated);
        // Check that the response returned a 200 (OK) status
        expect(res.status).toBe(200);
        // Verify that the resource's name was updated successfully
        // received response
        expect(res.body.resource.name).toBe('test');
    });
});