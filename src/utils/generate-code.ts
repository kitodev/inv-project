import { customAlphabet } from "nanoid";

// 8-character alphanumeric uppercase
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const nanoid = customAlphabet(alphabet, 8);

export const generateCode = (): string => nanoid();
