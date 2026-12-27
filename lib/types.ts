export type DepositDiet = {
    name: string;
    availFrom: string | null;
    availTill: string | null;
    cash: number;
    bonus: number;
    bonusExpires?: number;
    stock: number | null;
    remaining?: number | null;
};
