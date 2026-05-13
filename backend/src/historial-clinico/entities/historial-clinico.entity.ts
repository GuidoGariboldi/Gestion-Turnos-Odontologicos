import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn } from 'typeorm';
import { Paciente } from '../../paciente/entities/paciente.entity';

@Entity('historial_clinico')
export class HistorialClinico {
    @PrimaryGeneratedColumn()
    id!: number;

    @OneToOne(() => Paciente, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'id_paciente' })
    paciente!: Paciente;

    @Column({ default: false })
    intervencion_quirurgica!: boolean;

    @Column({ length: 255, nullable: true })
    intervencion_quirurgica_detalle!: string;

    @Column({ default: false })
    tratamiento_medico!: boolean;

    @Column({ length: 255, nullable: true })
    tratamiento_medico_detalle!: string;

    @Column({ default: false })
    reaccion_alergica!: boolean;

    @Column({ length: 255, nullable: true })
    reaccion_alergica_detalle!: string;

    @Column({ default: false })
    anestesia_previa!: boolean;

    @Column({ default: false })
    sangrado_excesivo!: boolean;

    @Column({ default: false })
    cansancio_escaleras!: boolean;

    @Column({ default: false })
    fuma!: boolean;

    @Column({ length: 255, nullable: true })
    fuma_detalle!: string;

    @Column({ default: false })
    bebe!: boolean;

    @Column({ default: false })
    embarazada!: boolean;

    @Column({ default: false })
    toma_medicamento!: boolean;

    @Column({ length: 255, nullable: true })
    toma_medicamento_detalle!: string;

    @Column({ default: false })
    recibio_radiaciones!: boolean;
}