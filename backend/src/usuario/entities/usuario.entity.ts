import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Paciente } from '../../paciente/entities/paciente.entity';

@Entity('usuario')
export class Usuario {
    @PrimaryGeneratedColumn({ name: 'id_usuario' })
    id!: number;

    @Column({ length: 100 })
    nombre!: string;

    @Column({ length: 100 })
    email! : string;

    @Column({ length: 100 })
    password!: string;

    @Column({ length: 50 })
    rol!: string;

    @OneToMany(() => Paciente, paciente => paciente.usuario)
    pacientes!: Paciente[];
}