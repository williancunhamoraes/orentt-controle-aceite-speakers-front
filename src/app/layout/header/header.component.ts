import { Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { ROLE_LABEL } from '../../models/usuario.model';
import { EventosService } from '../../services/eventos.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  readonly auth = inject(AuthService);
  readonly eventos = inject(EventosService);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly roleLabel = ROLE_LABEL;
  readonly menuAberto = signal(false);

  @HostListener('document:click', ['$event'])
  fecharAoClicarFora(event: MouseEvent): void {
    if (this.menuAberto() && !this.host.nativeElement.querySelector('.user-menu')?.contains(event.target as Node)) {
      this.menuAberto.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  fecharComEsc(): void {
    this.menuAberto.set(false);
  }

  trocarEvento(valor: string): void {
    if (valor) this.router.navigate(['/eventos', valor]);
  }

  iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/);
    return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  }

  sair(): void {
    this.menuAberto.set(false);
    this.auth.logout();
  }
}
