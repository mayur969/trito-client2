import { io, Socket } from "socket.io-client";
import Toast from "react-native-toast-message";
import Constants from "expo-constants";

class SocketService {
  private static instance: SocketService;
  private socket: Socket | null = null;

  private constructor() {}

  public static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  public initializeSocket() {
    if (!this.socket) {
      this.socket = io(Constants.expoConfig?.extra?.SOCKETIO_HOST_URL, {
        withCredentials: true,
        transports: ["websocket"],
        autoConnect: true,
      });

      this.setupSocketListeners();
    }
    return this.socket;
  }

  private setupSocketListeners() {
    if (!this.socket) return;

    this.socket.on("connect", () => {
      console.log("Socket connected");
    });

    this.socket.on("error", ({ message }: { message: string }) => {
      Toast.show({
        type: "error",
        text1: message,
        position: "top",
      });
    });
  }

  public getSocket(): Socket | null {
    return this.socket;
  }

  public joinRoom(chatGroupId: string) {
    if (this.socket) {
      this.socket.emit("joinRoom", { chatGroupId });
    }
  }

  public leaveRoom(chatGroupId: string) {
    if (this.socket) {
      this.socket.emit("leaveRoom", chatGroupId);
    }
  }

  public sendMessage(roomId: string, message: any) {
    if (this.socket) {
      this.socket.emit("sendMessage", { roomId, message });
    }
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export default SocketService; 