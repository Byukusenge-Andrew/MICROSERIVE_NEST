import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('parkings')
export class Parking {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column({ name: 'parking_name' })
  parkingName: string;

  @Column({ name: 'total_spaces', type: 'int' })
  totalSpaces: number;

  @Column({ name: 'available_spaces', type: 'int' })
  availableSpaces: number;

  @Column()
  location: string;

  @Column({
    name: 'fee_per_hour',
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  feePerHour: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
