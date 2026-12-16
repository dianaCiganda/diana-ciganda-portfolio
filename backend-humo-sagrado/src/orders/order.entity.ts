
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';

import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  customerName!: string;

  @Column({ length: 150 })
  email!: string;

  @Column({ length: 30 })
  phone!: string;

  @Column({ type: 'text' })
  address!: string;

  @Column({
    type: 'varchar',
    length: 30,
    default: 'pending',
  })
  status!: string;

  @Column('decimal', { precision: 10, scale: 2 })
  total!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => OrderItem, (item) => item.order, {
    cascade: true,
  })
  items!: OrderItem[];
}
