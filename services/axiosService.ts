import axios from "axios";
import Constants from "expo-constants";

export const api = axios.create({
  baseURL: Constants.expoConfig?.extra?.BACKEND_HOST_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});