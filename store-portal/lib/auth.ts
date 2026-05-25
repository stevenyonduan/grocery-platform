import { apiRequest } from "./api";

export type User = {
  id: number;
  email: string;
  username?: string | null;
};

export type RegisterData = {
  email: string;
  username?: string;
  password: string;
};

export type LoginData = {
  email: string;
  password: string;
};

export function registerUser(data: RegisterData) {
  return apiRequest<User>("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function loginUser(data: LoginData) {
  return apiRequest<User>("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getMe() {
  return apiRequest<User>("/auth/me");
}

export function logoutUser() {
  return apiRequest<{ message: string }>("/auth/logout", {
    method: "POST",
  });
}