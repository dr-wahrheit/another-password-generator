import { calculateStrength } from '../strength.js';

export default class Passphrase {
    constructor(wordList, wordCount = 4, separator = '-', includeNumbers = false, capitalize = false) {
        this.wordList = wordList;
        this.wordCount = wordCount;
        this.separator = separator;
        this.includeNumbers = includeNumbers;
        this.capitalize = capitalize;
    }

    #getRandomInt(max) {
        const array = new Uint32Array(1);
        crypto.getRandomValues(array);
        return array[0] % max;
    }

    #getRandomFloat() {
        const array = new Uint32Array(1);
        crypto.getRandomValues(array);
        return array[0] / (0xFFFFFFFF + 1);
    }

    async generate() {
        let passphrase = [];
        for (let i = 0; i < this.wordCount; i++) {
            let word = this.wordList[this.#getRandomInt(this.wordList.length)];
            if (this.capitalize) {
                word = this.#randomCapitalize(word);
            }
            passphrase.push(word);
        }

        if (this.includeNumbers) {
            passphrase.push(this.#getRandomInt(100));
        }

        const passphraseString = passphrase.join(this.separator);

        return {
            passphrase: passphraseString,
            strength: await calculateStrength(passphraseString),
        }
    }

    #randomCapitalize(word) {
        return word
            .split('')
            .map(char => (this.#getRandomFloat() < 0.5 ? char.toUpperCase() : char))
            .join('');
    }
}
