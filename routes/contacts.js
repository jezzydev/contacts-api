import express from 'express';
import fileManager from '../utils/fileManager.js';
import validation from '../utils/validation.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
const router = express.Router();

function sortContacts(contacts, property, sortOrder) {
    contacts.sort((objA, objB) => {
        const aVal = String(objA[property]);
        const bVal = String(objB[property]);
        const comp = aVal.localeCompare(bVal, undefined, {
            numeric: true,
            sensitivity: 'base',
        });

        return sortOrder === 'asc' ? comp : -comp;
    });
}

//Get grouped contacts
router.get('/grouped', async (req, res) => {
    const contacts = await fileManager.getContacts();
    sortContacts(contacts, 'name', 'asc');
    const grouped = contacts.reduce((group, contact) => {
        const letter = contact.name[0].toUpperCase();
        if (!group[letter]) {
            group[letter] = [];
        }
        group[letter].push(contact);
        return group;
    }, {});

    res.json(grouped);
});

//Get favorite contacts
router.get('/favorites', async (req, res) => {
    const contacts = await fileManager.getContacts();
    const favorites = contacts.filter((c) => c.favorite === true);
    res.json(favorites);
});

//Get all contacts
router.get('/', async (req, res) => {
    let contacts = await fileManager.getContacts();

    //filter by category
    if (req.query.category) {
        contacts = contacts.filter((c) => c.category === req.query.category);
    }

    //filter by favorites
    if (req.query.favorite !== undefined) {
        const isFavorite = req.query.favorite === 'true';
        contacts = contacts.filter((c) => c.favorite === isFavorite);
    }

    //search name or email
    if (req.query.search) {
        const searchLower = req.query.search.toLowerCase();
        contacts = contacts.filter(
            (c) =>
                c.name.toLowerCase().includes(searchLower) ||
                c.email.toLowerCase().includes(searchLower),
        );
    }

    //sort
    if (req.query.sort) {
        const sortOrder = req.query.order ?? 'asc';
        sortContacts(contacts, req.query.sort, sortOrder);
    }

    res.json(contacts);
});

//Get existing contact
router.get('/:id', async (req, res) => {
    const id = validation.isValidID(req.params.id);
    const contacts = await fileManager.getContacts();
    const contact = contacts.find((c) => c.id === id);

    if (contact) {
        return res.json(contact);
    } else {
        throw new NotFoundError(`Contact not found: ${id}`);
    }
});

//create new contact
router.post('/', async (req, res) => {
    const name = validation.isValidName(req.body.name);
    const email = validation.isValidEmail(req.body.email);
    const phoneNum = validation.isValidPhoneNum(req.body.phone);
    const category = validation.isValidCategory(req.body.category);
    const favorite = validation.isValidFavorite(req.body.favorite);
    const contacts = await fileManager.getContacts();

    if (contacts.some((c) => c.email.toLowerCase() === email.toLowerCase())) {
        throw new ValidationError(
            `Contact with email ${email} already exists.`,
        );
    }

    const newContact = {
        id:
            contacts.length > 0
                ? Math.max(...contacts.map((u) => u.id)) + 1
                : 1,
        name: name,
        email: email,
        phone: phoneNum,
        category: category,
        favorite: favorite,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };

    contacts.push(newContact);
    await fileManager.saveContacts(contacts);
    res.status(201).json(newContact);
});

//update contact
router.put('/:id', async (req, res) => {
    const id = validation.isValidID(req.params.id);
    const name =
        req.body.name !== undefined
            ? validation.isValidName(req.body.name)
            : undefined;
    const email =
        req.body.email !== undefined
            ? validation.isValidEmail(req.body.email)
            : undefined;
    const phone =
        req.body.phone !== undefined
            ? validation.isValidPhoneNum(req.body.phone)
            : undefined;
    const category =
        req.body.category !== undefined
            ? validation.isValidCategory(req.body.category)
            : undefined;
    const favorite =
        req.body.favorite !== undefined
            ? validation.isValidFavorite(req.body.favorite)
            : undefined;

    const contacts = await fileManager.getContacts();
    const index = contacts.findIndex((c) => c.id === id);

    if (index === -1) {
        throw new NotFoundError(`Contact not found: ${id}`);
    }

    if (
        contacts.some(
            (c) => c.email.toLowerCase() === email.toLowerCase() && c.id !== id,
        )
    ) {
        throw new ValidationError(
            `Contact with email ${email} already exists.`,
        );
    }

    contacts[index] = {
        ...contacts[index],
        ...(name !== undefined && { name }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(category !== undefined && { category }),
        ...(favorite !== undefined && { favorite }),
        updatedAt: new Date().toISOString(),
    };

    await fileManager.saveContacts(contacts);
    return res.json(contacts[index]);
});

//delete contact
router.delete('/:id', async (req, res) => {
    const id = validation.isValidID(req.params.id);
    const contacts = await fileManager.getContacts();

    if (!contacts.find((c) => c.id === id)) {
        throw new NotFoundError(`Contact not found: ${id}`);
    }

    const filtered = contacts.filter((c) => c.id !== id);
    await fileManager.saveContacts(filtered);
    res.json({ message: `Contact with ID ${id} deleted.` });
});

//toggle favorite status
router.patch('/:id/favorite', async (req, res) => {
    const id = validation.isValidID(req.params.id);
    const contacts = await fileManager.getContacts();
    const contact = contacts.find((c) => c.id === id);

    if (!contact) {
        throw new NotFoundError(`Contact not found: ${id}`);
    }

    contact.favorite = !contact.favorite;
    await fileManager.saveContacts(contacts);
    res.json({
        id: contact.id,
        name: contact.name,
        favorite: contact.favorite,
        message: contact.favorite
            ? 'Contact marked as favorite'
            : 'Contact marked as not favorite',
    });
});

export default router;
