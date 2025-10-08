import {Role} from "./Role";
import {Notification} from "./Notification";

export interface User{
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  password?: string; // koristim samo za formu, ne zelim da mi vraca iz backenda
  email: string;
  role: Role;
  notifications?: Notification[];
}
