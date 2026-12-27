export type DepositDiet = {
    name: string;
    availFrom: string | null;
    availTill: string | null;
    cash: number;
    bonus: number;
    remaining: number | null;
    bonusExpires?: number;
};
