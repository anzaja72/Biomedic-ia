const DEMO_KEY = 'sigeb-demo-session';

export interface DemoUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: string;
}

export const DEMO_USER: DemoUser = {
  uid: 'demo-tech',
  email: 'tecnico.demo@sigeb.local',
  displayName: 'Técnico Demo',
  role: 'tech',
};

export function isDemoSession(): boolean {
  return localStorage.getItem(DEMO_KEY) === '1';
}

export function startDemoSession() {
  localStorage.setItem(DEMO_KEY, '1');
}

export function clearDemoSession() {
  localStorage.removeItem(DEMO_KEY);
}
