import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { LocationSearchComponent } from './location-search.component';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  declarations: [LocationSearchComponent],
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    HttpClientModule
  ],
  exports: [LocationSearchComponent]
})
export class LocationModule { } 