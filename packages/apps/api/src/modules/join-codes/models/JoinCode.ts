import BaseModel from '@readable/models/BaseModel';
import { Fk } from '@readable/models/Fk';
import { Entity, Column, Index } from 'typeorm';

@Entity()
@Index(['code'], { unique: true })
@Index(['teamId'])
export default class JoinCode extends BaseModel{
    @Fk('Organization', { onDelete: 'CASCADE' })
    orgId!: string;

    @Fk('Team', { onDelete: 'CASCADE' })
    teamId!: string;

    @Column('varchar')
    code!: string;

    @Column('integer')
    maxUses!: number;

    @Column({
        type: 'integer',
        default: 0
    })
    uses!: number;

    @Column({
        type: Date
    })
    expiresAt!: Date;

    @Column({
        type: Date,
        nullable: true
    })
    revokedAt!: Date | null;

    @Fk('User', { onDelete: 'SET NULL', nullable: true })
    createdBy!: string | null;
}
