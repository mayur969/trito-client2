import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";

class WebSocketService {
  private static instance: WebSocketService;
  private socket: WebSocket | null = null;
  private listeners: Map<string, Function[]> = new Map();

  private constructor() { }

  static getInstance() {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  initializeSocket = async () => {

    if (this.socket) return this.socket;

    let token = await SecureStore.getItemAsync("access-token");

    const WS_URL = Constants.expoConfig?.extra?.SOCKET_HOST_URL;
    const ws = new WebSocket(`${WS_URL}?token=${token}`);

    ws.onopen = () => {
      console.log("WebSocket connected");
       this.emit("connect", {});
    };

    ws.onclose = () => {
      console.log("WebSocket closed");
      this.emit("disconnect", {});
      this.socket = null;
    };

    ws.onerror = (error) => {
      console.error("⚠️ WebSocket error", error);
      this.emit("error", { message: "WebSocket error occurred" });
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.emit("message", data);
      } catch (err) {
        console.error("Failed to parse message:", err);
      }
    };

    this.socket = ws;
    return ws;
  }

  getSocket() {
    return this.socket;
  }

  sendMessage(room: string, topic: string) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ room, topic }));
    } else {
      console.warn("WebSocket not open");
    }
  }

  joinRoom(room: string) {
    this.sendMessage(room, "join");
  }

  leaveRoom(room: string) {
    this.sendMessage(room, "leave");
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function) {
    const handlers = this.listeners.get(event);
    if (handlers) {
      this.listeners.set(
        event,
        handlers.filter((cb) => cb !== callback)
      );
    }
  }

  private emit(event: string, data: any) {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.forEach((cb) => cb(data));
    }
  }
}

export default WebSocketService;
