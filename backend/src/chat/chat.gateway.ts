import { WebSocketGateway, SubscribeMessage, MessageBody, WebSocketServer, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
@WebSocketGateway({ cors: { origin: '*' }, namespace: '/chat' })
export class ChatGateway {
  @WebSocketServer() server: Server;
  @SubscribeMessage('join_thread')
  join(@MessageBody() threadId: string, @ConnectedSocket() client: Socket){ client.join(threadId); return { ok:true } }
  @SubscribeMessage('typing')
  typing(@MessageBody() d:{threadId:string, userId:string}){ this.server.to(d.threadId).emit('typing', d); }
  @SubscribeMessage('send_message')
  handleMessage(@MessageBody() msg:any){ this.server.to(msg.threadId).emit('new_message', msg); return msg; }
}
