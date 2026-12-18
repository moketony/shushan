'use client';

import type { User } from '@/types';

const USERS_KEY = 'mock_users';
const SESSION_KEY = 'mock_session';

interface MockUserRecord {
  id: string;
  email: string;
  password: string; // 仅 demo，不安全
  nickname: string;
  interests: string[];
  points: number;
  knowledge_points: number;
  created_at: string;
}

function generateId(): string {
  return 'mock-' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function getUsers(): Record<string, MockUserRecord> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, MockUserRecord>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function mockRegister(params: {
  email: string;
  password: string;
  nickname: string;
  interests: string[];
}): { success: true; user: User } | { success: false; error: string } {
  const users = getUsers();

  // 检查邮箱是否已注册
  const existing = Object.values(users).find((u) => u.email === params.email);
  if (existing) {
    return { success: false, error: '该邮箱已注册' };
  }

  const id = generateId();
  const now = new Date().toISOString();
  const newUser: MockUserRecord = {
    id,
    email: params.email,
    password: params.password,
    nickname: params.nickname || params.email.split('@')[0],
    interests: params.interests,
    points: 20, // 注册送 20 积分
    knowledge_points: 0,
    created_at: now,
  };

  users[id] = newUser;
  saveUsers(users);

  // 自动登录
  setSession(id);

  return {
    success: true,
    user: toPublicUser(newUser),
  };
}

export function mockLogin(params: {
  email: string;
  password: string;
}): { success: true; user: User } | { success: false; error: string } {
  const users = getUsers();
  const user = Object.values(users).find((u) => u.email === params.email);

  if (!user) {
    return { success: false, error: '邮箱或密码错误' };
  }
  if (user.password !== params.password) {
    return { success: false, error: '邮箱或密码错误' };
  }

  setSession(user.id);

  return {
    success: true,
    user: toPublicUser(user),
  };
}

export function mockLogout() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
}

export function mockGetCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const sessionId = localStorage.getItem(SESSION_KEY);
  if (!sessionId) return null;

  const users = getUsers();
  const record = users[sessionId];
  if (!record) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }

  return toPublicUser(record);
}

export function mockGetUserById(id: string): User | null {
  const users = getUsers();
  const record = users[id];
  return record ? toPublicUser(record) : null;
}

export function mockUpdatePoints(userId: string, delta: number): User | null {
  const users = getUsers();
  const record = users[userId];
  if (!record) return null;

  record.points += delta;
  saveUsers(users);
  return toPublicUser(record);
}

function setSession(userId: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_KEY, userId);
}

function toPublicUser(record: MockUserRecord): User {
  return {
    id: record.id,
    email: record.email,
    nickname: record.nickname,
    avatar_url: null,
    role: 'user',
    points: record.points,
    knowledge_points: record.knowledge_points,
    onboarding_completed: true,
    registered_points_bonus: true,
    status: 'active',
    tags: record.interests,
    created_at: record.created_at,
    last_login_at: new Date().toISOString(),
  };
}
