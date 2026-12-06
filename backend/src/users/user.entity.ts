import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type Role = 'admin' | 'cliente';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  name!: string;

  @Column({ length: 150, unique: true })
  email!: string;

  // select: false → el hash NUNCA sale en consultas normales
  @Column({ name: 'password_hash', length: 100, select: false })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 20, default: 'cliente' })
  role!: Role;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}