import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('car_entries')
export class CarEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'plate_number' })
  plateNumber: string;

  @Column({ name: 'parking_code' })
  parkingCode: string;

  @Column({ name: 'ticket_number', unique: true })
  ticketNumber: string;

  @Column({ name: 'entry_date_time', type: 'timestamptz' })
  entryDateTime: Date;

  @Column({ name: 'exit_date_time', type: 'timestamptz', nullable: true })
  exitDateTime: Date | null;

  @Column({
    name: 'charged_amount',
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  chargedAmount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
