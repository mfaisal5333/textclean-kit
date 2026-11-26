import { cleanText } from './textclean-kit.js';
import { mountDemo } from './ui.js';

mountDemo(globalThis.document, cleanText, globalThis.navigator.clipboard);
