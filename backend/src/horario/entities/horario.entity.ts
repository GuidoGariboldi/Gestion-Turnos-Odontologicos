import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Entity('horario')
export class Horario {
    @PrimaryGeneratedColumn({ name: 'id_horario' })
    id!: number;

    @ManyToOne(() => Usuario, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'id_usuario' })
    usuario!: Usuario;

    @Column({ type: 'enum', enum: ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'] })
    dia_semana!: string;

    @Column({ type: 'time', nullable: true })
    hora_inicio_manana!: string;

    @Column({ type: 'time', nullable: true })
    hora_fin_manana!: string;

    @Column({ type: 'time', nullable: true })
    hora_inicio_tarde!: string;

    @Column({ type: 'time', nullable: true })
    hora_fin_tarde!: string;
}