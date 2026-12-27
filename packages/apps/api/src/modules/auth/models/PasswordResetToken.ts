import { BaseModel, Fk, Hidden } from '@pollium/readable/database/models';
import { Entity, Column, Index } from 'typeorm';

@Entity()
@Index(['userId'])
@Index(['tokenHash'])
export default class PasswordResetToken extends BaseModel{
    @Fk('User', { onDelete: 'CASCADE' })
    userId!: string;

    @Column('varchar')
    @Hidden()
    tokenHash!: string;

    @Column({
        type: Date
    })
    expiresAt!: Date;

    @Column({
        type: Date,
        nullable: true
    })
    consumedAt!: Date | null;
}
    