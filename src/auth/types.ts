export type LoginMethod = 'phone' | 'wechat' | 'apple';

export interface User {
  id: string;
  createdAt: number;
  method: LoginMethod;
  displayName: string;
  phone?: string;
  wechatName?: string;
  appleEmail?: string;
}

export interface AuthAppearance {
  theme?: 'light' | 'dark';
  accentColor?: string;
  logo?: string;
}

export interface AuthConfig {
  loginMethods: LoginMethod[];
  appearance?: AuthAppearance;
}

export interface LoginOptions {
  loginMethod?: LoginMethod;
}
