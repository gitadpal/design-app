import type { LoginMethod, User } from '../types';

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicHex(seed: string, bytes: number): string {
  const out: string[] = [];
  let h = hashString(seed);
  while (out.length < bytes) {
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = (h ^ (h >>> 16)) >>> 0;
    out.push(((h >>> 0) & 0xff).toString(16).padStart(2, '0'));
    h = Math.imul(h ^ 0x9e3779b9, 2654435761) >>> 0;
  }
  return out.slice(0, bytes).join('');
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}****${digits.slice(-4)}`;
  }
  return phone;
}

export function fakeUserId(method: LoginMethod, identifier: string): string {
  return `uid:${method}:${deterministicHex(`${method}:${identifier}`, 6)}`;
}

export function buildUser(method: LoginMethod, identifier: string): User {
  const id = fakeUserId(method, identifier);
  const createdAt = Date.now();

  switch (method) {
    case 'phone': {
      const masked = maskPhone(identifier);
      return {
        id,
        createdAt,
        method,
        displayName: masked,
        phone: masked,
      };
    }
    case 'wechat':
      return {
        id,
        createdAt,
        method,
        displayName: identifier || '星野漫游',
        wechatName: identifier || '星野漫游',
      };
    case 'apple': {
      const cleaned = identifier.replace(/^apple_/, '').trim() || 'member';
      const email = cleaned.includes('@')
        ? cleaned
        : `${cleaned}@privaterelay.appleid.com`;
      return {
        id,
        createdAt,
        method,
        displayName: email,
        appleEmail: email,
      };
    }
  }
}
