import { Routes } from '@angular/router';
import { adminGuard, authGuard, semLoginGuard, superAdminGuard } from './core/auth/auth.guards';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { EventosComponent } from './pages/eventos/eventos.component';
import { LoginComponent } from './pages/login/login.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [semLoginGuard], title: 'Orentt | Entrar' },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'eventos' },
      { path: 'eventos', component: EventosComponent, title: 'Orentt | Eventos' },
      { path: 'eventos/:id', component: DashboardComponent, title: 'Orentt | Participantes' },
      {
        path: 'eventos/:id/cadastro',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/cadastro/cadastro.component').then(m => m.CadastroComponent),
        title: 'Orentt | Cadastrar participante',
      },
      {
        path: 'eventos/:id/importacao',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/importacao/importacao.component').then(m => m.ImportacaoComponent),
        title: 'Orentt | Importar planilha',
      },
      {
        path: 'admin/acessos',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/acessos/acessos.component').then(m => m.AcessosComponent),
        title: 'Orentt | Liberação de acesso',
      },
      {
        path: 'admin/usuarios',
        canActivate: [superAdminGuard],
        loadComponent: () => import('./pages/usuarios/usuarios.component').then(m => m.UsuariosComponent),
        title: 'Orentt | Usuários',
      },
      {
        path: 'minha-conta',
        loadComponent: () => import('./pages/minha-conta/minha-conta.component').then(m => m.MinhaContaComponent),
        title: 'Orentt | Minha conta',
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
