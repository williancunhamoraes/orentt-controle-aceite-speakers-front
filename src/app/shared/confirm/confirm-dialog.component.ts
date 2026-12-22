import { AfterViewChecked, Component, ElementRef, HostListener, ViewChild, inject } from '@angular/core';
import { ConfirmService } from './confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
})
export class ConfirmDialogComponent implements AfterViewChecked {
  readonly confirmacao = inject(ConfirmService);
  private foco = false;

  @ViewChild('botaoConfirmar') botaoConfirmar?: ElementRef<HTMLButtonElement>;
  @ViewChild('botaoCancelar') botaoCancelar?: ElementRef<HTMLButtonElement>;

  @HostListener('document:keydown.escape')
  cancelarComEsc(): void {
    this.confirmacao.responder(false);
  }

  /**
   * Foco ao abrir: ações normais focam o botão de confirmar (Enter confirma);
   * ações destrutivas focam "Cancelar", para um Enter acidental não apagar nada.
   */
  ngAfterViewChecked(): void {
    const atual = this.confirmacao.atual();
    const aberto = !!atual;
    if (aberto && !this.foco) {
      (atual.perigo ? this.botaoCancelar : this.botaoConfirmar)?.nativeElement.focus();
    }
    this.foco = aberto;
  }
}
