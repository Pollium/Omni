export interface CreateJoinCodeInput{
    /** @format uuid */
    teamId: string;
    /**
     * @type uint32
     * @minimum 1
     * @maximum 1000
     */
    maxUses: number;
    /**
     * @type uint32
     * @minimum 1
     * @maximum 365
     */
    days: number;
}
