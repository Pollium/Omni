import { BaseModel, Fk, Hidden } from '@pollium/readable/database/models';
import { Entity, Column, Index } from 'typeorm';

@Entity()
@Index(['userId'], { unique: true })
export default class Avatar extends BaseModel{
    @Fk('User', { onDelete: 'CASCADE' })
    userId!: string;

    @Column('varchar')
    contentType!: string;

    @Column('bytea')
    @Hidden()
    bytes!: Buffer;
}
