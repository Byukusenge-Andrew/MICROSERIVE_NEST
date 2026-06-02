import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('car_entries')
export class CarEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'plate_number' })
  plateNumber: string;

  @Column({ name: 'parking_code' })
  parkingCode: string;

  @Column({ name: 'ticket_number' })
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
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  chargedAmount: number;
}
