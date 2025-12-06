export enum MessageType {
  JOIN = 'JOIN',
  UPDATE = 'UPDATE',
  SYNC = 'SYNC',
  COUNT = 'COUNT',
}

export interface WebSocketMessage {
  type: MessageType;
  payload?: any;
  roomId?: string;
}

export interface RoomState {
  id: string;
  content: string;
  userCount: number;
  isConnected: boolean;
}