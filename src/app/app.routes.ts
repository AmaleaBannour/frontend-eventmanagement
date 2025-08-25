import { Routes } from '@angular/router';
import { LoginComponent } from './components/auth/login/login.component';
import { DashboardComponent } from './components/pages/dashboard/dashboard.component';
import { HomeComponent } from './components/shared/home/home.component';
import { CreateMemberComponent } from './components/create-member/create-member.component';
import { UsersComponent } from './components/users/users.component';
import { ChatComponent } from './components/chat/chat.component';
import { EventFormComponent } from './components/events/event-form/event-form.component';
import { EventListComponent } from './components/events/event-list/event-list.component';
import { AssignTaskComponent } from './components/tasks/assign-task/assign-task.component';
import { TaskListComponent } from './components/tasks/task-list/task-list.component';
import { SliderComponent } from './components/slider/slider.component';
import { PublicHomeComponent } from './components/shared/public-home/home.component';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { MemberGuard } from './guards/member.guard';
import { AdminOrTechnicalGuard } from './guards/admin-or-technical.guard';
import { NotificationBellComponent } from './components/notification-bell/notification-bell.component';
import { VolunteerRequestFormComponent } from './components/volunteer-request/volunteer-request-form/volunteer-request-form.component';
import { AdminVolunteerRequestsComponent } from './components/volunteer-request/admin-volunteer-requests/admin-volunteer-requests.component';
import { ChangePasswordComponent } from './components/change-password/change-password.component';
import { FeedbackFormComponent } from './components/feedback-form/feedback-form.component';
import { FeedbackListComponent } from './components/feedback-list/feedback-list.component';
import {EventOutputsComponent}  from'./components/event-outputs/event-outputs.component';
import {EventsListComponent}  from'./components/event-list-home/event-list-home.component';
import { EventDetailsComponent } from './components/event-details/event-details.component';
import { MyQrcodesComponent } from './components/member/my-qrcodes/my-qrcodes.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'join-request', component: VolunteerRequestFormComponent },
  { path: 'events', component: EventsListComponent },
  { path: 'events/:id', component: EventDetailsComponent },
  
  { path: 'feedback', component: FeedbackFormComponent },

  { 
    path: 'events/:id/outputs', 
    component: EventOutputsComponent 
  },

  { path: '', redirectTo: '/public-home', pathMatch: 'full' },
  {
    path: 'change-password',
    component: ChangePasswordComponent,
    canActivate: [AuthGuard]
  },
  
  {
    path: '',
    component: PublicHomeComponent,
    children: [
      { path: 'public-home', component: PublicHomeComponent },
      { path: '', redirectTo: '/public-home', pathMatch: 'full' },
    ],
  },

  {
    path: 'dashboard',
    component: DashboardComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'home', component: HomeComponent },

      {
        path: 'my-qrcodes',
        component: MyQrcodesComponent,
        data: { roles: ['member'] }
      },
      {
        path: 'users',
        component: UsersComponent,
        canActivate: [AdminGuard],
      },
      {
        path: 'create-member',
        component: CreateMemberComponent,
        canActivate: [AdminGuard],
      },

      {
        path: 'volunteer-requests',
        component: AdminVolunteerRequestsComponent,
        canActivate: [AdminGuard]
      },

        { path: 'feedbacks', component: FeedbackListComponent, canActivate: [AuthGuard] },
      {
        path: 'add-slide',
        component: SliderComponent,
        canActivate: [AdminGuard],
      },

      {
        path: 'events',
        component: EventListComponent,
        canActivate: [AdminOrTechnicalGuard],
      },
      {
        path: 'new-event',
        component: EventFormComponent,
        canActivate: [AdminOrTechnicalGuard],
      },
      {
        path: 'notifications',
        component: NotificationBellComponent,
        canActivate: [AuthGuard],
      },
      {
        path: 'assign-task',
        component: AssignTaskComponent,
        canActivate: [AdminOrTechnicalGuard],
      },

      { path: 'chat', component: ChatComponent },

      {
        path: 'my-tasks',
        component: TaskListComponent,
        canActivate: [MemberGuard],
      },

      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },

  { path: '**', redirectTo: '/login' },
];
