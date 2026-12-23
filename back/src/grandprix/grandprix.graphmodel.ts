import { Field, ObjectType } from "@nestjs/graphql";
import { UUID } from "crypto";
import { GrandPrixRanking } from "src/grandprix-ranking/grandprix-ranking.graphmodel";

@ObjectType()
export class GrandPrix {
    @Field(type => String)
    id: UUID;

    @Field(type => [GrandPrixRanking], { nullable: true })
    ranking?: GrandPrixRanking[];
};
