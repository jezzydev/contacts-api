import { ValidationError } from './errors.js';

const isValidName = (name) => {
    if (name) {
        const regExp = /^[A-Za-z\s]{2,50}$/;
        const trimmed = name.trim();

        if (!regExp.test(trimmed)) {
            throw new ValidationError(
                'Name must be 2-50 chars and composed of only letters and spaces.',
            );
        }

        return trimmed;
    } else {
        throw new ValidationError('Name is required.');
    }
};

const isValidEmail = (email) => {
    if (email) {
        const regExp = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

        if (!regExp.test(email)) {
            throw new ValidationError('Invalid email format.');
        }

        return email;
    } else {
        throw new ValidationError('Email is required.');
    }
};

const isValidPhoneNum = (phoneNum) => {
    if (phoneNum) {
        const digits = phoneNum.replace(/\D/g, '');
        if (digits.length === 10 && digits[0] === '9') {
            return '0' + digits;
        }

        if (digits.length === 11 && digits.startsWith('09')) {
            return digits;
        }

        throw new ValidationError(
            'Invalid phone number. Must be 11 digts and starting with 09',
        );
    } else {
        throw new ValidationError('Phone number is required.');
    }
};

const isValidID = (id) => {
    const num = Number(id);

    if (isNaN(num) || !Number.isInteger(num)) {
        throw new ValidationError(`ID ${id} is invalid.`);
    }

    return num;
};

const isValidCategory = (category) => {
    const categories = ['personal', 'work', 'family'];

    if (category && !categories.find((c) => c === category)) {
        throw new ValidationError(
            `Invalid category ${category}. Valid categories are: ${categories}`,
        );
    }

    return category || 'personal';
};

const isValidFavorite = (favorite) => {
    if (favorite !== undefined) {
        if (typeof favorite !== 'boolean') {
            throw new ValidationError(`Invalid type for favorite ${favorite}.`);
        }
    }

    return favorite || false;
};

export default {
    isValidName,
    isValidEmail,
    isValidPhoneNum,
    isValidID,
    isValidCategory,
    isValidFavorite,
};
