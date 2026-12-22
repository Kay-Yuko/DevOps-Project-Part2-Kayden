const request = require('supertest');
const { app, server } = require('../index');
// Close server after all tests complete
afterAll(() => server.close());
describe('Animal Adoption API', () => {
    // stores the ID, since i'm not doing add, i have to define it
    // note: changes actual data
    let resourceId;
    resourceId = "ef4bd853-9876-4ba7-986d-b5ef31a5e99e"

    // Test case to verify that an existing resource can be updated
    it('PUT /edit-resource/:id should update resource', async () => {
        // Define the updated data for the resource
        const updated = {
            "name": "Cliff",
            "age": "child",
            "description": "Cliff is an affectionate, curious senior boy who enjoys taking his time to investigate the world around him.\n\nHaving spent much of his earlier life in a shelter environment, some everyday experiences have taken time for Cliff to become familiar with. His foster experience has given us valuable insight into how he manages life in a home and has shown that he can settle into many of the routines that come with living alongside a family.",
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
        expect(res.body.resource.name).toBe('Cliff');
    });

    // Test case to reject non-admin access
    it('PUT /edit-resource/:id should reject non-admin access', async () => {
        const res = await request(app)
            .put(`/edit-resource/${resourceId}`)
            .set('roleid', '1')
            .send({});

        // Check that access is denied
        expect(res.status).toBe(403);

        // Verify the error message
        expect(res.body.message).toBe('Access denied. Admin only.');
    });

    // Test case to reject missing required fields
    it('PUT /edit-resource/:id should reject missing required fields', async () => {
        const res = await request(app)
            .put(`/edit-resource/${resourceId}`)
            .set('roleid', '2')
            .send({
                name: 'Cliff'
            });

        // Check that the request is rejected
        expect(res.status).toBe(400);

        // Verify the error message
        expect(res.body.message).toBe('All fields are required and must be valid.');
    });

    // Test case to reject nonexistent animal ID
    it('PUT /edit-resource/:id should reject nonexistent animal ID', async () => {
        const res = await request(app)
            .put('/edit-resource/nonexistent-id')
            .set('roleid', '2')
            .send({
                name: 'Cliff',
                age: 'child',
                description: 'Test description',
                image: 'images/corgi.png',
                gender: 'male',
                status: 'available',
                species: 'dog',
                breed: 'Golden retriever'
            });

        // Check that the animal is not found
        expect(res.status).toBe(404);

        // Verify the error message
        expect(res.body.message).toBe('Animal not found.');
    });

    // Test case to reject missing role ID
    it('PUT /edit-resource/:id should reject missing role ID', async () => {
        const res = await request(app)
            .put(`/edit-resource/${resourceId}`)
            .send({
                name: 'Cliff',
                age: 'child',
                description: 'Test description',
                image: 'images/corgi.png',
                gender: 'male',
                status: 'available',
                species: 'dog',
                breed: 'Golden retriever'
            });

        // Check that access is denied
        expect(res.status).toBe(403);

        // Verify the error message
        expect(res.body.message).toBe('Access denied. Admin only.');
    });
});