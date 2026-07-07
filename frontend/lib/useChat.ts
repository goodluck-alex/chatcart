'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { WS_URL, api } from './api';

export type ChatMsg = {
  id?: string;
  threadId: string;
  senderId: string;
  text?: string;
  imageUrl?: string;
  voiceUrl?: string;
  createdAt?: string;
  readAt?: string | null;
};

export function useChat(threadId: string | null, userId: string){
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [typingUsers, setTypingUsers] = useState<Record<string, number>>({});
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const typingTimeout = useRef<any>(null);

  useEffect(()=>{
    if(!threadId) return;
    const socket = io(`${WS_URL}/chat`, {
      transports: ['websocket'],
      withCredentials: true,
      reconnection: true,
    });
    socketRef.current = socket;

    socket.on('connect', ()=> setConnected(true));
    socket.on('disconnect', ()=> setConnected(false));
    socket.emit('join_thread', threadId);

    socket.on('new_message', (msg: ChatMsg)=>{
      setMessages(m=> [...m, msg]);
    });
    socket.on('typing', ({ userId: u }:{userId:string, threadId:string})=>{
      setTypingUsers(t=>({...t, [u]: Date.now()}));
      setTimeout(()=> setTypingUsers(t=>{
        const n = {...t}; delete n[u]; return n;
      }), 2200);
    });
    socket.on('message_read', ({messageId}:{messageId:string})=>{
      setMessages(m=> m.map(x=> x.id===messageId ? {...x, readAt: new Date().toISOString()} : x));
    });

    return ()=> { socket.disconnect(); };
  }, [threadId]);

  const send = useCallback(async (text?: string, imageUrl?: string)=>{
    if(!threadId) return;
    const payload = { threadId, senderId: userId, text, imageUrl };
    // optimistic
    const temp: ChatMsg = { ...payload, createdAt: new Date().toISOString(), id: 'tmp_'+Math.random().toString(36).slice(2) };
    setMessages(m=>[...m, temp]);
    // socket
    socketRef.current?.emit('send_message', payload);
    // persist
    try { await api.chatSend(payload); } catch {}
  }, [threadId, userId]);

  const sendTyping = useCallback(()=>{
    if(!threadId) return;
    socketRef.current?.emit('typing', { threadId, userId });
    if(typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(()=>{}, 900);
  }, [threadId, userId]);

  const markRead = useCallback((messageId:string)=>{
    socketRef.current?.emit('message_read', { threadId, messageId, userId });
  }, [threadId, userId]);

  return { messages, setMessages, send, sendTyping, typingUsers: Object.keys(typingUsers), connected, markRead };
}

// helper to load threads
export async function loadThreads(userId:string){
  try { return await api.chatThreads(userId); }
  catch { return []; }
}
