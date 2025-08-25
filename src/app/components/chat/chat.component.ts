import { Component, OnInit } from '@angular/core';
import { ChatService } from '../../services/chat.service';
import { UserService } from '../../services/user.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css'],
})
export class ChatComponent implements OnInit {
  messages: any[] = [];
  newMessage: string = '';
  fromUserId: number | null = null;
  toUserId: number | null = null;
  users: any[] = [];
  selectedUser: number | null = null;

  constructor(
    private chatService: ChatService,
    private userService: UserService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Get current user from cache first (faster)
    this.fromUserId = this.authService.getCurrentUserId();

    if (this.fromUserId) {
      // User is already cached, load users immediately
      this.loadUsers();
    } else {
      // Fallback to API call if not cached
      this.authService.getCurrentUser().subscribe(
        (user) => {
          this.authService.setCurrentUser(user);
          this.fromUserId = this.authService.getCurrentUserId();
          this.loadUsers();
        },
        (error) => {
          console.error('Error fetching current user:', error);
        }
      );
    }
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe(
      (users) => {
        console.log('Users loaded:', users);
        this.users = users;
      },
      (error) => {
        console.error('Error loading users:', error);
      }
    );
  }

  selectUser(userId: number): void {
    if (!userId || !this.fromUserId) {
      console.error('Invalid user IDs:', {
        fromUserId: this.fromUserId,
        toUserId: userId,
      });
      return;
    }

    this.selectedUser = userId;
    this.toUserId = userId;
    console.log('Selected User ID:', this.toUserId);
    console.log('Current User ID:', this.fromUserId);
    this.loadMessages();
    this.chatService.subscribeToChannel(this.fromUserId, this.toUserId);
  }

  loadMessages(): void {
    if (this.toUserId && this.fromUserId) {
      this.chatService
        .getMessages(this.fromUserId, this.toUserId)
        .subscribe((messages) => {
          this.messages = messages;
        });
    }
  }

  sendMessage(): void {
    if (this.newMessage.trim() !== '' && this.toUserId && this.fromUserId) {
      this.chatService
        .sendMessage(this.fromUserId, this.toUserId, this.newMessage)
        .subscribe(
          (response) => {
            console.log('Message sent successfully:', response);
            this.newMessage = '';
            this.loadMessages();
          },
          (error) => {
            console.error('Error sending message:', error);
          }
        );
    }
  }

  getUserInitials(name: string): string {
    if (!name) return '?';
    const names = name.trim().split(' ');
    if (names.length >= 2) {
      return (names[0][0] + names[1][0]).toUpperCase();
    }
    return name[0]?.toUpperCase() || '?';
  }

  getSelectedUserName(): string {
    const selectedUserObj = this.users.find(user => user.UserID === this.selectedUser);
    return selectedUserObj?.name || 'مستخدم غير معروف';
  }

  onEnterPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
}
