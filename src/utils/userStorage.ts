export interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
  lastLogin?: string;
}

export class UserStorage {
  private static readonly USERS_KEY = 'harvestCycle_users';
  
  static getAllUsers(): StoredUser[] {
    try {
      const users = localStorage.getItem(this.USERS_KEY);
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error('Error loading users:', error);
      return [];
    }
  }
  
  static saveUsers(users: StoredUser[]): void {
    try {
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    } catch (error) {
      console.error('Error saving users:', error);
      throw new Error('Failed to save user data');
    }
  }
  
  static findUserByEmail(email: string): StoredUser | null {
    const users = this.getAllUsers();
    return users.find(user => user.email.toLowerCase() === email.toLowerCase()) || null;
  }
  
  static findUserById(id: string): StoredUser | null {
    const users = this.getAllUsers();
    return users.find(user => user.id === id) || null;
  }
  
  static createUser(email: string, name: string, password: string): StoredUser {
    const existingUser = this.findUserByEmail(email);
    if (existingUser) {
      throw new Error('A user with this email already exists');
    }
    
    const newUser: StoredUser = {
      id: this.generateUserId(),
      email: email.toLowerCase(),
      name: name.trim(),
      passwordHash: this.hashPassword(password),
      createdAt: new Date().toISOString()
    };
    
    const users = this.getAllUsers();
    users.push(newUser);
    this.saveUsers(users);
    
    return newUser;
  }
  
  static verifyUser(email: string, password: string): StoredUser | null {
    const user = this.findUserByEmail(email);
    if (!user) {
      return null;
    }
    
    if (this.verifyPassword(password, user.passwordHash)) {
      // Update last login
      const users = this.getAllUsers();
      const userIndex = users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        users[userIndex].lastLogin = new Date().toISOString();
        this.saveUsers(users);
      }
      return user;
    }
    
    return null;
  }
  
  private static generateUserId(): string {
    return 'user_' + Math.random().toString(36).substr(2, 9) + Date.now();
  }
  
  private static hashPassword(password: string): string {
    // Simple hash for demo purposes - in production, use bcrypt or similar
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return btoa(hash.toString() + password.length);
  }
  
  private static verifyPassword(password: string, hash: string): boolean {
    return this.hashPassword(password) === hash;
  }
}
