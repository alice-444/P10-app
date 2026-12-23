import { Field, ObjectType } from '@nestjs/graphql';
import { UUID } from 'crypto';

@ObjectType()
export class Pilot {
    @Field(type => String)
    id: UUID;
}
