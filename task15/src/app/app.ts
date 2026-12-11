import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from './game.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  guess: string = '';
  attempts: number = 0;
  history: { guess: string, bulls: number, cows: number }[] = [];
  errorMsg: string = '';
  isGameOver: boolean = false;

  // Внедрение зависимости (DI) через конструктор
  constructor(private gameService: GameService) {
    this.startNewGame();
  }

  startNewGame() {
    this.gameService.generateSecret();
    this.guess = '';
    this.attempts = 0;
    this.history = [];
    this.errorMsg = '';
    this.isGameOver = false;
  }

  checkGuess() {
    if (this.isGameOver) return;

    const error = this.gameService.validateInput(this.guess);
    if (error) {
      this.errorMsg = error;
      return;
    }

    this.errorMsg = '';
    this.attempts++;
    const result = this.gameService.countBullsAndCows(this.guess);
    
    this.history.push({ guess: this.guess, bulls: result.bulls, cows: result.cows });
    this.guess = '';

    if (result.bulls === 4) {
      this.isGameOver = true;
    }
  }
}