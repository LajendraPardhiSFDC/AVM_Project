import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { LoginComponent } from './login/login.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { UserTabComponent } from './dashboard/user-tab/user-tab.component';
import { EmployeeTabComponent } from './dashboard/employee-tab/employee-tab.component';
import { BranchTabComponent } from './dashboard/branch-tab/branch-tab.component';
import { EmployeetypeTabComponent } from './dashboard/employeetype-tab/employeetype-tab.component';
import { StockTabComponent } from './dashboard/stock-tab/stock-tab.component';
import { InventoryAssignmentTabComponent } from './dashboard/inventory-assignment-tab/inventory-assignment-tab.component';
import { WorkTabComponent } from './dashboard/work-tab/work-tab.component';
import { HomeTabComponent } from './dashboard/home-tab/home-tab.component';
import { FilterComponent } from './shared/filter/filter.component';
import { AuthInterceptor } from '../interceptors/auth.interceptor';
import { CommonModule } from '@angular/common';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'home', component: HomeTabComponent },
  { path: '**', redirectTo: '/login' }
];

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    UserTabComponent,
    EmployeeTabComponent,
    BranchTabComponent,
    EmployeetypeTabComponent,
    StockTabComponent,
    InventoryAssignmentTabComponent,
    WorkTabComponent,
    HomeTabComponent,
    FilterComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forRoot(routes)
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

