export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}
export type CreateUserInput = Pick<User, "username" | "email" | "passwordHash">;
