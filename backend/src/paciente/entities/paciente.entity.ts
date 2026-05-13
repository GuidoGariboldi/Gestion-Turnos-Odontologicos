import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, ManyToMany, JoinTable } from 'typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';

@Entity('paciente')
export class Paciente {
    @PrimaryGeneratedColumn({ name: 'id_paciente' })
    id!: number;

    @Column({ length: 100 })
    nombre!: string;

    @Column({ length: 100 })
    apellido!: string;

    @Column({ unique: true, length: 20 })
    dni!: string;

    @Column({ length: 100, nullable: true })
    telefono!: string;

    @Column({ length: 100, nullable: true })
    obra_social!: string;

    @Column({ type: 'date', nullable: true })
    fecha_nacimiento!: Date;

    @Column({ default: false })
    compartido!: boolean;

    @ManyToOne(() => Usuario, usuario => usuario.pacientes)
    @JoinColumn({ name: 'id_usuario' })
    usuario!: Usuario;

    @ManyToMany(() => Usuario)
    @JoinTable({
        name: 'paciente_usuarios_compartidos',
        joinColumn: { name: 'paciente_id', referencedColumnName: 'id' },
        inverseJoinColumn: { name: 'usuario_id', referencedColumnName: 'id' },
    })
    usuariosCompartidos!: Usuario[];
}