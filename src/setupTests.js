// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// jsdom has no structuredClone; storage.js uses it to copy values in and out
if (!global.structuredClone) global.structuredClone = (value) => JSON.parse(JSON.stringify(value))
