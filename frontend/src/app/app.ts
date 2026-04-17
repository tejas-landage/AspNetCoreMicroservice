import { Component } from '@angular/core';
import { RouterOutlet, Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { NavComponent } from './components/nav/nav.component';
import { LoaderComponent } from './components/loader/loader.component';
import { ChatbotComponent } from './components/chatbot/chatbot.component';
import { LoaderService } from './services/loader.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavComponent, LoaderComponent, ChatbotComponent, CommonModule],
  template: `
    <app-loader></app-loader>
    <app-nav *ngIf="showNav"></app-nav>
    <main [class.main-content]="showNav" [class.main-full]="!showNav">
      <router-outlet></router-outlet>
    </main>
    <app-chatbot *ngIf="showNav"></app-chatbot>
  `,
  styles: [`
    .main-content {
      min-height: calc(100vh - 64px);
      background: #f0f4f8;
    }
    .main-full {
      min-height: 100vh;
    }
  `]
})
export class App {
  title   = 'MicroStore';
  showNav = false;

  constructor(private router: Router, private loader: LoaderService) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.loader.show();
      }
      if (event instanceof NavigationEnd) {
        this.showNav = !event.urlAfterRedirects.includes('/login');
        setTimeout(() => this.loader.hide(), 400);
      }
      if (event instanceof NavigationCancel || event instanceof NavigationError) {
        this.loader.hide();
      }
    });
  }
}
