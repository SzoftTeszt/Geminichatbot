import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Component, inject } from '@angular/core';
import { ChatService } from '../chat-service';

@Component({
  selector: 'app-chat-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './chat-component.html',
  styleUrl: './chat-component.css',
})
export class ChatComponent {
  readonly chat= inject(ChatService)
  text=""

  async send(){
    await this.chat.send(this.text)
    this.text=""
  }
}
