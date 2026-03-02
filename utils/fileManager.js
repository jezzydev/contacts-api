import fs from 'fs/promises';
import path from 'path';

const DIR = path.join(import.meta.dirname, '../data');
const FILEPATH = path.join(DIR, 'contacts.json');

async function ensureFileExists() {
    try {
        await fs.access(FILEPATH);
    } catch (error) {
        await fs.mkdir(DIR, { recursive: true });
        await fs.writeFile(FILEPATH, '[]');
    }
}

const saveContacts = async (contacts) => {
    await ensureFileExists();
    await fs.writeFile(FILEPATH, JSON.stringify(contacts || [], null, 2));
};

const getContacts = async () => {
    await ensureFileExists();
    const data = await fs.readFile(FILEPATH, 'utf8');
    return JSON.parse(data || '[]');
};

export default { saveContacts, getContacts };
