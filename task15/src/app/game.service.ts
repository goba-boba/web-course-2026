import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  secretNumber: string[] = [];

  generateSecret() {
    const digits: string[] = [];
    while (digits.length < 4) {
      const randomDigit = Math.floor(Math.random() * 10).toString();
      if (!digits.includes(randomDigit)) {
        digits.push(randomDigit);
      }
    }
    this.secretNumber = digits;
  }

  validateInput(value: string): string | null {
    if (!/^\d{4}$/.test(value)) {
      return 'Введите ровно 4 цифры';
    }
    const uniqueDigits = new Set(value.split(''));
    if (uniqueDigits.size !== 4) {
      return 'Все цифры должны быть разными';
    }
    return null;
  }

  countBullsAndCows(guess: string): { bulls: number, cows: number } {
    let bulls = 0;
    let cows = 0;
    const guessArr = guess.split('');

    for (let i = 0; i < 4; i++) {
      if (guessArr[i] === this.secretNumber[i]) {
        bulls++;
      } else if (this.secretNumber.includes(guessArr[i])) {
        cows++;
      }
    }
    return { bulls, cows };
  }
}