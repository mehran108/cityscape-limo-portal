/* eslint-disable @nx/enforce-module-boundaries */
import { Component } from '@angular/core';
import {
  GoogleLoginProvider,
  SocialAuthService,
  SocialAuthServiceConfig,
  SocialLoginModule,
  SocialUser,
} from '@abacritt/angularx-social-login';
import { environment } from 'apps/frontend/src/environments/environment';
import { GoogleSigninButtonModule } from '@abacritt/angularx-social-login';
import { LocalstorageService } from 'apps/frontend/src/services/localstorage.service';
import { USER_ID, USER_INFO, USER_TOKEN_INFO } from 'apps/frontend/src/common/keys';
import { Router } from '@angular/router';
import { ApiService } from 'apps/frontend/src/services/api.service';
import { firstValueFrom } from 'rxjs';
import { UIModule } from 'apps/frontend/src/shared/ui.module';
import { MessageService } from 'primeng/api';

@Component({
  imports: [SocialLoginModule, GoogleSigninButtonModule, UIModule],
  providers: [
    SocialAuthService,
    {
      provide: 'SocialAuthServiceConfig',
      useValue: {
        autoLogin: false,
        providers: [
          {
            id: GoogleLoginProvider.PROVIDER_ID,
            provider: new GoogleLoginProvider(environment.GOOGLE.CLIENT_ID),
          },
        ],
        onError: (err) => {
          console.error(err);
        },
      } as SocialAuthServiceConfig,
    },
  ],
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent {
  public size: any = 'standard';
  public type: any = 'size';
  public theme: any = 'filled_blue';
  public shape: any = 'pill';
  constructor(
    private authService: SocialAuthService,
    private storage: LocalstorageService,
    private router: Router,
    private apiService: ApiService,
    private messageService: MessageService
  ) {
    this.authService.authState.subscribe((user) => {
      this.checkIfApplicationUser(user);
    });
  }
  public async checkIfApplicationUser(user: SocialUser) {
    const currentUser = await firstValueFrom(this.apiService.getUserByEmail(user.email));
    if (currentUser) {
      this.storage.set(USER_TOKEN_INFO, user.idToken);
      this.storage.set(USER_INFO, currentUser);
      this.storage.set(USER_ID, currentUser.id);
      this.router.navigate(['/']);
    } else {
      this.messageService.add({
        severity: 'error',
        summary: 'Access Denied!',
        detail: `Your account is not authorized. Please contact the system administrator for assistance.`,
      });
      
    }
  }
}
