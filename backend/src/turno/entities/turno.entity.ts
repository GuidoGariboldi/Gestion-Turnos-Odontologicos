import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Paciente } from '../../paciente/entities/paciente.entity';

@Entity('turno')
export class Turno {
    @PrimaryGeneratedColumn({ name: 'id_turno' })
    id!: number;

    @ManyToOne(() => Paciente, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'id_paciente' })
    paciente!: Paciente;

    @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'id_usuario' })
    usuario!: Usuario;

    @Column({ type: 'date' })
    fecha!: string;

    @Column({ type: 'time' })
    hora!: string;

    @Column({ length: 255, nullable: true })
    motivo!: string;

    @Column({ type: 'enum', enum: ['Pendiente', 'Confirmado', 'Cancelado'], default: 'Pendiente' })
    estado!: string;

    @Column({ type: 'enum', enum: ['Fue', 'No_Fue'], nullable: true })
    asistencia!: string;
}