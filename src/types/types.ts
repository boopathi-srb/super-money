interface UserTransaction {
  id: string;
  amount: number;
  date: Date;
  category: string;
  type: "income" | "expense";
}

export type { UserTransaction };
