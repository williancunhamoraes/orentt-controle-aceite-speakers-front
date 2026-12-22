import { Component, effect, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { HeaderComponent } from './layout/header/header.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { ConfirmDialogComponent } from './shared/confirm/confirm-dialog.component';
import { EventosService } from './services/eventos.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, SidebarComponent, ConfirmDialogComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  readonly auth = inject(AuthService);
  private readonly eventos = inject(EventosService);

  constructor() {
    effect(
      () => {
        if (this.auth.usuario()) {
          this.eventos.carregar().subscribe({ error: () => this.eventos.lista.set([]) });
        } else {
          this.eventos.limpar();
        }
      },
      { allowSignalWrites: true },
    );
  }
}
