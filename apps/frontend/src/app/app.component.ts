import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { UIModule } from '../shared/ui.module';
interface City {
  name: string;
  code: string;
}
@Component({
  imports: [RouterModule, UIModule],
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
}
