const fs = require('fs').promises;
const path = require('path');
const RESOURCES_FILE = path.join(__dirname, 'students.json');

const allowedGenders = ['male', 'female'];
const allowedAges = ['adult', 'teen', 'child'];
const allowedSpecies = ['dog', 'cat', 'rabbit'];
const allowedStatuses = ['available', 'adopted', 'reserved'];

const breedsBySpecies = {
    dog: [
        'Golden retriever',
        'Corgi',
        'Poodle'
    ],
    cat: [
        'Siamese',
        'Maine coon',
        'Ragdoll'
    ],
    rabbit: [
        'Holland lop',
        'Netherland dwarf',
        'Polish'
    ]
};

async function editResource(req, res) {
    try {
        const { id } = req.params;
        const { name, image, gender, age, species, breed, status, description } = req.body;

        // Backend validation
        if (
            typeof name !== 'string' || !name.trim() ||
            typeof image !== 'string' || !image.trim() ||
            typeof gender !== 'string' || !gender.trim() ||
            age === undefined || age === null || String(age).trim() === '' ||
            typeof species !== 'string' || !species.trim() ||
            typeof breed !== 'string' || !breed.trim() ||
            typeof status !== 'string' || !status.trim() ||
            typeof description !== 'string' || !description.trim()
        ) {
            return res.status(400).json({
                message: 'All fields are required and must be valid.'
            });
        }

        // Validate dropdown values
        if (!allowedGenders.includes(gender)) {
            return res.status(400).json({
                message: 'Invalid gender.'
            });
        }

        if (!allowedAges.includes(age)) {
            return res.status(400).json({
                message: 'Invalid age category.'
            });
        }

        if (!allowedSpecies.includes(species)) {
            return res.status(400).json({
                message: 'Invalid species.'
            });
        }

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid adoption status.'
            });
        }

        // Validate breed based on selected species
        if (!breedsBySpecies[species].includes(breed)) {
            return res.status(400).json({
                message: 'Invalid breed for the selected species.'
            });
        }

        let resources = [];

        try {
            const data = await fs.readFile(RESOURCES_FILE, 'utf8');
            resources = JSON.parse(data);
        } catch (err) {
            if (err.code === 'ENOENT') {
                return res.status(404).json({ message: 'No Animal found to edit.' });
            } else {
                throw err;
            }
        }
        const resourceIndex = resources.findIndex(r => r.id == id);
        if (resourceIndex === -1) {
            return res.status(404).json({ message: 'Animal not found.' });
        }

        // Update resource fields
        resources[resourceIndex] = {
            // copies the existing animal's information into the new object.
            ...resources[resourceIndex],
            name,
            image,
            gender,
            age,
            species,
            breed,
            status,
            description
        };
        await fs.writeFile(RESOURCES_FILE, JSON.stringify(resources, null, 2),
            'utf8');
        return res.status(200).json({
            message: 'Animal updated successfully!',
            resource: resources[resourceIndex]
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: error.message });
    }
}

module.exports = { editResource };