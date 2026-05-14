import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { GeneratorComponent } from './generator/generator';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: GeneratorComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
